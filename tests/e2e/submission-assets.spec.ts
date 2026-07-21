import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { expect, test, type Page } from "@playwright/test";
import { submissionImageSpecs, submissionManifestVersion } from "../../scripts/submission-assets";

const publicDirectory = path.join(process.cwd(), "public");
const packageDirectory = path.join(publicDirectory, "submission", "v1");
const reviewDirectory = path.join(process.cwd(), "test-results", "gamefront-final");

type CapturedScenes = Readonly<Record<
  "belief" | "investigation" | "evidence" | "fracture" | "rebuild" | "bloom" | "escaped" | "mobile",
  Buffer
>>;

const presentationCss = `
  *, *::before, *::after {
    animation: none !important;
    caret-color: transparent !important;
    cursor: none !important;
    scroll-behavior: auto !important;
    transition: none !important;
  }
  nextjs-portal, [data-next-badge-root] { display: none !important; }
`;

async function activate(page: Page, name: string | RegExp) {
  await page.getByRole("button", { name }).click();
}

async function prepareRoute(page: Page) {
  await page.goto("/?mode=judge");
  await page.addStyleTag({ content: presentationCss });
  await page.evaluate(async () => { await document.fonts.ready; });
}

async function waitForVisualReadiness(page: Page, scene: string) {
  await expect(page.locator(`[data-gamefront-scene='${scene}']`)).toBeVisible();
  await expect(page.locator("[data-asset-state='placeholder'], [data-asset-state='missing']")).toHaveCount(0);
  await page.locator("[data-asset-state='ready'] img").evaluateAll(async (images) => {
    await Promise.all(images.map(async (image) => {
      const asset = image as HTMLImageElement;
      if (!asset.complete) await asset.decode();
      if (asset.naturalWidth === 0 || asset.naturalHeight === 0) throw new Error(`Broken image: ${asset.currentSrc || asset.src}`);
    }));
  });
  await page.evaluate(async () => {
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  });
  await expect(page.locator("nextjs-portal, [data-next-badge-root]")).toHaveCount(0);
  await expect(page.getByText(/Development art slot|Slot de arte de desarrollo|Loading/u)).toHaveCount(0);
}

async function captureScene(page: Page, scene: string): Promise<Buffer> {
  await waitForVisualReadiness(page, scene);
  await page.mouse.move(1, 1);
  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  });
  await page.evaluate(async () => {
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  });
  return page.screenshot({ type: "png", animations: "disabled" });
}

async function completeRebuild(page: Page) {
  for (const [fragment, node] of [
    [/Campaign transmitter/, /Campaign may contribute/],
    [/Festival stage/, /Multiple causes/],
    [/Commercial district/, /Primary cause not established/],
  ] as const) {
    await activate(page, fragment);
    await activate(page, node);
  }
  await expect(page.getByText("The Reasoning Change Map is stable.", { exact: true })).toBeVisible();
}

async function writeWebp(source: Buffer, filename: string, width: number, height: number): Promise<void> {
  await sharp(source)
    .resize(width, height, { fit: "fill" })
    .flatten({ background: "#040b15" })
    .webp({ quality: 94, alphaQuality: 100, smartSubsample: true, effort: 6 })
    .toFile(path.join(packageDirectory, filename));
}

function panelLabel(lines: readonly [string, string], number: string, accent: string, centre: boolean): Buffer {
  return Buffer.from(`<svg width="800" height="800" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0.42" stop-color="#040b15" stop-opacity="0"/><stop offset="0.64" stop-color="#040b15" stop-opacity="0.76"/><stop offset="1" stop-color="#040b15" stop-opacity="0.98"/></linearGradient>
      <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${accent}"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></linearGradient>
    </defs>
    <rect width="800" height="800" fill="url(#shade)"/>
    <rect x="0" y="0" width="800" height="8" fill="${accent}" opacity="${centre ? "1" : ".72"}"/>
    <rect x="42" y="548" width="166" height="4" rx="2" fill="url(#accent)"/>
    <text x="42" y="602" fill="${accent}" font-family="Arial, sans-serif" font-size="25" font-weight="900" letter-spacing="7">BEAT ${number}</text>
    <text x="42" y="674" fill="#fff8e9" font-family="Georgia, serif" font-size="54" font-weight="700">${lines[0]}</text>
    <text x="42" y="738" fill="#fff8e9" font-family="Georgia, serif" font-size="54" font-weight="700">${lines[1]}</text>
    ${centre ? '<rect x="18" y="18" width="764" height="764" rx="5" fill="none" stroke="#ff7768" stroke-opacity=".6" stroke-width="3"/>' : ""}
  </svg>`);
}

async function journeyPanel(
  source: Buffer,
  position: "left" | "centre" | "right",
  lines: readonly [string, string],
  number: string,
  accent: string,
  backgroundColour: string,
  centre = false,
): Promise<Buffer> {
  const background = await sharp(source)
    .resize(800, 800, { fit: "cover", position })
    .blur(12)
    .modulate({ brightness: centre ? 0.38 : 0.25, saturation: centre ? 1.3 : 1.05 })
    .png()
    .toBuffer();
  const frame = await sharp(source)
    .resize(800, 500, { fit: "cover", position })
    .modulate({ brightness: centre ? 1.04 : 0.88, saturation: centre ? 1.18 : 1.04 })
    .png()
    .toBuffer();
  return sharp({ create: { width: 800, height: 800, channels: 3, background: backgroundColour } })
    .composite([
      { input: background, left: 0, top: 0, blend: "screen" },
      { input: frame, left: 0, top: 0 },
      { input: panelLabel(lines, number, accent, centre), left: 0, top: 0 },
    ])
    .png()
    .toBuffer();
}

async function writeJourney(scenes: CapturedScenes): Promise<void> {
  const panels = await Promise.all([
    journeyPanel(scenes.investigation, "centre", ["ENTER THE", "WRONG WORLD"], "01", "#69f2ff", "#071925"),
    journeyPanel(scenes.fracture, "centre", ["BREAK ITS", "FALSE LAWS"], "02", "#ff7768", "#21101b", true),
    journeyPanel(scenes.escaped, "right", ["ESCAPE WITH", "BETTER REASONING"], "03", "#7ee7a4", "#071b18"),
  ]);
  await sharp({ create: { width: 2400, height: 800, channels: 3, background: "#040b15" } })
    .composite(panels.map((input, index) => ({ input, left: index * 800, top: 0 })))
    .webp({ quality: 94, smartSubsample: true, effort: 6 })
    .toFile(path.join(packageDirectory, "wrongworlds-journey.webp"));
}

function openGraphTypography(): Buffer {
  return Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="veil" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#040b15" stop-opacity="0.96"/><stop offset="0.58" stop-color="#040b15" stop-opacity="0.72"/><stop offset="1" stop-color="#040b15" stop-opacity="0.08"/></linearGradient></defs>
    <rect width="1200" height="630" fill="url(#veil)"/>
    <text x="650" y="94" fill="#69f2ff" font-family="Arial, sans-serif" font-size="20" font-weight="800" letter-spacing="4">MUSEUM OF POSSIBLE REALITIES</text>
    <text x="650" y="156" fill="#fff8e9" font-family="Georgia, serif" font-size="56" font-weight="700">WrongWorlds</text>
    <text x="650" y="254" fill="#fff8e9" font-family="Georgia, serif" font-size="42" font-weight="700">Your wrong answer</text>
    <text x="650" y="306" fill="#fff8e9" font-family="Georgia, serif" font-size="42" font-weight="700">becomes a world</text>
    <text x="650" y="358" fill="#fff8e9" font-family="Georgia, serif" font-size="42" font-weight="700">you must escape.</text>
    <line x1="650" y1="410" x2="1110" y2="410" stroke="#ff7768" stroke-width="4"/>
    <text x="650" y="458" fill="#ff9b90" font-family="Arial, sans-serif" font-size="16" font-weight="800" letter-spacing="2">BELIEF · INVESTIGATE · FRACTURE</text>
    <text x="650" y="492" fill="#ff9b90" font-family="Arial, sans-serif" font-size="16" font-weight="800" letter-spacing="2">REBUILD · ESCAPE</text>
  </svg>`);
}

async function writeOpenGraph(): Promise<void> {
  const city = await sharp(path.join(publicDirectory, "gamefront", "v1", "worlds", "signal-city-master.webp"))
    .resize(1200, 630, { fit: "contain", background: { r: 4, g: 11, b: 21, alpha: 1 } })
    .png()
    .toBuffer();
  const fracture = await sharp(path.join(publicDirectory, "gamefront", "v1", "effects", "fracture-overlay.png"))
    .resize(1200, 630, { fit: "cover" })
    .modulate({ brightness: 0.78, saturation: 1.05 })
    .png()
    .toBuffer();
  const echo = await sharp(path.join(publicDirectory, "gamefront", "v1", "echo", "echo-fracture.webp"))
    .resize(390, 520, { fit: "contain" })
    .png()
    .toBuffer();

  await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#040b15" } })
    .composite([
      { input: city, left: 0, top: 0 },
      { input: fracture, left: 0, top: 0 },
      { input: echo, left: 34, top: 105 },
      { input: openGraphTypography(), left: 0, top: 0 },
    ])
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toFile(path.join(publicDirectory, "wrongworlds-og.png"));
}

function contactSheetLabel(filename: string): Buffer {
  return Buffer.from(`<svg width="1120" height="70" xmlns="http://www.w3.org/2000/svg">
    <rect width="1120" height="70" fill="#071321"/>
    <text x="24" y="44" fill="#69f2ff" font-family="Arial, sans-serif" font-size="24" font-weight="800">${filename}</text>
  </svg>`);
}

async function writeContactSheet(): Promise<void> {
  const items = [
    ...submissionImageSpecs.map((spec) => ({ filename: spec.filename, file: path.join(packageDirectory, spec.filename) })),
    { filename: "wrongworlds-og.png", file: path.join(publicDirectory, "wrongworlds-og.png") },
  ];
  const cardWidth = 1120;
  const cardHeight = 700;
  const gap = 40;
  const cards = await Promise.all(items.map(async ({ filename, file }) => {
    const image = await sharp(file)
      .resize(1080, 610, { fit: "contain", background: "#040b15" })
      .png()
      .toBuffer();
    return sharp({ create: { width: cardWidth, height: cardHeight, channels: 3, background: "#071321" } })
      .composite([{ input: contactSheetLabel(filename), left: 0, top: 0 }, { input: image, left: 20, top: 70 }])
      .png()
      .toBuffer();
  }));
  const rows = Math.ceil(cards.length / 2);
  await sharp({ create: { width: cardWidth * 2 + gap * 3, height: rows * cardHeight + gap * (rows + 1), channels: 3, background: "#040b15" } })
    .composite(cards.map((input, index) => ({
      input,
      left: gap + (index % 2) * (cardWidth + gap),
      top: gap + Math.floor(index / 2) * (cardHeight + gap),
    })))
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toFile(path.join(reviewDirectory, "wrongworlds-submission-contact-sheet.png"));
}

async function writeManifest(): Promise<void> {
  const images = await Promise.all(submissionImageSpecs.map(async (spec) => ({
    filename: spec.filename,
    width: spec.width,
    height: spec.height,
    format: spec.format,
    byteSize: (await stat(path.join(packageDirectory, spec.filename))).size,
    sourceAct: spec.sourceAct,
    intendedUse: spec.intendedUse,
  })));
  await writeFile(path.join(packageDirectory, "manifest.json"), `${JSON.stringify({ schemaVersion: submissionManifestVersion, images }, null, 2)}\n`, "utf8");
}

test("captures the deterministic public submission package with zero POST requests", async ({ page }) => {
  await mkdir(packageDirectory, { recursive: true });
  await mkdir(reviewDirectory, { recursive: true });
  const posts: string[] = [];
  page.on("request", (request) => { if (request.method() === "POST") posts.push(request.url()); });

  await page.setViewportSize({ width: 1600, height: 900 });
  await prepareRoute(page);
  await activate(page, "Enter Signal City");
  const belief = await captureScene(page, "belief");
  await activate(page, "Enter the wrong world");
  const investigation = await captureScene(page, "investigate");
  await activate(page, /Campaign transmitter/);
  await activate(page, /Festival stage/);
  const evidence = await captureScene(page, "investigate");
  await activate(page, /Commercial district/);
  const fracture = await captureScene(page, "fracture");
  await activate(page, "Enter the fracture");
  await completeRebuild(page);
  await page.locator('[aria-label^="Assemble a reality"]').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 120));
  const rebuild = await captureScene(page, "rebuild");
  await activate(page, "Open Bloom Station");
  const bloom = await captureScene(page, "bloom");
  await page.getByRole("radio", { name: /Toggle irrigation/ }).check();
  await activate(page, "Activate the exit portal");
  const escaped = await captureScene(page, "escaped");

  await page.setViewportSize({ width: 390, height: 844 });
  await prepareRoute(page);
  await activate(page, "Enter Signal City");
  await activate(page, "Enter the wrong world");
  await activate(page, /Campaign transmitter/);
  await activate(page, /Festival stage/);
  await activate(page, /Commercial district/);
  const mobile = await captureScene(page, "fracture");
  await expect(page.getByRole("button", { name: "Enter the fracture" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(posts).toEqual([]);

  const scenes: CapturedScenes = { belief, investigation, evidence, fracture, rebuild, bloom, escaped, mobile };
  for (const [filename, scene] of [
    ["01-portal-of-belief.webp", belief],
    ["02-signal-city-investigation.webp", investigation],
    ["03-evidence-collected.webp", evidence],
    ["04-reality-fracture.webp", fracture],
    ["05-rebuild-constellation.webp", rebuild],
    ["06-bloom-station-transfer.webp", bloom],
    ["07-world-escaped.webp", escaped],
    ["08-mobile-gamefront.webp", mobile],
    ["wrongworlds-hero-fracture.webp", fracture],
  ] as const) {
    const spec = submissionImageSpecs.find((candidate) => candidate.filename === filename);
    if (!spec) throw new Error(`Missing submission spec for ${filename}.`);
    await writeWebp(scene, filename, spec.width, spec.height);
  }

  await writeJourney(scenes);
  await writeOpenGraph();
  await writeManifest();
  await writeContactSheet();

  const manifest = await readFile(path.join(packageDirectory, "manifest.json"), "utf8");
  expect(manifest).not.toContain("generatedAt");
});

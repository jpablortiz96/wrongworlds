import { expect, test, type Page } from "@playwright/test";

const offlineVerification = process.env.WRONGWORLDS_E2E_OFFLINE === "1";
test.skip(!offlineVerification, "Runs only against the production-equivalent offline deployment profile.");

async function activate(page: Page, name: string | RegExp) {
  await page.getByRole("button", { name }).click();
}

async function completePublicGamefront(page: Page) {
  await activate(page, "Enter Signal City");
  await activate(page, "Enter the wrong world");
  for (const hotspot of [/Campaign transmitter/, /Festival stage/, /Commercial district/]) await activate(page, hotspot);
  await activate(page, "Enter the fracture");
  for (const [fragment, node] of [
    [/Campaign transmitter/, /Campaign may contribute/],
    [/Festival stage/, /Multiple causes/],
    [/Commercial district/, /Primary cause not established/],
  ] as const) {
    await activate(page, fragment);
    await activate(page, node);
  }
  await activate(page, "Open Bloom Station");
  await page.getByRole("radio", { name: /Toggle irrigation/ }).check();
  await activate(page, "Activate the exit portal");
}

test("offline production profile serves the complete public judge and evidence routes", async ({ page }) => {
  const posts: string[] = [];
  const consoleErrors: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST") posts.push(request.url());
  });
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });

  await page.goto("/?mode=judge");
  await expect(page.locator("[data-live-mode]")).toHaveAttribute("data-live-mode", "disabled");
  await expect(page.getByText("Live interpretation is disabled on this deployment.", { exact: false })).toBeVisible();
  await completePublicGamefront(page);
  await expect(page.getByRole("heading", { name: "WORLD ESCAPED" })).toBeVisible();
  await expect(page.getByText(/gate not met/)).toBeVisible();
  expect(posts).toEqual([]);

  await page.reload();
  await expect(page).toHaveURL(/\?mode=judge$/u);
  await expect(page.getByRole("button", { name: "Enter Signal City" })).toBeVisible();
  await activate(page, "Enter Signal City");
  await activate(page, "Restart");
  await expect(page.getByRole("button", { name: "Enter Signal City" })).toBeVisible();

  await page.goto("/evidence");
  await expect(page.getByRole("heading", { name: "Evidence Archive" })).toBeVisible();
  await expect(page.getByText("Reasoning-pattern F1 gate — FAIL", { exact: true })).toBeVisible();
  const artifact = await page.request.get("/evidence/artifacts/reports/ai-live-20260720T195247731Z-11704.md");
  expect(artifact.status()).toBe(200);
  expect(artifact.headers()["content-type"]).toContain("text/markdown");
  const screenshot = await page.request.get("/evidence/artifacts/screenshots/judge-mode/01-museum-entrance-desktop.png");
  expect(screenshot.status()).toBe(200);
  expect(screenshot.headers()["content-type"]).toBe("image/png");
  expect((await page.request.get("/evidence/artifacts/final/final-evaluation.v1.md")).status()).toBe(200);
  expect(consoleErrors).toEqual([]);
});

test("offline production profile supports mobile, accessible 2D, and reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?mode=judge");
  await activate(page, "Accessible 2D");
  await activate(page, "Enter Signal City");
  await activate(page, "Enter the wrong world");
  await expect(page.getByLabel("Accessible 2D")).toBeVisible();
  for (const hotspot of [/Campaign transmitter/, /Festival stage/, /Commercial district/]) await activate(page, hotspot);
  await expect(page.getByTestId("fracture-animation")).toHaveCSS("animation-name", "none");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.locator("img").evaluateAll(async (images) => {
    await Promise.all(images.map(async (image) => {
      const asset = image as HTMLImageElement;
      if (!asset.complete) await asset.decode();
    }));
  });
  expect(await page.locator("img").evaluateAll((images) => images.every((image) => (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
});

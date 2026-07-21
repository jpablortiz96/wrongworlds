import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const reviewRoot = path.join(root, "test-results", "gamefront-final", "visual-cleanup");
const captureBeforeRoot = path.join(reviewRoot, "capture-before");
const sourceBeforeRoot = path.join(reviewRoot, "source-before");
const publicCaptureRoot = path.join(root, "public", "submission", "v1");
const ink = "#071321";

function labelSvg(width: number, label: string): Buffer {
  const safeLabel = label.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return Buffer.from(`<svg width="${width}" height="52" xmlns="http://www.w3.org/2000/svg">
    <rect width="100%" height="100%" fill="#040b15"/>
    <text x="24" y="33" fill="#fff8e9" font-family="Arial, sans-serif" font-size="18" font-weight="700" letter-spacing="2">${safeLabel}</text>
  </svg>`);
}

async function panel(input: string, width: number, height: number, extract?: { left: number; top: number; width: number; height: number }): Promise<Buffer> {
  let image = sharp(input);
  if (extract) image = image.extract(extract);
  return image
    .flatten({ background: ink })
    .resize({ width, height, fit: "contain", background: ink })
    .png()
    .toBuffer();
}

async function comparison({
  before,
  after,
  output,
  panelWidth,
  panelHeight,
  extract,
}: {
  before: string;
  after: string;
  output: string;
  panelWidth: number;
  panelHeight: number;
  extract?: { left: number; top: number; width: number; height: number };
}): Promise<void> {
  const gap = 16;
  const labelHeight = 52;
  const canvasWidth = panelWidth * 2 + gap;
  const [beforePanel, afterPanel] = await Promise.all([
    panel(before, panelWidth, panelHeight, extract),
    panel(after, panelWidth, panelHeight, extract),
  ]);
  await sharp({ create: { width: canvasWidth, height: panelHeight + labelHeight, channels: 4, background: ink } })
    .composite([
      { input: labelSvg(panelWidth, "BEFORE"), left: 0, top: 0 },
      { input: labelSvg(panelWidth, "AFTER"), left: panelWidth + gap, top: 0 },
      { input: beforePanel, left: 0, top: labelHeight },
      { input: afterPanel, left: panelWidth + gap, top: labelHeight },
    ])
    .png()
    .toFile(output);
}

async function main(): Promise<void> {
  await mkdir(reviewRoot, { recursive: true });
  await comparison({
    before: path.join(captureBeforeRoot, "05-rebuild-constellation.webp"),
    after: path.join(publicCaptureRoot, "05-rebuild-constellation.webp"),
    output: path.join(reviewRoot, "rebuild-before-after.png"),
    panelWidth: 800,
    panelHeight: 450,
  });
  await comparison({
    before: path.join(captureBeforeRoot, "06-bloom-station-transfer.webp"),
    after: path.join(publicCaptureRoot, "06-bloom-station-transfer.webp"),
    output: path.join(reviewRoot, "bloom-before-after.png"),
    panelWidth: 800,
    panelHeight: 450,
  });
  await comparison({
    before: path.join(sourceBeforeRoot, "portals__reality-portal.webp"),
    after: path.join(root, "public", "gamefront", "v1", "portals", "reality-portal.webp"),
    output: path.join(reviewRoot, "portal-edge-before-after.png"),
    panelWidth: 720,
    panelHeight: 720,
  });
  await comparison({
    before: path.join(captureBeforeRoot, "05-rebuild-constellation.webp"),
    after: path.join(publicCaptureRoot, "05-rebuild-constellation.webp"),
    output: path.join(reviewRoot, "constellation-before-after.png"),
    panelWidth: 800,
    panelHeight: 718,
    extract: { left: 720, top: 110, width: 880, height: 790 },
  });
  console.log(`Visual cleanup review generated at ${path.relative(root, reviewRoot).replaceAll("\\", "/")}.`);
}

void main();

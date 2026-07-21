import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const beforeRoot = (() => {
  const configured = process.env.WRONGWORLDS_PRESENTATION_BEFORE_ROOT?.trim();
  if (!configured) throw new Error("WRONGWORLDS_PRESENTATION_BEFORE_ROOT is required.");
  return configured;
})();

const publicRoot = path.join(process.cwd(), "public", "submission", "v1");
const outputRoot = path.join(process.cwd(), "test-results", "gamefront-final");

function label(text: string, width: number): Buffer {
  return Buffer.from(`<svg width="${width}" height="54" xmlns="http://www.w3.org/2000/svg">
    <rect width="${width}" height="54" fill="#071321"/>
    <text x="18" y="35" fill="#69f2ff" font-family="Arial, sans-serif" font-size="22" font-weight="800">${text}</text>
  </svg>`);
}

async function card(file: string, title: string, width: number, height: number, cropHud = false): Promise<Buffer> {
  const image = cropHud
    ? await sharp(file).extract({ left: 0, top: 0, width: 1600, height: 145 }).resize(width, height, { fit: "fill" }).png().toBuffer()
    : await sharp(file).resize(width, height, { fit: "contain", background: "#040b15" }).png().toBuffer();
  return sharp({ create: { width, height: height + 54, channels: 3, background: "#071321" } })
    .composite([{ input: label(title, width), left: 0, top: 0 }, { input: image, left: 0, top: 54 }])
    .png()
    .toBuffer();
}

async function main(): Promise<void> {
  await mkdir(outputRoot, { recursive: true });
  const cards = await Promise.all([
    card(path.join(beforeRoot, "old-journey.webp"), "JOURNEY — BEFORE", 820, 273),
    card(path.join(publicRoot, "wrongworlds-journey.webp"), "JOURNEY — AFTER", 820, 273),
    card(path.join(beforeRoot, "old-mobile.webp"), "MOBILE — BEFORE", 330, 714),
    card(path.join(publicRoot, "08-mobile-gamefront.webp"), "MOBILE — AFTER", 330, 714),
    card(path.join(beforeRoot, "old-hud.webp"), "HUD — BEFORE", 820, 110, true),
    card(path.join(publicRoot, "05-rebuild-constellation.webp"), "HUD — AFTER", 820, 110, true),
  ]);

  await sharp({ create: { width: 1800, height: 1435, channels: 3, background: "#040b15" } })
    .composite([
      { input: cards[0], left: 60, top: 70 },
      { input: cards[1], left: 920, top: 70 },
      { input: cards[2], left: 520, top: 450 },
      { input: cards[3], left: 950, top: 450 },
      { input: cards[4], left: 60, top: 1270 },
      { input: cards[5], left: 920, top: 1270 },
    ])
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toFile(path.join(outputRoot, "presentation-polish-summary.png"));
}

void main();

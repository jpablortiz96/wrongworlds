import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { gamefrontAssets } from "../src/experience/gamefront/gamefront-assets";

type Pixel = Readonly<{ r: number; g: number; b: number; a: number }>;

function isGreenSpill({ r, g, b }: Pixel): boolean {
  return g >= 68 && g - r >= 3 && g - b >= 2;
}

function usesWholeAssetCleanup(assetId: string): boolean {
  return assetId === "reality-portal" || assetId === "signal-city-master";
}

function edgeRadiusFor(assetId: string): number {
  if (assetId === "reality-portal") return 32;
  if (assetId === "bloom-station-master") return 24;
  if (assetId.startsWith("echo-")) return 14;
  if (assetId === "belief-core" || assetId === "signal-city-master") return 18;
  return 10;
}

function pixelAt(data: Buffer, index: number): Pixel {
  return { r: data[index] ?? 0, g: data[index + 1] ?? 0, b: data[index + 2] ?? 0, a: data[index + 3] ?? 0 };
}

function touchesTransparency(data: Buffer, width: number, height: number, x: number, y: number, radius = 2): boolean {
  for (let offsetY = -radius; offsetY <= radius; offsetY += 1) {
    for (let offsetX = -radius; offsetX <= radius; offsetX += 1) {
      const candidateX = x + offsetX;
      const candidateY = y + offsetY;
      if (candidateX < 0 || candidateY < 0 || candidateX >= width || candidateY >= height) return true;
      if ((data[(candidateY * width + candidateX) * 4 + 3] ?? 0) === 0) return true;
    }
  }
  return false;
}

async function analyze(file: string) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let partialAlpha = 0;
  let edgePixels = 0;
  let greenCandidates = 0;
  const colors = new Map<string, number>();
  let minX = info.width;
  let minY = info.height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < info.height; y += 1) {
    for (let x = 0; x < info.width; x += 1) {
      const index = (y * info.width + x) * 4;
      const pixel = pixelAt(data, index);
      if (pixel.a > 0 && pixel.a < 255) partialAlpha += 1;
      if (pixel.a === 0 || !touchesTransparency(data, info.width, info.height, x, y, 8)) continue;
      edgePixels += 1;
      if (!isGreenSpill(pixel)) continue;
      greenCandidates += 1;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
      const color = `${pixel.r},${pixel.g},${pixel.b},${pixel.a}`;
      colors.set(color, (colors.get(color) ?? 0) + 1);
    }
  }

  return {
    file: path.relative(process.cwd(), file).replaceAll("\\", "/"),
    width: info.width,
    height: info.height,
    partialAlpha,
    edgePixels,
    greenCandidates,
    greenEdgePercent: edgePixels === 0 ? 0 : Number(((greenCandidates / edgePixels) * 100).toFixed(3)),
    candidateBounds: greenCandidates === 0 ? null : { minX, minY, maxX, maxY },
    commonCandidateColors: [...colors.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8),
  };
}

function replacementColor(
  data: Buffer,
  width: number,
  height: number,
  x: number,
  y: number,
  maximumRadius: number,
  isContaminated: (pixel: Pixel) => boolean,
): Pixel | undefined {
  for (let radius = 1; radius <= maximumRadius; radius += 1) {
    const candidates: Array<{ pixel: Pixel; weight: number }> = [];
    for (let offsetY = -radius; offsetY <= radius; offsetY += 1) {
      for (let offsetX = -radius; offsetX <= radius; offsetX += 1) {
        if (Math.max(Math.abs(offsetX), Math.abs(offsetY)) !== radius) continue;
        const candidateX = x + offsetX;
        const candidateY = y + offsetY;
        if (candidateX < 0 || candidateY < 0 || candidateX >= width || candidateY >= height) continue;
        const candidate = pixelAt(data, (candidateY * width + candidateX) * 4);
        if (candidate.a !== 255 || isContaminated(candidate)) continue;
        candidates.push({ pixel: candidate, weight: 1 / Math.hypot(offsetX, offsetY) });
      }
    }
    if (candidates.length < 3) continue;
    const totalWeight = candidates.reduce((sum, candidate) => sum + candidate.weight, 0);
    const channel = (key: "r" | "g" | "b") => Math.round(candidates.reduce((sum, candidate) => sum + candidate.pixel[key] * candidate.weight, 0) / totalWeight);
    return { r: channel("r"), g: channel("g"), b: channel("b"), a: 255 };
  }
  return undefined;
}

async function clean(file: string, assetId: string, edgeRadius: number): Promise<{ changedPixels: number; beforeAlpha: number; afterAlpha: number }> {
  const source = await readFile(file);
  const image = sharp(source);
  const metadata = await image.metadata();
  const { data, info } = await image.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const output = Buffer.from(data);
  const wholeAsset = usesWholeAssetCleanup(assetId);
  const isContaminated = isGreenSpill;
  let changedPixels = 0;
  let beforeAlpha = 0;

  for (let y = 0; y < info.height; y += 1) {
    for (let x = 0; x < info.width; x += 1) {
      const index = (y * info.width + x) * 4;
      const pixel = pixelAt(data, index);
      beforeAlpha += pixel.a;
      if (pixel.a === 0) {
        output[index] = 0;
        output[index + 1] = 0;
        output[index + 2] = 0;
        continue;
      }
      if (!isContaminated(pixel) || (!wholeAsset && !touchesTransparency(data, info.width, info.height, x, y, edgeRadius))) continue;
      const replacement = replacementColor(data, info.width, info.height, x, y, wholeAsset ? 64 : edgeRadius + 16, isContaminated);
      if (!replacement) continue;
      output[index] = replacement.r;
      output[index + 1] = replacement.g;
      output[index + 2] = replacement.b;
      changedPixels += 1;
    }
  }

  if (changedPixels === 0) return { changedPixels, beforeAlpha, afterAlpha: beforeAlpha };
  const encoded = await sharp(output, { raw: { width: info.width, height: info.height, channels: 4 } })
    .webp({ quality: 95, alphaQuality: 100, smartSubsample: true, effort: 6 })
    .toBuffer();
  const afterImage = sharp(encoded);
  const after = await afterImage.ensureAlpha().raw().toBuffer();
  let afterAlpha = 0;
  for (let index = 3; index < after.length; index += 4) afterAlpha += after[index] ?? 0;
  if (beforeAlpha !== afterAlpha) throw new Error(`Alpha changed while cleaning ${file}.`);
  const afterMetadata = await sharp(encoded).metadata();
  if (afterMetadata.width !== metadata.width || afterMetadata.height !== metadata.height) {
    throw new Error(`Dimensions changed while cleaning ${file}.`);
  }
  await writeFile(file, encoded);
  return { changedPixels, beforeAlpha, afterAlpha };
}

async function main(): Promise<void> {
  const write = process.argv.includes("--write");
  const rootArgument = process.argv.find((argument) => argument.startsWith("--root="));
  const assetArgument = process.argv.find((argument) => argument.startsWith("--assets="));
  const selectedAssetIds = new Set(assetArgument?.slice("--assets=".length).split(",").filter(Boolean) ?? []);
  const root = rootArgument ? path.resolve(rootArgument.slice("--root=".length)) : path.join(process.cwd(), "public", "gamefront", "v1");
  const reports = [];
  for (const asset of gamefrontAssets) {
    if (selectedAssetIds.size > 0 && !selectedAssetIds.has(asset.id)) continue;
    const relative = asset.path.replace(/^\/gamefront\/v1\//u, "");
    const file = path.join(root, relative);
    const cleanup = write && asset.id !== "fracture-overlay" ? await clean(file, asset.id, edgeRadiusFor(asset.id)) : undefined;
    reports.push({ ...(await analyze(file)), ...(cleanup ? { changedPixels: cleanup.changedPixels, alphaPreserved: cleanup.beforeAlpha === cleanup.afterAlpha } : {}) });
  }
  console.log(JSON.stringify(reports, null, 2));
}

void main();

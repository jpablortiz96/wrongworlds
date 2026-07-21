import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { submissionImageSpecs, submissionManifestVersion } from "./submission-assets";

type ManifestEntry = {
  readonly filename: string;
  readonly width: number;
  readonly height: number;
  readonly format: string;
  readonly byteSize: number;
  readonly sourceAct: string;
  readonly intendedUse: string;
};

type SubmissionManifest = {
  readonly schemaVersion: string;
  readonly images: readonly ManifestEntry[];
};

async function inspectImage(file: string, expected: { width: number; height: number; format: string }): Promise<number> {
  const metadata = await sharp(file).metadata();
  const statistics = await sharp(file).stats();
  const fileStat = await stat(file);
  if (metadata.width !== expected.width || metadata.height !== expected.height || metadata.format !== expected.format) {
    throw new Error(`${file} expected ${expected.width}x${expected.height} ${expected.format}, received ${metadata.width}x${metadata.height} ${metadata.format}.`);
  }
  if (metadata.hasAlpha && !statistics.isOpaque) throw new Error(`${file} has unexpected transparent pixels.`);
  if (statistics.entropy < 1) throw new Error(`${file} appears blank or nearly blank (entropy ${statistics.entropy}).`);
  if (fileStat.size < 30_000 || fileStat.size > 2_500_000) throw new Error(`${file} has unreasonable presentation size ${fileStat.size} bytes.`);
  return fileStat.size;
}

async function validate(): Promise<void> {
  const packageDirectory = path.join(process.cwd(), "public", "submission", "v1");
  const manifestPath = path.join(packageDirectory, "manifest.json");
  const parsed = JSON.parse(await readFile(manifestPath, "utf8")) as SubmissionManifest;
  if (parsed.schemaVersion !== submissionManifestVersion) throw new Error(`Unexpected submission manifest version ${parsed.schemaVersion}.`);
  if (parsed.images.length !== submissionImageSpecs.length) throw new Error(`Expected ${submissionImageSpecs.length} manifest entries, received ${parsed.images.length}.`);

  for (const [index, expected] of submissionImageSpecs.entries()) {
    const entry = parsed.images[index];
    if (!entry || entry.filename !== expected.filename || entry.width !== expected.width || entry.height !== expected.height || entry.format !== expected.format || entry.sourceAct !== expected.sourceAct || entry.intendedUse !== expected.intendedUse) {
      throw new Error(`Manifest entry ${index} does not match the deterministic specification for ${expected.filename}.`);
    }
    const size = await inspectImage(path.join(packageDirectory, expected.filename), expected);
    if (entry.byteSize !== size) throw new Error(`Manifest byte size for ${expected.filename} is ${entry.byteSize}, actual ${size}.`);
  }

  await inspectImage(path.join(process.cwd(), "public", "wrongworlds-og.png"), { width: 1200, height: 630, format: "png" });
  console.log(`PASS submission package: ${submissionImageSpecs.length} WebP files, deterministic manifest, and 1200x630 Open Graph PNG.`);
}

void validate();

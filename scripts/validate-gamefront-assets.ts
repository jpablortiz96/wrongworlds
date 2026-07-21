import { stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { gamefrontAssets } from "../src/experience/gamefront/gamefront-assets";

const expectedDimensions: Readonly<Record<string, readonly [number, number]>> = {
  character: [1086, 1448],
  environment: [1672, 941],
  portal: [1254, 1254],
  object: [1254, 1254],
  interactable: [1254, 1254],
  effect: [1672, 941],
};

async function validateGamefrontAssets(): Promise<void> {
  const failures: string[] = [];

  for (const asset of gamefrontAssets) {
    const file = path.join(process.cwd(), "public", asset.path.slice(1));
    try {
      const fileMetadata = await stat(file);
      if (!fileMetadata.isFile() || fileMetadata.size === 0) {
        failures.push(`${asset.path}: missing or empty`);
        continue;
      }
      const image = sharp(file);
      const metadata = await image.metadata();
      const expected = expectedDimensions[asset.kind];
      if (!expected || metadata.width !== expected[0] || metadata.height !== expected[1]) {
        failures.push(`${asset.path}: expected ${expected?.join("x") ?? "known dimensions"}, received ${metadata.width}x${metadata.height}`);
      }
      if (!metadata.hasAlpha) {
        failures.push(`${asset.path}: alpha channel missing`);
        continue;
      }
      const { data } = await image.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      let transparentPixels = 0;
      let visiblePixels = 0;
      for (let index = 3; index < data.length; index += 4) {
        const alpha = data[index] ?? 0;
        if (alpha === 0) transparentPixels += 1;
        if (alpha > 0) visiblePixels += 1;
      }
      if (transparentPixels === 0 || visiblePixels === 0) {
        failures.push(`${asset.path}: expected both transparent and visible pixels`);
      }
    } catch (error) {
      failures.push(`${asset.path}: ${error instanceof Error ? error.message : "decode failed"}`);
    }
  }

  if (failures.length > 0) {
    console.error(`Gamefront release blocked: ${failures.length} asset validation failure(s).`);
    for (const failure of failures) console.error(`- ${failure}`);
    process.exitCode = 1;
  } else {
    console.log(`Gamefront asset gate passed: ${gamefrontAssets.length}/${gamefrontAssets.length} files decode with expected dimensions and real alpha.`);
  }
}

void validateGamefrontAssets();

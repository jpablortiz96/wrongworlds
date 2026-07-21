import "server-only";
import { stat } from "node:fs/promises";
import path from "node:path";
import {
  gamefrontAssets,
  type GamefrontAssetId,
} from "../../experience/gamefront/gamefront-assets";

export async function loadAvailableGamefrontAssets(): Promise<readonly GamefrontAssetId[]> {
  const checks = await Promise.all(gamefrontAssets.map(async (asset) => {
    try {
      const metadata = await stat(path.join(process.cwd(), "public", asset.path.slice(1)));
      return metadata.isFile() && metadata.size > 0 ? asset.id : undefined;
    } catch {
      return undefined;
    }
  }));
  return checks.filter((id): id is GamefrontAssetId => id !== undefined);
}

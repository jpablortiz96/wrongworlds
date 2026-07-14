import { readFile } from "node:fs/promises";
import path from "node:path";
import { buildEvidenceArchiveModel, type EvidenceArchiveManifest } from "../../core/benchmark/archive";

const root = process.cwd();

export async function loadEvidenceArchive(): Promise<EvidenceArchiveManifest> {
  const raw: unknown = JSON.parse(await readFile(path.join(root, "evidence/archive-manifest.json"), "utf8"));
  return buildEvidenceArchiveModel(raw);
}

export function evidenceArtifactAllowlist(manifest: EvidenceArchiveManifest): Set<string> {
  const paths = manifest.datasets.map((dataset) => dataset.path);
  for (const collection of manifest.collections) {
    for (const artifact of [collection.rawPath, collection.reportPath, collection.markdownPath, collection.plotPath]) {
      if (artifact) paths.push(artifact);
    }
  }
  return new Set(paths);
}

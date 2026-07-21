import { readFile } from "node:fs/promises";
import path from "node:path";
import { buildEvidenceArchiveModel, type EvidenceArchiveManifest } from "../../core/benchmark/archive";

const root = process.cwd();

export const releasePresentationArtifactPaths = [
  "evidence/final/final-evaluation.v1.json",
  "evidence/final/final-evaluation.v1.md",
  "evidence/screenshots/evidence-archive-desktop.png",
  "evidence/screenshots/evidence-archive-mobile-es.png",
  "evidence/screenshots/judge-mode/01-museum-entrance-desktop.png",
  "evidence/screenshots/judge-mode/02-belief-interpretation.png",
  "evidence/screenshots/judge-mode/03-wrong-world-formed.png",
  "evidence/screenshots/judge-mode/04-fracture-climax.png",
  "evidence/screenshots/judge-mode/05-reasoning-change-map.png",
  "evidence/screenshots/judge-mode/06-bloom-station-transfer.png",
  "evidence/screenshots/judge-mode/07-final-evidence-scorecard.png",
  "evidence/screenshots/judge-mode/08-museum-entrance-mobile.png",
  "evidence/screenshots/judge-mode/09-accessible-2d-fallback.png",
] as const;

export async function loadEvidenceArchive(): Promise<EvidenceArchiveManifest> {
  const raw: unknown = JSON.parse(await readFile(path.join(root, "evidence/archive-manifest.json"), "utf8"));
  return buildEvidenceArchiveModel(raw);
}

export function evidenceArtifactAllowlist(manifest: EvidenceArchiveManifest): Set<string> {
  const paths: string[] = [
    ...manifest.datasets.map((dataset) => dataset.path),
    ...releasePresentationArtifactPaths,
  ];
  for (const collection of manifest.collections) {
    for (const artifact of [collection.rawPath, collection.reportPath, collection.markdownPath, collection.plotPath]) {
      if (artifact) paths.push(artifact);
    }
  }
  return new Set(paths);
}

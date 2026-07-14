import { z } from "zod";

const archiveMetricSchema = z.object({
  label: z.string(), value: z.number(), sourcePath: z.string(),
}).strict();

const archiveCollectionSchema = z.object({
  id: z.string(),
  title: z.string(),
  verificationStatus: z.enum(["verified", "pending"]),
  runId: z.string().optional(),
  mode: z.enum(["fixture", "live", "deterministic"]),
  model: z.string().optional(),
  promptVersion: z.string().optional(),
  rawPath: z.string().optional(),
  reportPath: z.string().optional(),
  markdownPath: z.string().optional(),
  plotPath: z.string().optional(),
  limitation: z.string(),
  metrics: z.array(archiveMetricSchema).optional(),
}).strict();

export const evidenceArchiveManifestSchema = z.object({
  schemaVersion: z.literal("evidence-archive.v1"),
  title: z.string(),
  datasets: z.array(z.object({
    id: z.string(), path: z.string(), examples: z.number().int().positive(),
    en: z.number().int().optional(), es: z.number().int().optional(),
    development: z.number().int().optional(), holdout: z.number().int().optional(),
    holdoutStatus: z.literal("frozen").optional(),
  }).strict()),
  collections: z.array(archiveCollectionSchema),
}).strict();

export type EvidenceArchiveManifest = z.infer<typeof evidenceArchiveManifestSchema>;

export function buildEvidenceArchiveModel(input: unknown): EvidenceArchiveManifest {
  const manifest = evidenceArchiveManifestSchema.parse(input);
  for (const collection of manifest.collections) {
    if (collection.verificationStatus === "verified" && !collection.reportPath) {
      throw new Error(`Verified archive collection ${collection.id} must reference a report.`);
    }
    if (collection.verificationStatus === "pending" && (collection.metrics?.length ?? 0) > 0) {
      throw new Error(`Pending archive collection ${collection.id} cannot publish metrics.`);
    }
  }
  return manifest;
}

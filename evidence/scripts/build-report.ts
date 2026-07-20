import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { aiBenchmarkRunSchema, aiBenchmarkRunV2Schema, beliefBenchmarkExampleSchema, beliefBenchmarkExampleV2Schema, transferBenchmarkExampleSchema, transferBenchmarkRunSchema } from "../../src/core/benchmark/schemas";
import { FINAL_HOLDOUT_RUN_ID } from "../../src/core/benchmark/closeout";
import { buildAiReportArtifacts, buildAiReportArtifactsV2, buildFinalHoldoutReportArtifactsV22, buildTransferReportArtifacts, type ReportArtifacts } from "../../src/core/benchmark/report";
import { isMain, parseArguments, readJsonLines, repositoryRoot, writeText } from "./lib";

export async function buildArtifactsForRun(relativeRunPath: string): Promise<ReportArtifacts> {
  const rawBytes = await readFile(path.join(repositoryRoot, relativeRunPath));
  const rawRunSha256 = createHash("sha256").update(rawBytes).digest("hex");
  const raw: unknown = JSON.parse(rawBytes.toString("utf8"));
  const aiV2 = aiBenchmarkRunV2Schema.safeParse(raw);
  if (aiV2.success) {
    const examples = await readJsonLines("evidence/datasets/belief-benchmark.v2.jsonl", beliefBenchmarkExampleV2Schema);
    if (aiV2.data.runId === FINAL_HOLDOUT_RUN_ID) {
      return buildFinalHoldoutReportArtifactsV22(aiV2.data, examples, rawRunSha256);
    }
    return buildAiReportArtifactsV2(aiV2.data, examples, rawRunSha256);
  }
  const ai = aiBenchmarkRunSchema.safeParse(raw);
  if (ai.success) {
    const examples = await readJsonLines("evidence/datasets/belief-benchmark.v1.jsonl", beliefBenchmarkExampleSchema);
    return buildAiReportArtifacts(ai.data, examples);
  }
  const transfer = transferBenchmarkRunSchema.safeParse(raw);
  if (transfer.success) {
    const examples = await readJsonLines("evidence/datasets/transfer-benchmark.v1.jsonl", transferBenchmarkExampleSchema);
    return buildTransferReportArtifacts(transfer.data, examples);
  }
  throw new Error(`Unsupported or invalid run artifact: ${relativeRunPath}`);
}

export async function writeReportArtifacts(relativeRunPath: string, prefix: string): Promise<void> {
  const artifacts = await buildArtifactsForRun(relativeRunPath);
  await Promise.all([
    writeText(`evidence/reports/${prefix}.json`, artifacts.json),
    writeText(`evidence/reports/${prefix}.csv`, artifacts.csv),
    writeText(`evidence/reports/${prefix}.md`, artifacts.markdown),
    writeText(`evidence/plots/${prefix}.svg`, artifacts.svg),
  ]);
}

if (isMain(import.meta.url)) {
  const args = parseArguments(process.argv.slice(2));
  const run = args.get("run");
  const normalizedRun = run?.endsWith(".json") ? run : run ? `evidence/runs/${run}.json` : undefined;
  const prefix = args.get("prefix") ?? run?.replace(/\.json$/u, "").split(/[\\/]/u).at(-1);
  if (!normalizedRun || !prefix) {
    process.stderr.write("Usage: benchmark:report -- --run <run-id> [--prefix <name>]\n");
    process.exitCode = 1;
  } else {
    writeReportArtifacts(normalizedRun, prefix).then(() => process.stdout.write(`Built reports for ${normalizedRun}. The archive was not modified.\n`)).catch((error: unknown) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = 1;
    });
  }
}

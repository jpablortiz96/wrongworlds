import { readFile } from "node:fs/promises";
import path from "node:path";
import { aiBenchmarkRunSchema, beliefBenchmarkExampleSchema, transferBenchmarkExampleSchema, transferBenchmarkRunSchema } from "../../src/core/benchmark/schemas";
import { buildAiReportArtifacts, buildTransferReportArtifacts, type ReportArtifacts } from "../../src/core/benchmark/report";
import { isMain, parseArguments, readJsonLines, repositoryRoot, writeText } from "./lib";

export async function buildArtifactsForRun(relativeRunPath: string): Promise<ReportArtifacts> {
  const raw: unknown = JSON.parse(await readFile(path.join(repositoryRoot, relativeRunPath), "utf8"));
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
  const prefix = args.get("prefix");
  if (!run || !prefix) {
    process.stderr.write("Usage: build-report.ts --run evidence/runs/<run>.json --prefix <name>\n");
    process.exitCode = 1;
  } else {
    writeReportArtifacts(run, prefix).then(() => process.stdout.write(`Built reports for ${run}.\n`)).catch((error: unknown) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = 1;
    });
  }
}

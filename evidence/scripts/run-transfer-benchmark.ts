import {
  BloomTransferError,
  createBloomTransferSession,
  transitionBloomTransfer,
} from "../../src/core/transfer/bloom-transfer";
import { bloomStationManifest } from "../../src/scenarios/bloom-station/manifest";
import {
  transferBenchmarkExampleSchema,
  transferBenchmarkRunSchema,
  type TransferBenchmarkResult,
  type TransferBenchmarkRun,
} from "../../src/core/benchmark/schemas";
import { createRunId, isMain, parseArguments, readJsonLines, sha256, writeNewJson } from "./lib";

export function evaluateTransferExample(example: Awaited<ReturnType<typeof loadTransferExamples>>[number]): TransferBenchmarkResult {
  let session = createBloomTransferSession();
  try {
    session = transitionBloomTransfer(session, { type: "COMMIT_HYPOTHESIS", hypothesis: example.hypothesis });
    for (const experimentId of example.experiments) {
      session = transitionBloomTransfer(session, { type: "RUN_COMPARISON", experimentId });
    }
    session = transitionBloomTransfer(session, { type: "BEGIN_CONCLUSION" });
    session = transitionBloomTransfer(session, {
      type: "SUBMIT_CONCLUSION", conclusion: example.conclusion, concepts: example.concepts,
    });
    return {
      exampleId: example.id,
      actualSuccessful: session.successful,
      actualTerminalState: "complete",
      actionIds: session.actions.map((action) => action.actionId),
      comparisonIds: session.comparisons.map((comparison) => comparison.comparisonId),
    };
  } catch (error) {
    const errorCode = error instanceof BloomTransferError ? error.code : "UNEXPECTED_ERROR";
    return {
      exampleId: example.id,
      actualSuccessful: false,
      actualTerminalState: errorCode === "INVALID_INPUT" ? "rejected" : "blocked",
      actionIds: session.actions.map((action) => action.actionId),
      comparisonIds: session.comparisons.map((comparison) => comparison.comparisonId),
      errorCode,
    };
  }
}

export async function loadTransferExamples() {
  return readJsonLines("evidence/datasets/transfer-benchmark.v1.jsonl", transferBenchmarkExampleSchema);
}

export async function runTransferBenchmark(argv: readonly string[]): Promise<{ readonly run: TransferBenchmarkRun; readonly outputPath: string }> {
  const args = parseArguments(argv);
  const examples = await loadTransferExamples();
  const runId = args.get("run-id") ?? createRunId("transfer");
  const run = transferBenchmarkRunSchema.parse({
    schemaVersion: "evidence-benchmark.v1",
    runId,
    createdAt: new Date().toISOString(),
    datasetVersion: "transfer-benchmark.v1",
    datasetHash: sha256(examples),
    scenarioId: bloomStationManifest.id,
    scenarioVersion: bloomStationManifest.version,
    results: examples.map(evaluateTransferExample),
  });
  const outputPath = `evidence/runs/${runId}.json`;
  await writeNewJson(outputPath, run);
  return { run, outputPath };
}

if (isMain(import.meta.url)) {
  runTransferBenchmark(process.argv.slice(2)).then(({ run, outputPath }) => {
    process.stdout.write(`${run.runId}: ${run.results.length} results -> ${outputPath}\n`);
  }).catch((error: unknown) => {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  });
}

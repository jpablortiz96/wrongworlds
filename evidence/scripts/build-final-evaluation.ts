import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { FINAL_DEVELOPMENT_RUN_ID, FINAL_HOLDOUT_RUN_ID } from "../../src/core/benchmark/closeout";
import { buildFinalEvaluationArtifacts, type FinalEvaluationArtifacts } from "../../src/core/benchmark/final-evaluation";
import { aiBenchmarkRunV2Schema, beliefBenchmarkExampleV2Schema } from "../../src/core/benchmark/schemas";
import { buildArtifactsForRun } from "./build-report";
import { isMain, readJsonLines, repositoryRoot, writeText } from "./lib";

function digest(value: Buffer | string): string {
  return createHash("sha256").update(value).digest("hex");
}

export async function buildFinalEvaluation(): Promise<FinalEvaluationArtifacts> {
  const developmentPath = `evidence/runs/${FINAL_DEVELOPMENT_RUN_ID}.json`;
  const holdoutPath = `evidence/runs/${FINAL_HOLDOUT_RUN_ID}.json`;
  const [developmentBytes, holdoutBytes, examples, developmentReport, holdoutReport] = await Promise.all([
    readFile(path.join(repositoryRoot, developmentPath)),
    readFile(path.join(repositoryRoot, holdoutPath)),
    readJsonLines("evidence/datasets/belief-benchmark.v2.jsonl", beliefBenchmarkExampleV2Schema),
    buildArtifactsForRun(developmentPath),
    buildArtifactsForRun(holdoutPath),
  ]);
  const developmentRun = aiBenchmarkRunV2Schema.parse(JSON.parse(developmentBytes.toString("utf8")) as unknown);
  const holdoutRun = aiBenchmarkRunV2Schema.parse(JSON.parse(holdoutBytes.toString("utf8")) as unknown);
  return buildFinalEvaluationArtifacts(developmentRun, holdoutRun, examples, {
    developmentRawSha256: digest(developmentBytes),
    developmentReportSha256: digest(developmentReport.json),
    holdoutRawSha256: digest(holdoutBytes),
    holdoutReportSha256: digest(holdoutReport.json),
  });
}

export async function writeFinalEvaluation(): Promise<void> {
  const artifacts = await buildFinalEvaluation();
  await Promise.all([
    writeText("evidence/final/final-evaluation.v1.json", artifacts.json),
    writeText("evidence/final/final-evaluation.v1.md", artifacts.markdown),
  ]);
}

if (isMain(import.meta.url)) {
  writeFinalEvaluation()
    .then(() => process.stdout.write("Built deterministic final evaluation artifacts.\n"))
    .catch((error: unknown) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = 1;
    });
}

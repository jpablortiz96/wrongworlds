import { readFile, readdir, access } from "node:fs/promises";
import path from "node:path";
import {
  aiBenchmarkRunSchema,
  beliefBenchmarkExampleSchema,
  sessionReplayFixtureSchema,
  transferBenchmarkExampleSchema,
  transferBenchmarkRunSchema,
} from "../../src/core/benchmark/schemas";
import { buildEvidenceArchiveModel } from "../../src/core/benchmark/archive";
import { evaluateTransferExample } from "./run-transfer-benchmark";
import { buildArtifactsForRun } from "./build-report";
import { readJsonLines, repositoryRoot, sha256 } from "./lib";
import { runReplays } from "./run-replays";

function normalizeInput(value: string): string {
  return value.trim().toLocaleLowerCase().replaceAll(/\s+/gu, " ");
}

function resolveJsonPath(value: unknown, sourcePath: string): unknown {
  return sourcePath.split(".").reduce<unknown>((current, key) =>
    typeof current === "object" && current !== null && key in current ? (current as Record<string, unknown>)[key] : undefined,
  value);
}

async function requireFile(relativePath: string): Promise<void> {
  await access(path.join(repositoryRoot, relativePath));
}

export async function validateEvidence(): Promise<string[]> {
  const checks: string[] = [];
  const beliefs = await readJsonLines("evidence/datasets/belief-benchmark.v1.jsonl", beliefBenchmarkExampleSchema);
  const transfers = await readJsonLines("evidence/datasets/transfer-benchmark.v1.jsonl", transferBenchmarkExampleSchema);
  const replays = await readJsonLines("evidence/replays/session-replays.v1.jsonl", sessionReplayFixtureSchema);
  if (beliefs.length < 80 || beliefs.filter((item) => item.language === "en").length < 40 || beliefs.filter((item) => item.language === "es").length < 40) {
    throw new Error("Belief dataset does not meet the 80 / 40 EN / 40 ES minimum.");
  }
  if (beliefs.filter((item) => item.split === "holdout").length !== 20) throw new Error("Frozen holdout must contain 20 examples in v1.");
  if (transfers.length < 30) throw new Error("Transfer dataset must contain at least 30 sessions.");
  if (replays.length !== 10) throw new Error("Exactly 10 milestone replay fixtures are required.");
  const ids = new Set<string>();
  const inputs = new Map<string, string>();
  for (const example of beliefs) {
    if (ids.has(example.id)) throw new Error(`Duplicate belief ID: ${example.id}`);
    ids.add(example.id);
    const normalized = normalizeInput(example.input);
    const priorSplit = inputs.get(normalized);
    if (priorSplit && priorSplit !== example.split) throw new Error(`Input leakage across splits: ${example.id}`);
    inputs.set(normalized, example.split);
  }
  checks.push(`datasets: ${beliefs.length} belief, ${transfers.length} transfer, ${replays.length} replay fixtures`);

  const runFiles = (await readdir(path.join(repositoryRoot, "evidence/runs"))).filter((name) => name.endsWith(".json"));
  if (runFiles.length === 0) throw new Error("No committed raw run artifacts found.");
  for (const file of runFiles) {
    const raw: unknown = JSON.parse(await readFile(path.join(repositoryRoot, "evidence/runs", file), "utf8"));
    const ai = aiBenchmarkRunSchema.safeParse(raw);
    if (ai.success) {
      if (ai.data.datasetHash !== sha256(beliefs)) throw new Error(`${file} dataset hash does not match.`);
      if (ai.data.mode === "fixture" && ai.data.model !== "fixture-belief-v1") throw new Error(`${file} disguises fixture mode.`);
      continue;
    }
    const transfer = transferBenchmarkRunSchema.safeParse(raw);
    if (!transfer.success) throw new Error(`Invalid raw run ${file}.`);
    if (transfer.data.datasetHash !== sha256(transfers)) throw new Error(`${file} dataset hash does not match.`);
    const recalculated = transfers.map(evaluateTransferExample);
    if (JSON.stringify(recalculated) !== JSON.stringify(transfer.data.results)) throw new Error(`${file} differs from current transfer implementation.`);
  }
  checks.push(`raw runs: ${runFiles.length} schema-valid append-only artifacts`);

  const archiveRaw: unknown = JSON.parse(await readFile(path.join(repositoryRoot, "evidence/archive-manifest.json"), "utf8"));
  const archive = buildEvidenceArchiveModel(archiveRaw);
  for (const dataset of archive.datasets) await requireFile(dataset.path);
  for (const collection of archive.collections) {
    if (collection.verificationStatus === "pending") continue;
    if (!collection.reportPath) throw new Error(`Verified collection ${collection.id} lacks report path.`);
    await requireFile(collection.reportPath);
    const report: unknown = JSON.parse(await readFile(path.join(repositoryRoot, collection.reportPath), "utf8"));
    for (const metric of collection.metrics ?? []) {
      if (resolveJsonPath(report, metric.sourcePath) !== metric.value) throw new Error(`Untraceable metric ${collection.id}/${metric.label}.`);
    }
    if (collection.rawPath) {
      await requireFile(collection.rawPath);
      if (!collection.markdownPath || !collection.plotPath) throw new Error(`Collection ${collection.id} lacks generated report references.`);
      const prefix = path.basename(collection.reportPath, ".json");
      const regenerated = await buildArtifactsForRun(collection.rawPath);
      const committed = {
        json: await readFile(path.join(repositoryRoot, collection.reportPath), "utf8"),
        csv: await readFile(path.join(repositoryRoot, `evidence/reports/${prefix}.csv`), "utf8"),
        markdown: await readFile(path.join(repositoryRoot, collection.markdownPath), "utf8"),
        svg: await readFile(path.join(repositoryRoot, collection.plotPath), "utf8"),
      };
      if (JSON.stringify(regenerated) !== JSON.stringify(committed)) throw new Error(`Generated artifacts drifted for ${collection.id}.`);
    }
  }
  checks.push(`archive: ${archive.collections.filter((item) => item.verificationStatus === "verified").length} verified, ${archive.collections.filter((item) => item.verificationStatus === "pending").length} pending`);

  const replayReport = await runReplays(false);
  const committedReplay = await readFile(path.join(repositoryRoot, "evidence/reports/session-replays-v1.json"), "utf8");
  if (replayReport !== committedReplay) throw new Error("Session replay report cannot be regenerated exactly.");
  checks.push("reports: metrics, CSV, Markdown, SVG, and replay projections regenerate byte-for-byte");

  const sensitivePattern = /(sk-[a-zA-Z0-9_-]{16,}|OPENAI_API_KEY\s*=\s*[^\s]+)/gu;
  for (const relativePath of ["evidence/archive-manifest.json", ...runFiles.map((file) => `evidence/runs/${file}`)]) {
    const text = await readFile(path.join(repositoryRoot, relativePath), "utf8");
    if (sensitivePattern.test(text)) throw new Error(`Potential credential found in ${relativePath}.`);
    sensitivePattern.lastIndex = 0;
  }
  checks.push("privacy: no credential-like values in public evidence artifacts");
  const pilotTemplate = await readFile(path.join(repositoryRoot, "evidence/pilot/RESPONSE_TEMPLATE.csv"), "utf8");
  const pilotLines = pilotTemplate.trim().split(/\r?\n/u);
  if (pilotLines.length !== 1 || !pilotLines[0]?.includes("participant_id") || !pilotLines[0]?.includes("optional_comment")) {
    throw new Error("Pilot response template must remain empty and contain the approved fields.");
  }
  for (const required of ["PILOT_PROTOCOL.md", "CONSENT_AND_PRIVACY.md", "ANALYSIS_PLAN.md"]) {
    await requireFile(`evidence/pilot/${required}`);
  }
  checks.push("pilot: protocol present and response template contains zero participant rows");
  return checks;
}

validateEvidence().then((checks) => {
  for (const check of checks) process.stdout.write(`PASS ${check}\n`);
}).catch((error: unknown) => {
  process.stderr.write(`FAIL ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});

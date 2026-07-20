import { createHash } from "node:crypto";
import { readFile, readdir, access } from "node:fs/promises";
import path from "node:path";
import {
  aiBenchmarkRunSchema,
  aiBenchmarkRunV2Schema,
  beliefBenchmarkExampleSchema,
  beliefBenchmarkExampleV2Schema,
  sessionReplayFixtureSchema,
  transferBenchmarkExampleSchema,
  transferBenchmarkRunSchema,
} from "../../src/core/benchmark/schemas";
import { buildEvidenceArchiveModel } from "../../src/core/benchmark/archive";
import {
  serializeBalancedDevelopmentSelection,
  validateBalancedDevelopmentSelection,
} from "../../src/core/benchmark/selection";
import { evaluateTransferExample } from "./run-transfer-benchmark";
import { buildArtifactsForRun } from "./build-report";
import { buildFinalEvaluation } from "./build-final-evaluation";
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
  const beliefsV2 = await readJsonLines("evidence/datasets/belief-benchmark.v2.jsonl", beliefBenchmarkExampleV2Schema);
  const transfers = await readJsonLines("evidence/datasets/transfer-benchmark.v1.jsonl", transferBenchmarkExampleSchema);
  const replays = await readJsonLines("evidence/replays/session-replays.v1.jsonl", sessionReplayFixtureSchema);
  if (beliefs.length < 80 || beliefs.filter((item) => item.language === "en").length < 40 || beliefs.filter((item) => item.language === "es").length < 40) {
    throw new Error("Belief dataset does not meet the 80 / 40 EN / 40 ES minimum.");
  }
  if (beliefs.filter((item) => item.split === "holdout").length !== 20) throw new Error("Frozen holdout must contain 20 examples in v1.");
  if (beliefsV2.length !== beliefs.length || beliefsV2.filter((item) => item.split === "holdout").length !== 20) {
    throw new Error("V2 belief dataset must preserve the 80-example / 20-holdout split.");
  }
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
  checks.push(`datasets: ${beliefs.length} belief v1, ${beliefsV2.length} belief v2, ${transfers.length} transfer, ${replays.length} replay fixtures`);

  const selectionRelativePath = "evidence/selections/balanced-development-20.v1.json";
  const selectionPath = path.join(repositoryRoot, selectionRelativePath);
  const selectionBytes = await readFile(selectionPath, "utf8");
  const selection = validateBalancedDevelopmentSelection(JSON.parse(selectionBytes) as unknown, beliefsV2, sha256(beliefsV2));
  if (serializeBalancedDevelopmentSelection(selection) !== selectionBytes) {
    throw new Error("Balanced development selection does not reproduce byte-for-byte.");
  }
  checks.push("selection: 10 mirrored development pairs / 20 unique IDs frozen byte-for-byte without holdout or calibration cases");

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
    const aiV2 = aiBenchmarkRunV2Schema.safeParse(raw);
    if (aiV2.success) {
      if (aiV2.data.datasetHash !== sha256(beliefsV2)) throw new Error(`${file} v2 dataset hash does not match.`);
      if (aiV2.data.mode === "fixture" && aiV2.data.model !== "fixture-belief-v2") throw new Error(`${file} disguises v2 fixture mode.`);
      continue;
    }
    const transfer = transferBenchmarkRunSchema.safeParse(raw);
    if (!transfer.success) throw new Error(`Invalid raw run ${file}.`);
    if (transfer.data.datasetHash !== sha256(transfers)) throw new Error(`${file} dataset hash does not match.`);
    const recalculated = transfers.map(evaluateTransferExample);
    if (JSON.stringify(recalculated) !== JSON.stringify(transfer.data.results)) throw new Error(`${file} differs from current transfer implementation.`);
  }
  const preservedLiveHashes: Readonly<Record<string, string>> = {
    "ai-live-20260718T212113029Z-34988.json": "c57da7ff1099de0104e888f2d80c9479ee3034dad075bb0f86b39b25a916316b",
    "ai-live-20260718T220029707Z-12948.json": "3236e24a07d026a76af5a4b91cc55dcfa3cab45a785739fe599788a4cf01cccc",
    "ai-live-20260718T221430948Z-14512.json": "4bd814c9182b01d167954c623d6bef78baf07c02944ff8618b62a275457c35be",
    "ai-live-20260719T015829469Z-22428.json": "c008da1aba6e4bcfdc04ed3415bdc2c806647b346f3a5dc8804ad81f332bb1d3",
    "ai-live-20260719T195109823Z-24680.json": "940de840c360a3ceeacf90393cd25aa18d6ab2dc4739dc153668f55688b071b4",
    "ai-live-20260720T162933063Z-24792.json": "63901d07b7c6430fbc11245850fcc693a221f6f96f4d2c703b5580989038b9d3",
    "ai-live-20260720T192203945Z-33656.json": "c30159f55dfe088a05cfca997f6fda37677a0f21abb54d805b1b6e3da7002e1f",
    "ai-live-20260720T195247731Z-11704.json": "d752bb5b10e5893f44ce21be9d2c3ca1fef9f14173f594a24afe79676d30339d",
  };
  for (const [file, expectedHash] of Object.entries(preservedLiveHashes)) {
    const bytes = await readFile(path.join(repositoryRoot, "evidence/runs", file));
    const actualHash = createHash("sha256").update(bytes).digest("hex");
    if (actualHash !== expectedHash) throw new Error(`Immutable exploratory run changed: ${file}.`);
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

  const reportJsonFiles = (await readdir(path.join(repositoryRoot, "evidence/reports")))
    .filter((file) => file.endsWith(".json") && runFiles.includes(file));
  for (const reportJsonFile of reportJsonFiles) {
    const runId = reportJsonFile.replace(/\.json$/u, "");
    const regenerated = await buildArtifactsForRun(`evidence/runs/${runId}.json`);
    const committed = {
      json: await readFile(path.join(repositoryRoot, `evidence/reports/${runId}.json`), "utf8"),
      csv: await readFile(path.join(repositoryRoot, `evidence/reports/${runId}.csv`), "utf8"),
      markdown: await readFile(path.join(repositoryRoot, `evidence/reports/${runId}.md`), "utf8"),
      svg: await readFile(path.join(repositoryRoot, `evidence/plots/${runId}.svg`), "utf8"),
    };
    if (JSON.stringify(regenerated) !== JSON.stringify(committed)) throw new Error(`Generated artifacts drifted for ${runId}.`);
  }

  const finalEvaluation = await buildFinalEvaluation();
  const committedFinalEvaluation = {
    json: await readFile(path.join(repositoryRoot, "evidence/final/final-evaluation.v1.json"), "utf8"),
    markdown: await readFile(path.join(repositoryRoot, "evidence/final/final-evaluation.v1.md"), "utf8"),
  };
  if (JSON.stringify(finalEvaluation) !== JSON.stringify(committedFinalEvaluation)) {
    throw new Error("Final evaluation artifacts do not regenerate byte-for-byte.");
  }

  const replayReport = await runReplays(false);
  const committedReplay = await readFile(path.join(repositoryRoot, "evidence/reports/session-replays-v1.json"), "utf8");
  if (replayReport !== committedReplay) throw new Error("Session replay report cannot be regenerated exactly.");
  checks.push(`reports: ${reportJsonFiles.length} historical/current report quartets plus final evaluation and replay projections regenerate byte-for-byte`);

  const reportFiles = [
    ...(await readdir(path.join(repositoryRoot, "evidence/reports"))).map((file) => `evidence/reports/${file}`),
    ...(await readdir(path.join(repositoryRoot, "evidence/plots"))).map((file) => `evidence/plots/${file}`),
  ];
  const sensitivePattern = /(sk-[a-zA-Z0-9_-]{16,}|OPENAI_API_KEY\s*=\s*[^\s]+)/gu;
  const mojibakePattern = /Ã|Â|â€|ðŸ|ï¿½|learningefficacy/gu;
  for (const relativePath of [
    "evidence/archive-manifest.json",
    "evidence/final/final-evaluation.v1.json",
    "evidence/final/final-evaluation.v1.md",
    selectionRelativePath,
    ...runFiles.map((file) => `evidence/runs/${file}`),
    ...reportFiles,
  ]) {
    const bytes = await readFile(path.join(repositoryRoot, relativePath));
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    if (sensitivePattern.test(text)) throw new Error(`Potential credential found in ${relativePath}.`);
    sensitivePattern.lastIndex = 0;
    if (mojibakePattern.test(text)) throw new Error(`Common mojibake found in ${relativePath}.`);
    mojibakePattern.lastIndex = 0;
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

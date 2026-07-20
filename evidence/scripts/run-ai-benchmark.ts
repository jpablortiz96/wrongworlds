import { evaluateMeaningfulExplanation } from "../../src/core/ai/meaningful-text";
import {
  interpretBeliefDetailedVersioned,
  type AiRuntimeConfig,
} from "../../src/integrations/openai/belief-interpreter";
import { resolveBeliefRuntimeProfile, type BeliefContractVersion } from "../../src/integrations/openai/runtime-profiles";
import { beliefModelPromptVersion as currentBeliefModelPromptVersion } from "../../src/integrations/openai/prompts/belief-model.v2.2";
import {
  aiBenchmarkRunSchema,
  aiBenchmarkRunV2Schema,
  beliefBenchmarkExampleSchema,
  beliefBenchmarkExampleV2Schema,
  type AiBenchmarkRun,
  type AiBenchmarkRunV2,
  type BeliefBenchmarkResult,
  type BeliefBenchmarkResultV2,
  type VersionedAiBenchmarkRun,
} from "../../src/core/benchmark/schemas";
import { createRunId, isMain, parseArguments, readJson, readJsonLines, sha256, writeNewJson } from "./lib";

interface PricingConfig {
  readonly version: string;
  readonly models: Record<string, { readonly inputUsdPerMillion: number; readonly outputUsdPerMillion: number }>;
}

type ContractSelection = "v1" | "v2";
type DatasetSelection = "v1" | "v2";
type BenchmarkExample = Awaited<ReturnType<typeof loadExamples>>[number];

const helpText = `WrongWorlds belief benchmark

Usage:
  npm run benchmark:ai -- --mode <fixture|live> [options]

Options:
  --help                         Show this help and exit 0; --mode is not required.
  --mode <fixture|live>          Required for an evaluation run. Live never falls back.
  --contract <v1|v2>            Belief contract; default v2 (current prompt ${currentBeliefModelPromptVersion}).
  --dataset <v1|v2>             Matching belief dataset; default follows contract.
  --split <all|development|holdout>  Default all.
  --ids <id,id|selected-stability-set> Exact IDs or the declared stability subset.
  --repeat <N>                   Positive repetition count; default 1.
  --max-examples <N>             Hard evaluated-result cap; live default 20.
  --max-cost <USD>               Requires verified pricing for the exact model.
  --run-id <id>                  Optional append-only artifact ID.

Environment:
  OPENAI_API_KEY and OPENAI_MODEL are required only for --mode live.
  OPENAI_TIMEOUT_MS may override the selected runtime profile and is recorded in the raw run.

Examples:
  npm run benchmark:ai -- --mode fixture --contract v2 --dataset v2
  npm run benchmark:ai -- --mode live --contract v2 --dataset v2 --split development --ids belief-en-005,belief-es-005
  npm run benchmark:ai -- --mode fixture --contract v1 --dataset v1 --run-id reproduce-v1-fixture
`;

export function benchmarkAiHelp(): string {
  return helpText;
}

function contractVersion(selection: ContractSelection): BeliefContractVersion {
  return selection === "v1" ? "1.0.0" : "2.0.0";
}

export function requireLiveBenchmarkConfig(
  env: Readonly<Record<string, string | undefined>>,
  selection: ContractSelection = "v2",
): AiRuntimeConfig {
  const apiKey = env.OPENAI_API_KEY?.trim();
  const model = env.OPENAI_MODEL?.trim();
  if (!apiKey || !model) {
    throw new Error("Live benchmark requires both OPENAI_API_KEY and OPENAI_MODEL. Fixture fallback is disabled.");
  }
  return { ...resolveBeliefRuntimeProfile(contractVersion(selection), env), mode: "openai", model, apiKey };
}

function positiveInteger(value: string | undefined, fallback: number): number {
  if (value === undefined) return fallback;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 1) throw new Error(`Expected a positive integer, received ${value}.`);
  return parsed;
}

export function resolveMaximumExamples(
  configuredValue: string | undefined,
  mode: "fixture" | "live",
  selectedExamples: number,
  repeat: number,
): number {
  return positiveInteger(configuredValue, mode === "live" ? 20 : selectedExamples * repeat);
}

async function loadExamples(contract: ContractSelection, dataset: DatasetSelection) {
  if (contract !== dataset) throw new Error("--contract and --dataset must select the same version.");
  return contract === "v1"
    ? readJsonLines("evidence/datasets/belief-benchmark.v1.jsonl", beliefBenchmarkExampleSchema)
    : readJsonLines("evidence/datasets/belief-benchmark.v2.jsonl", beliefBenchmarkExampleV2Schema);
}

export async function runAiBenchmark(
  argv: readonly string[],
  env: Readonly<Record<string, string | undefined>> = process.env,
): Promise<{ readonly run: VersionedAiBenchmarkRun; readonly outputPath: string }> {
  const args = parseArguments(argv);
  const mode = args.get("mode");
  if (mode !== "fixture" && mode !== "live") throw new Error("--mode must be fixture or live.");
  const contract = (args.get("contract") ?? "v2") as ContractSelection;
  const dataset = (args.get("dataset") ?? contract) as DatasetSelection;
  if (!(["v1", "v2"] as const).includes(contract)) throw new Error("--contract must be v1 or v2.");
  if (!(["v1", "v2"] as const).includes(dataset)) throw new Error("--dataset must be v1 or v2.");
  const split = args.get("split") ?? "all";
  if (!("all" === split || "development" === split || "holdout" === split)) throw new Error("--split must be all, development, or holdout.");
  const repeat = positiveInteger(args.get("repeat"), 1);
  const version = contractVersion(contract);
  const profile = resolveBeliefRuntimeProfile(version, env);
  const config = mode === "live"
    ? requireLiveBenchmarkConfig(env, contract)
    : { ...profile, mode: "fixture", model: `fixture-belief-${contract}` } satisfies AiRuntimeConfig;
  const examples = await loadExamples(contract, dataset);
  const idsArgument = args.get("ids");
  const requestedFilter = idsArgument === "selected-stability-set"
    ? examples.filter((example) => example.stabilitySet).map((example) => example.id)
    : idsArgument?.split(",").map((id) => id.trim()).filter(Boolean);
  const selected = examples.filter((example) =>
    (split === "all" || example.split === split) && (!requestedFilter || requestedFilter.includes(example.id)),
  );
  if (selected.length === 0) throw new Error("No benchmark examples match the requested filters.");
  if (requestedFilter) {
    const known = new Set(selected.map((example) => example.id));
    const missing = requestedFilter.filter((id) => !known.has(id));
    if (missing.length > 0) throw new Error(`Unknown or split-excluded IDs: ${missing.join(", ")}`);
  }
  const exactRequestedIds = selected.map((example) => example.id);
  const pricing = await readJson("evidence/pricing/pricing.v1.json") as PricingConfig;
  const modelPrice = pricing.models[config.model];
  const maxCostValue = args.get("max-cost");
  const maxCostUsd = maxCostValue === undefined ? undefined : Number(maxCostValue);
  if (maxCostUsd !== undefined && (!Number.isFinite(maxCostUsd) || maxCostUsd <= 0)) throw new Error("--max-cost must be positive.");
  if (maxCostUsd !== undefined && !modelPrice) throw new Error(`Cannot enforce --max-cost: ${config.model} has no verified entry in ${pricing.version}.`);
  const maxExamples = resolveMaximumExamples(args.get("max-examples"), mode, selected.length, repeat);
  const results: Array<BeliefBenchmarkResult | BeliefBenchmarkResultV2> = [];
  let accumulatedCost = 0;
  let stoppedReason: AiBenchmarkRun["stoppedReason"] = "complete";
  outer: for (let repetition = 1; repetition <= repeat; repetition += 1) {
    for (const example of selected as BenchmarkExample[]) {
      if (results.length >= maxExamples) { stoppedReason = "max_examples"; break outer; }
      const inputHash = sha256({ locale: example.language, stage: example.stage, text: example.input });
      if (example.stage === "revised" && !evaluateMeaningfulExplanation(example.input).accepted) {
        results.push({ exampleId: example.id, repetition, status: "rejected", latencyMs: 0, retryCount: 0, inputHash });
        continue;
      }
      const detailed = await interpretBeliefDetailedVersioned(
        { text: example.input, locale: example.language, stage: example.stage },
        config,
      );
      if (detailed.result.status === "error") {
        results.push({
          exampleId: example.id,
          repetition,
          status: "error",
          latencyMs: detailed.diagnostics.latencyMs,
          retryCount: detailed.diagnostics.retryCount,
          inputHash,
          ...(detailed.diagnostics.providerModel ? { providerModel: detailed.diagnostics.providerModel } : {}),
          validationFailure: detailed.result.code,
          ...(detailed.diagnostics.sanitizedRawOutput === undefined ? {} : { sanitizedRawOutput: detailed.diagnostics.sanitizedRawOutput }),
        });
        continue;
      }
      const interpretation = detailed.result.interpretation;
      const usage = detailed.diagnostics.usage;
      const estimatedCostUsd = usage && modelPrice
        ? (usage.inputTokens * modelPrice.inputUsdPerMillion + usage.outputTokens * modelPrice.outputUsdPerMillion) / 1_000_000
        : undefined;
      accumulatedCost += estimatedCostUsd ?? 0;
      results.push({
        exampleId: example.id,
        repetition,
        status: "success",
        latencyMs: interpretation.provenance.latencyMs,
        retryCount: detailed.diagnostics.retryCount,
        ...(detailed.diagnostics.providerModel ? { providerModel: detailed.diagnostics.providerModel } : {}),
        inputHash: interpretation.provenance.inputHash,
        outputHash: interpretation.provenance.outputHash,
        sanitizedRawOutput: detailed.diagnostics.sanitizedRawOutput,
        parsed: interpretation.beliefModel,
        ...(usage ? { usage } : {}),
        ...(estimatedCostUsd === undefined ? {} : { estimatedCostUsd }),
      } as BeliefBenchmarkResult | BeliefBenchmarkResultV2);
      if (maxCostUsd !== undefined && accumulatedCost >= maxCostUsd) { stoppedReason = "max_cost"; break outer; }
    }
  }
  const costStatus = modelPrice && results.filter((result) => result.status === "success").every((result) => result.usage)
    ? "resolved" as const : "unresolved" as const;
  const runId = args.get("run-id") ?? createRunId(`ai-${mode}`);
  const common = {
    runId,
    createdAt: new Date().toISOString(),
    mode,
    model: config.model,
    datasetHash: sha256(examples),
    split,
    repeat,
    maxExamples,
    ...(maxCostUsd === undefined ? {} : { maxCostUsd }),
    pricingVersion: pricing.version,
    costStatus,
    stoppedReason,
  };
  const run: VersionedAiBenchmarkRun = contract === "v1"
    ? aiBenchmarkRunSchema.parse({
        ...common,
        schemaVersion: "evidence-benchmark.v1",
        promptVersion: "belief-model.v1",
        outputSchemaVersion: "1.0.0",
        datasetVersion: "belief-benchmark.v1",
        ...(requestedFilter ? { requestedIds: requestedFilter } : {}),
        results,
      })
    : aiBenchmarkRunV2Schema.parse({
        ...common,
        schemaVersion: "evidence-benchmark.v2",
        beliefModelContractVersion: "2.0.0",
        promptVersion: currentBeliefModelPromptVersion,
        outputSchemaVersion: "2.0.0",
        runtimeProfileVersion: config.runtimeProfileVersion,
        effectiveTimeoutMs: config.timeoutMs,
        effectiveRetryCount: config.automaticRetryCount,
        datasetVersion: "belief-benchmark.v2",
        requestedIds: exactRequestedIds,
        results,
      });
  const outputPath = `evidence/runs/${runId}.json`;
  await writeNewJson(outputPath, run);
  return { run, outputPath };
}

if (isMain(import.meta.url)) {
  const argv = process.argv.slice(2);
  if (argv.includes("--help")) {
    process.stdout.write(benchmarkAiHelp());
  } else {
    runAiBenchmark(argv).then(({ run, outputPath }) => {
      process.stdout.write(`${run.runId}: ${run.results.length} results -> ${outputPath}\n`);
    }).catch((error: unknown) => {
      process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
      process.exitCode = 1;
    });
  }
}

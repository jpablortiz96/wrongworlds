import { evaluateMeaningfulExplanation } from "../../src/core/ai/meaningful-text";
import { beliefModelPromptVersion } from "../../src/integrations/openai/prompts/belief-model.v1";
import {
  interpretBeliefDetailed,
  type AiRuntimeConfig,
} from "../../src/integrations/openai/belief-interpreter";
import {
  aiBenchmarkRunSchema,
  beliefBenchmarkExampleSchema,
  type AiBenchmarkRun,
  type BeliefBenchmarkResult,
} from "../../src/core/benchmark/schemas";
import { createRunId, isMain, parseArguments, readJson, readJsonLines, sha256, writeNewJson } from "./lib";

interface PricingConfig {
  readonly version: string;
  readonly models: Record<string, { readonly inputUsdPerMillion: number; readonly outputUsdPerMillion: number }>;
}

export function requireLiveBenchmarkConfig(env: Readonly<Record<string, string | undefined>>): AiRuntimeConfig {
  const apiKey = env.OPENAI_API_KEY?.trim();
  const model = env.OPENAI_MODEL?.trim();
  if (!apiKey || !model) {
    throw new Error("Live benchmark requires both OPENAI_API_KEY and OPENAI_MODEL. Fixture fallback is disabled.");
  }
  return { mode: "openai", model, apiKey };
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

export async function runAiBenchmark(
  argv: readonly string[],
  env: Readonly<Record<string, string | undefined>> = process.env,
): Promise<{ readonly run: AiBenchmarkRun; readonly outputPath: string }> {
  const args = parseArguments(argv);
  const mode = args.get("mode");
  if (mode !== "fixture" && mode !== "live") throw new Error("--mode must be fixture or live.");
  const split = args.get("split") ?? "all";
  if (!(["all", "development", "holdout"] as const).includes(split as "all")) throw new Error("--split must be all, development, or holdout.");
  const repeat = positiveInteger(args.get("repeat"), 1);
  const config = mode === "live" ? requireLiveBenchmarkConfig(env) : { mode: "fixture", model: "fixture-belief-v1" } satisfies AiRuntimeConfig;
  const examples = await readJsonLines("evidence/datasets/belief-benchmark.v1.jsonl", beliefBenchmarkExampleSchema);
  const idsArgument = args.get("ids");
  const requestedIds = idsArgument === "selected-stability-set"
    ? examples.filter((example) => example.stabilitySet).map((example) => example.id)
    : idsArgument?.split(",").map((id) => id.trim()).filter(Boolean);
  const selected = examples.filter((example) =>
    (split === "all" || example.split === split) && (!requestedIds || requestedIds.includes(example.id)),
  );
  if (selected.length === 0) throw new Error("No benchmark examples match the requested filters.");
  if (requestedIds) {
    const known = new Set(selected.map((example) => example.id));
    const missing = requestedIds.filter((id) => !known.has(id));
    if (missing.length > 0) throw new Error(`Unknown or split-excluded IDs: ${missing.join(", ")}`);
  }
  const pricing = await readJson("evidence/pricing/pricing.v1.json") as PricingConfig;
  const modelPrice = pricing.models[config.model];
  const maxCostValue = args.get("max-cost");
  const maxCostUsd = maxCostValue === undefined ? undefined : Number(maxCostValue);
  if (maxCostUsd !== undefined && (!Number.isFinite(maxCostUsd) || maxCostUsd <= 0)) throw new Error("--max-cost must be positive.");
  if (maxCostUsd !== undefined && !modelPrice) {
    throw new Error(`Cannot enforce --max-cost: ${config.model} has no verified entry in ${pricing.version}.`);
  }
  const maxExamples = resolveMaximumExamples(args.get("max-examples"), mode, selected.length, repeat);
  const results: BeliefBenchmarkResult[] = [];
  let accumulatedCost = 0;
  let stoppedReason: AiBenchmarkRun["stoppedReason"] = "complete";
  outer: for (let repetition = 1; repetition <= repeat; repetition += 1) {
    for (const example of selected) {
      if (results.length >= maxExamples) { stoppedReason = "max_examples"; break outer; }
      const inputHash = sha256({ locale: example.language, stage: example.stage, text: example.input });
      if (example.stage === "revised" && !evaluateMeaningfulExplanation(example.input).accepted) {
        results.push({ exampleId: example.id, repetition, status: "rejected", latencyMs: 0, retryCount: 0, inputHash });
        continue;
      }
      const detailed = await interpretBeliefDetailed({ text: example.input, locale: example.language, stage: example.stage }, config);
      if (detailed.result.status === "error") {
        results.push({
          exampleId: example.id, repetition, status: "error", latencyMs: detailed.diagnostics.latencyMs,
          retryCount: detailed.diagnostics.retryCount, inputHash,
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
      });
      if (maxCostUsd !== undefined && accumulatedCost >= maxCostUsd) { stoppedReason = "max_cost"; break outer; }
    }
  }
  const costStatus = modelPrice && results.filter((result) => result.status === "success").every((result) => result.usage)
    ? "resolved" as const : "unresolved" as const;
  const runId = args.get("run-id") ?? createRunId(`ai-${mode}`);
  const run = aiBenchmarkRunSchema.parse({
    schemaVersion: "evidence-benchmark.v1",
    runId,
    createdAt: new Date().toISOString(),
    mode,
    model: config.model,
    promptVersion: beliefModelPromptVersion,
    outputSchemaVersion: "1.0.0",
    datasetVersion: "belief-benchmark.v1",
    datasetHash: sha256(examples),
    split,
    ...(requestedIds ? { requestedIds } : {}),
    repeat,
    maxExamples,
    ...(maxCostUsd === undefined ? {} : { maxCostUsd }),
    pricingVersion: pricing.version,
    costStatus,
    stoppedReason,
    results,
  });
  const outputPath = `evidence/runs/${runId}.json`;
  await writeNewJson(outputPath, run);
  return { run, outputPath };
}

if (isMain(import.meta.url)) {
  runAiBenchmark(process.argv.slice(2)).then(({ run, outputPath }) => {
    process.stdout.write(`${run.runId}: ${run.results.length} results -> ${outputPath}\n`);
  }).catch((error: unknown) => {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  });
}

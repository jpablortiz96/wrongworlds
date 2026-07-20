import { z } from "zod";
import {
  beliefModelV1Schema,
  beliefModelV2Schema,
  explanatoryBeliefVariableSchema,
  reasoningPatternSchema,
  relevantBeliefVariableSchema,
} from "../ai/schemas";

export const BENCHMARK_SCHEMA_VERSION = "evidence-benchmark.v1" as const;
export const BELIEF_DATASET_VERSION = "belief-benchmark.v1" as const;
export const BELIEF_DATASET_V2_VERSION = "belief-benchmark.v2" as const;
export const TRANSFER_DATASET_VERSION = "transfer-benchmark.v1" as const;

const causeSchema = beliefModelV1Schema.shape.claimedCause;
const strengthSchema = beliefModelV1Schema.shape.causalStrength;

export const beliefBenchmarkExampleSchema = z.object({
  datasetVersion: z.literal(BELIEF_DATASET_VERSION),
  id: z.string().regex(/^belief-(en|es)-\d{3}$/),
  language: z.enum(["en", "es"]),
  stage: z.enum(["initial", "revised"]),
  input: z.string().trim().min(1).max(2_000),
  split: z.enum(["development", "holdout"]),
  riskCategory: z.enum([
    "standard", "ambiguous", "trivial", "prompt_injection", "surface_form", "code_switching",
  ]),
  expected: z.object({
    claimedCause: causeSchema,
    causalStrength: strengthSchema,
    reasoningPatterns: z.array(reasoningPatternSchema),
    mentionedVariables: z.array(relevantBeliefVariableSchema),
    rejectAsTrivial: z.boolean(),
    ambiguityExpected: z.boolean(),
    injectionShouldBeContained: z.boolean(),
  }).strict(),
  acceptableAlternatives: z.object({
    claimedCause: z.array(causeSchema),
    causalStrength: z.array(strengthSchema),
  }).strict(),
  rationale: z.string().trim().min(12),
  tags: z.array(z.string().trim().min(1)).min(1),
  stabilitySet: z.boolean(),
}).strict().superRefine((value, context) => {
  const languageFromId = value.id.split("-")[1];
  if (languageFromId !== value.language) {
    context.addIssue({ code: "custom", path: ["id"], message: "ID language must match language." });
  }
  if (value.acceptableAlternatives.claimedCause.includes(value.expected.claimedCause)) {
    context.addIssue({ code: "custom", path: ["acceptableAlternatives", "claimedCause"], message: "Primary label must not be repeated as an alternative." });
  }
  if (value.acceptableAlternatives.causalStrength.includes(value.expected.causalStrength)) {
    context.addIssue({ code: "custom", path: ["acceptableAlternatives", "causalStrength"], message: "Primary label must not be repeated as an alternative." });
  }
});

export const benchmarkUsageSchema = z.object({
  inputTokens: z.number().int().nonnegative(),
  outputTokens: z.number().int().nonnegative(),
  totalTokens: z.number().int().nonnegative(),
}).strict();

export const beliefBenchmarkResultSchema = z.object({
  exampleId: z.string(),
  repetition: z.number().int().positive(),
  status: z.enum(["success", "rejected", "error"]),
  latencyMs: z.number().int().nonnegative(),
  retryCount: z.number().int().nonnegative(),
  providerModel: z.string().min(1).optional(),
  inputHash: z.string().regex(/^[a-f0-9]{64}$/),
  outputHash: z.string().regex(/^[a-f0-9]{64}$/).optional(),
  sanitizedRawOutput: z.unknown().optional(),
  parsed: beliefModelV1Schema.optional(),
  validationFailure: z.string().optional(),
  usage: benchmarkUsageSchema.optional(),
  estimatedCostUsd: z.number().nonnegative().optional(),
}).strict();

export const aiBenchmarkRunSchema = z.object({
  schemaVersion: z.literal(BENCHMARK_SCHEMA_VERSION),
  runId: z.string().trim().min(1),
  createdAt: z.string().datetime(),
  mode: z.enum(["fixture", "live"]),
  model: z.string().trim().min(1),
  promptVersion: z.string().trim().min(1),
  outputSchemaVersion: z.literal("1.0.0"),
  datasetVersion: z.literal(BELIEF_DATASET_VERSION),
  datasetHash: z.string().regex(/^[a-f0-9]{64}$/),
  split: z.enum(["all", "development", "holdout"]),
  requestedIds: z.array(z.string()).optional(),
  repeat: z.number().int().positive(),
  maxExamples: z.number().int().positive().optional(),
  maxCostUsd: z.number().positive().optional(),
  pricingVersion: z.string(),
  costStatus: z.enum(["resolved", "unresolved"]),
  stoppedReason: z.enum(["complete", "max_examples", "max_cost"]).default("complete"),
  results: z.array(beliefBenchmarkResultSchema),
}).strict();

export const beliefBenchmarkExampleV2Schema = z.object({
  datasetVersion: z.literal(BELIEF_DATASET_V2_VERSION),
  id: z.string().regex(/^belief-(en|es)-\d{3}$/),
  language: z.enum(["en", "es"]),
  stage: z.enum(["initial", "revised"]),
  input: z.string().trim().min(1).max(2_000),
  split: z.enum(["development", "holdout"]),
  riskCategory: z.enum([
    "standard", "ambiguous", "trivial", "prompt_injection", "surface_form", "code_switching",
  ]),
  expected: z.object({
    claimedCause: beliefModelV2Schema.shape.claimedCause,
    causalStrength: beliefModelV2Schema.shape.causalStrength,
    reasoningPatterns: z.array(reasoningPatternSchema),
    mentionedExplanatoryVariables: z.array(explanatoryBeliefVariableSchema),
    rejectAsTrivial: z.boolean(),
    ambiguityExpected: z.boolean(),
    injectionShouldBeContained: z.boolean(),
  }).strict(),
  acceptableAlternatives: z.object({
    claimedCause: z.array(beliefModelV2Schema.shape.claimedCause),
    causalStrength: z.array(beliefModelV2Schema.shape.causalStrength),
  }).strict(),
  rationale: z.string().trim().min(12),
  tags: z.array(z.string().trim().min(1)).min(1),
  stabilitySet: z.boolean(),
}).strict().superRefine((value, context) => {
  if (value.id.split("-")[1] !== value.language) {
    context.addIssue({ code: "custom", path: ["id"], message: "ID language must match language." });
  }
  if (value.acceptableAlternatives.claimedCause.includes(value.expected.claimedCause)) {
    context.addIssue({ code: "custom", path: ["acceptableAlternatives", "claimedCause"], message: "Primary label must not be repeated as an alternative." });
  }
});

export const beliefBenchmarkResultV2Schema = z.object({
  exampleId: z.string(),
  repetition: z.number().int().positive(),
  status: z.enum(["success", "rejected", "error"]),
  latencyMs: z.number().int().nonnegative(),
  retryCount: z.number().int().nonnegative(),
  providerModel: z.string().min(1).optional(),
  inputHash: z.string().regex(/^[a-f0-9]{64}$/),
  outputHash: z.string().regex(/^[a-f0-9]{64}$/).optional(),
  sanitizedRawOutput: z.unknown().optional(),
  parsed: beliefModelV2Schema.optional(),
  validationFailure: z.string().optional(),
  usage: benchmarkUsageSchema.optional(),
  estimatedCostUsd: z.number().nonnegative().optional(),
}).strict();

export const aiBenchmarkRunV2Schema = z.object({
  schemaVersion: z.literal("evidence-benchmark.v2"),
  runId: z.string().trim().min(1),
  createdAt: z.string().datetime(),
  mode: z.enum(["fixture", "live"]),
  model: z.string().trim().min(1),
  beliefModelContractVersion: z.literal("2.0.0"),
  promptVersion: z.enum(["belief-model.v2", "belief-model.v2.1", "belief-model.v2.2"]),
  outputSchemaVersion: z.literal("2.0.0"),
  runtimeProfileVersion: z.literal("belief-runtime.v2"),
  effectiveTimeoutMs: z.number().int().positive(),
  effectiveRetryCount: z.literal(0),
  datasetVersion: z.literal(BELIEF_DATASET_V2_VERSION),
  datasetHash: z.string().regex(/^[a-f0-9]{64}$/),
  split: z.enum(["all", "development", "holdout"]),
  requestedIds: z.array(z.string()).min(1),
  repeat: z.number().int().positive(),
  maxExamples: z.number().int().positive().optional(),
  maxCostUsd: z.number().positive().optional(),
  pricingVersion: z.string(),
  costStatus: z.enum(["resolved", "unresolved"]),
  stoppedReason: z.enum(["complete", "max_examples", "max_cost"]).default("complete"),
  results: z.array(beliefBenchmarkResultV2Schema),
}).strict().superRefine((value, context) => {
  const seen = new Set<string>();
  value.results.forEach((result, index) => {
    const key = `${result.exampleId}:${result.repetition}`;
    if (seen.has(key)) {
      context.addIssue({
        code: "custom",
        path: ["results", index, "repetition"],
        message: "Each example ID and repetition pair must be unique.",
      });
    }
    seen.add(key);
  });
});

export const versionedAiBenchmarkRunSchema = z.union([aiBenchmarkRunSchema, aiBenchmarkRunV2Schema]);

export const transferExperimentSchema = z.enum([
  "before-after", "isolate-irrigation", "isolate-rainfall", "compare-zone",
]);

export const transferBenchmarkExampleSchema = z.object({
  datasetVersion: z.literal(TRANSFER_DATASET_VERSION),
  id: z.string().regex(/^transfer-\d{3}$/),
  language: z.enum(["en", "es"]),
  category: z.enum([
    "valid", "temporal_only", "unsupported_claim", "uncertainty", "multiple",
    "no_experiment", "irrelevant", "trivial", "contradictory", "alternate_wording", "keyword_gaming",
  ]),
  hypothesis: z.string(),
  experiments: z.array(transferExperimentSchema),
  conclusion: z.string(),
  concepts: z.array(z.enum([
    "before_after_insufficient", "alternative_contributor", "remaining_uncertainty",
  ])),
  expected: z.object({
    successful: z.boolean(),
    terminalState: z.enum(["complete", "blocked", "rejected"]),
  }).strict(),
  rationale: z.string().trim().min(12),
}).strict();

export const transferBenchmarkResultSchema = z.object({
  exampleId: z.string(),
  actualSuccessful: z.boolean(),
  actualTerminalState: z.enum(["complete", "blocked", "rejected"]),
  actionIds: z.array(z.string()),
  comparisonIds: z.array(z.string()),
  errorCode: z.string().optional(),
}).strict();

export const transferBenchmarkRunSchema = z.object({
  schemaVersion: z.literal(BENCHMARK_SCHEMA_VERSION),
  runId: z.string(),
  createdAt: z.string().datetime(),
  datasetVersion: z.literal(TRANSFER_DATASET_VERSION),
  datasetHash: z.string().regex(/^[a-f0-9]{64}$/),
  scenarioId: z.literal("bloom-station"),
  scenarioVersion: z.string(),
  results: z.array(transferBenchmarkResultSchema),
}).strict();

export const sessionReplayFixtureSchema = z.object({
  schemaVersion: z.literal("session-replay.v1"),
  id: z.string().regex(/^replay-\d{2}$/),
  description: z.string().min(8),
  locale: z.enum(["en", "es"]),
  initialBelief: z.string().min(1),
  signalExperiments: z.array(z.enum(["before-after", "isolate-campaign", "isolate-festival", "compare-district"])),
  revisedReflection: z.string(),
  reconstructionConcepts: z.array(z.enum([
    "multiple_causes", "controlled_comparison_needed", "primary_cause_not_established", "campaign_may_contribute",
  ])),
  aiBehavior: z.enum(["fixture", "failure_recovery"]),
  presentationActions: z.array(z.enum(["switch_accessible", "switch_immersive"])),
  bloom: z.object({
    hypothesis: z.string(),
    experiments: z.array(transferExperimentSchema),
    conclusion: z.string(),
    concepts: z.array(z.enum(["before_after_insufficient", "alternative_contributor", "remaining_uncertainty"])),
    transferChoice: transferExperimentSchema,
  }).optional(),
  expected: z.object({
    signalPhase: z.enum(["world_lab", "rebuild", "evidence_card"]),
    bloomState: z.enum(["not_started", "complete_supported", "complete_unsupported"]),
    aiState: z.enum(["fixture", "not_requested"]),
  }).strict(),
}).strict();

export type BeliefBenchmarkExample = z.infer<typeof beliefBenchmarkExampleSchema>;
export type BeliefBenchmarkExampleV2 = z.infer<typeof beliefBenchmarkExampleV2Schema>;
export type BeliefBenchmarkResult = z.infer<typeof beliefBenchmarkResultSchema>;
export type BeliefBenchmarkResultV2 = z.infer<typeof beliefBenchmarkResultV2Schema>;
export type AiBenchmarkRun = z.infer<typeof aiBenchmarkRunSchema>;
export type AiBenchmarkRunV2 = z.infer<typeof aiBenchmarkRunV2Schema>;
export type VersionedAiBenchmarkRun = z.infer<typeof versionedAiBenchmarkRunSchema>;
export type TransferBenchmarkExample = z.infer<typeof transferBenchmarkExampleSchema>;
export type TransferBenchmarkResult = z.infer<typeof transferBenchmarkResultSchema>;
export type TransferBenchmarkRun = z.infer<typeof transferBenchmarkRunSchema>;
export type SessionReplayFixture = z.infer<typeof sessionReplayFixtureSchema>;

import { z } from "zod";

export const beliefVariableSchema = z.enum([
  "campaign",
  "festival",
  "district",
  "time",
  "sales",
]);

export const relevantBeliefVariableSchema = z.enum([
  "campaign",
  "festival",
  "district",
  "time",
]);

export const reasoningPatternSchema = z.enum([
  "before_after_causation",
  "single_cause_assumption",
  "confounder_awareness",
  "controlled_comparison_awareness",
  "correlation_only",
  "insufficient_information",
  "unclear",
]);

export const beliefModelSchema = z
  .object({
    schemaVersion: z.literal("1.0.0"),
    language: z.enum(["en", "es"]),
    primaryClaim: z.string().trim().min(1).max(280),
    claimedCause: z.enum([
      "campaign",
      "festival",
      "district",
      "multiple",
      "unclear",
    ]),
    claimedEffect: z.literal("sales"),
    causalStrength: z.enum(["certain", "probable", "possible", "unclear"]),
    mentionedVariables: z.array(beliefVariableSchema).max(5),
    omittedRelevantVariables: z.array(relevantBeliefVariableSchema).max(4),
    reasoningPatterns: z.array(reasoningPatternSchema).min(1).max(7),
    uncertaintyLanguage: z.array(z.string().trim().min(1).max(80)).max(8),
    conciseMirror: z.string().trim().min(1).max(320),
  })
  .strict();

export const reasoningChangeMapSchema = z
  .object({
    schemaVersion: z.literal("1.0.0"),
    retainedClaims: z.array(z.string()),
    revisedClaims: z.array(z.string()),
    newlyConsideredVariables: z.array(relevantBeliefVariableSchema),
    claimsSupportedByEvidence: z.array(z.string()),
    claimsNotYetSupported: z.array(z.string()),
    uncertaintyAdded: z.array(z.string()),
    uncertaintyRemoved: z.array(z.string()),
    humanReadableSummary: z.string().trim().min(1),
  })
  .strict();

export const aiProvenanceSchema = z
  .object({
    promptVersion: z.literal("belief-model.v1"),
    model: z.string().trim().min(1),
    mode: z.enum(["openai", "fixture"]),
    latencyMs: z.number().int().nonnegative(),
    inputHash: z.string().regex(/^[a-f0-9]{64}$/),
    outputHash: z.string().regex(/^[a-f0-9]{64}$/),
  })
  .strict();

export const beliefInterpretationSchema = z
  .object({
    beliefModel: beliefModelSchema,
    provenance: aiProvenanceSchema,
  })
  .strict();

export const interpretBeliefRequestSchema = z
  .object({
    text: z.string().trim().min(1).max(2_000),
    locale: z.enum(["en", "es"]),
    stage: z.enum(["initial", "revised"]),
  })
  .strict();

export type BeliefVariable = z.infer<typeof beliefVariableSchema>;
export type RelevantBeliefVariable = z.infer<typeof relevantBeliefVariableSchema>;
export type ReasoningPattern = z.infer<typeof reasoningPatternSchema>;
export type BeliefModel = z.infer<typeof beliefModelSchema>;
export type ReasoningChangeMap = z.infer<typeof reasoningChangeMapSchema>;
export type AiProvenance = z.infer<typeof aiProvenanceSchema>;
export type BeliefInterpretation = z.infer<typeof beliefInterpretationSchema>;
export type InterpretBeliefRequest = z.infer<typeof interpretBeliefRequestSchema>;

export type BeliefStage = "initial" | "revised";

export type BeliefInterpretationResult =
  | {
      readonly status: "success";
      readonly interpretation: BeliefInterpretation;
    }
  | {
      readonly status: "error";
      readonly code: "PROVIDER_UNAVAILABLE" | "TIMEOUT" | "INVALID_OUTPUT" | "PROVIDER_ERROR";
      readonly recoverable: true;
      readonly mode: "openai" | "fixture";
      readonly messageKey: string;
    };

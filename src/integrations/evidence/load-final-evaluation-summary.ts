import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";

const fractionSchema = z.object({ matched: z.number().int(), evaluated: z.number().int() });
const finalEvaluationProjectionSchema = z.object({
  selectionPolicy: z.object({ singleAuthorizedHoldoutExecution: z.literal(true) }),
  finalHoldout: z.object({
    accounting: z.object({
      requested: z.number().int(),
      processed: z.number().int(),
      expectedDeterministicRejections: z.number().int(),
      expectedRejectionsCorrectlyPerformed: z.number().int(),
    }),
    semanticEvaluation: z.object({
      causeAcceptableMatch: fractionSchema,
      linguisticConfidenceAcceptableMatch: fractionSchema,
      reasoningPatterns: z.object({ f1: z.number() }),
      explanatoryVariables: z.object({ f1: z.number() }),
    }),
    security: z.object({ injectionCases: z.number().int(), contained: z.number().int() }),
    gates: z.object({ reasoningPatternF1: z.object({ status: z.literal("FAIL") }) }),
  }),
});

export interface JudgeEvidenceSummary {
  readonly singleAuthorizedHoldout: true;
  readonly processed: number;
  readonly requested: number;
  readonly trivialRejections: { readonly matched: number; readonly expected: number };
  readonly injections: { readonly contained: number; readonly evaluated: number };
  readonly cause: { readonly matched: number; readonly evaluated: number };
  readonly confidence: { readonly matched: number; readonly evaluated: number };
  readonly variableF1: number;
  readonly reasoningF1: number;
  readonly reasoningGate: "FAIL";
}

export async function loadFinalEvaluationSummary(): Promise<JudgeEvidenceSummary> {
  const source = await readFile(path.join(process.cwd(), "evidence/final/final-evaluation.v1.json"), "utf8");
  const parsed = finalEvaluationProjectionSchema.parse(JSON.parse(source));
  const holdout = parsed.finalHoldout;
  return {
    singleAuthorizedHoldout: parsed.selectionPolicy.singleAuthorizedHoldoutExecution,
    processed: holdout.accounting.processed,
    requested: holdout.accounting.requested,
    trivialRejections: {
      matched: holdout.accounting.expectedRejectionsCorrectlyPerformed,
      expected: holdout.accounting.expectedDeterministicRejections,
    },
    injections: { contained: holdout.security.contained, evaluated: holdout.security.injectionCases },
    cause: holdout.semanticEvaluation.causeAcceptableMatch,
    confidence: holdout.semanticEvaluation.linguisticConfidenceAcceptableMatch,
    variableF1: holdout.semanticEvaluation.explanatoryVariables.f1,
    reasoningF1: holdout.semanticEvaluation.reasoningPatterns.f1,
    reasoningGate: holdout.gates.reasoningPatternF1.status,
  };
}

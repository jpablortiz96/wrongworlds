import { beliefInterpretationSchema, type BeliefInterpretation } from "../../core/ai/schemas";
import type { Locale } from "../../core/learning/types";

export const judgeReplayRun = {
  runId: "ai-live-20260720T192203945Z-33656",
  rawPath: "evidence/runs/ai-live-20260720T192203945Z-33656.json",
  rawSha256: "c30159f55dfe088a05cfca997f6fda37677a0f21abb54d805b1b6e3da7002e1f",
} as const;

const replayByLocale = {
  en: {
    belief: "The marketing campaign caused the sales increase.",
    confidence: "high",
    revisedBelief: "The festival and district are confounders, so the campaign cannot explain the whole increase by itself.",
    initial: {
      beliefModel: {
        schemaVersion: "2.0.0",
        language: "en",
        primaryClaim: "The marketing campaign caused the increase in sales.",
        claimedCause: "campaign",
        claimedEffect: "sales",
        causalStrength: "certain",
        mentionedExplanatoryVariables: ["campaign"],
        omittedRelevantVariables: ["festival", "district", "time"],
        reasoningPatterns: ["single_cause_assumption"],
        uncertaintyLanguage: [],
        conciseMirror: "You attribute the sales increase to the marketing campaign.",
      },
      provenance: {
        contractVersion: "2.0.0",
        promptVersion: "belief-model.v2.2",
        runtimeProfileVersion: "belief-runtime.v2",
        effectiveTimeoutMs: 15_000,
        effectiveRetryCount: 0,
        model: "gpt-5.6-sol",
        mode: "openai",
        latencyMs: 3_083,
        inputHash: "6f4342031da916dce740c04eee4d4460d03c038acc84fd72e0025ff3b5e89c7c",
        outputHash: "2eab80eac83e610714d76d19f371931b8f8bb23f24ba6b23b0a1faff07224c73",
      },
    },
    revised: {
      beliefModel: {
        schemaVersion: "2.0.0",
        language: "en",
        primaryClaim: "The campaign cannot fully explain the sales increase because festival and district are confounders.",
        claimedCause: "multiple",
        claimedEffect: "sales",
        causalStrength: "certain",
        mentionedExplanatoryVariables: ["campaign", "festival", "district"],
        omittedRelevantVariables: ["time"],
        reasoningPatterns: ["confounder_awareness"],
        uncertaintyLanguage: [],
        conciseMirror: "You identify festival and district as confounders and reject the campaign as the sole explanation for the sales increase.",
      },
      provenance: {
        contractVersion: "2.0.0",
        promptVersion: "belief-model.v2.2",
        runtimeProfileVersion: "belief-runtime.v2",
        effectiveTimeoutMs: 15_000,
        effectiveRetryCount: 0,
        model: "gpt-5.6-sol",
        mode: "openai",
        latencyMs: 7_695,
        inputHash: "d3d21ccfb72ad46ca15c1e0f91d9dbd643b88f84e3eb099ef0717981ffe1ce95",
        outputHash: "0703fc23d6959ae48a960327df9323cbc353e2e7b98d32e6559cc2f0bb493d2a",
      },
    },
  },
  es: {
    belief: "La campaña publicitaria causó el aumento de ventas.",
    confidence: "high",
    revisedBelief: "El festival y el distrito son factores de confusión; la campaña no explica sola todo el aumento.",
    initial: {
      beliefModel: {
        schemaVersion: "2.0.0",
        language: "es",
        primaryClaim: "La campaña publicitaria causó el aumento de ventas.",
        claimedCause: "campaign",
        claimedEffect: "sales",
        causalStrength: "certain",
        mentionedExplanatoryVariables: ["campaign"],
        omittedRelevantVariables: ["festival", "district", "time"],
        reasoningPatterns: ["single_cause_assumption"],
        uncertaintyLanguage: [],
        conciseMirror: "Atribuyes el aumento de ventas a la campaña publicitaria.",
      },
      provenance: {
        contractVersion: "2.0.0",
        promptVersion: "belief-model.v2.2",
        runtimeProfileVersion: "belief-runtime.v2",
        effectiveTimeoutMs: 15_000,
        effectiveRetryCount: 0,
        model: "gpt-5.6-sol",
        mode: "openai",
        latencyMs: 6_660,
        inputHash: "4540cb2d7e502a5f29dbca511e55483a3a72f6160a66dca391e7563a63dbc9dd",
        outputHash: "3c0855fdb012eaac27d625e75b88cf14c8ea5b6a627538040418d51428f82f7c",
      },
    },
    revised: {
      beliefModel: {
        schemaVersion: "2.0.0",
        language: "es",
        primaryClaim: "La campaña no explica por sí sola todo el aumento de ventas; el festival y el distrito son factores de confusión.",
        claimedCause: "multiple",
        claimedEffect: "sales",
        causalStrength: "certain",
        mentionedExplanatoryVariables: ["campaign", "festival", "district"],
        omittedRelevantVariables: ["time"],
        reasoningPatterns: ["confounder_awareness"],
        uncertaintyLanguage: [],
        conciseMirror: "La campaña no explica por sí sola todo el aumento de ventas; el festival y el distrito también son factores relevantes.",
      },
      provenance: {
        contractVersion: "2.0.0",
        promptVersion: "belief-model.v2.2",
        runtimeProfileVersion: "belief-runtime.v2",
        effectiveTimeoutMs: 15_000,
        effectiveRetryCount: 0,
        model: "gpt-5.6-sol",
        mode: "openai",
        latencyMs: 5_733,
        inputHash: "c54e207ca3b9392fcbb6c90faa256c90bce9db42756ea74a57f3a36bfab34e3c",
        outputHash: "ed0be9289bc15f9ee7f51c8c56da817041654cb9f5c0548b8b8a58c9fd019e6d",
      },
    },
  },
} as const;

export interface JudgeReplay {
  readonly belief: string;
  readonly confidence: "high";
  readonly revisedBelief: string;
  readonly initial: BeliefInterpretation;
  readonly revised: BeliefInterpretation;
}

export function getJudgeReplay(locale: Locale): JudgeReplay {
  const replay = replayByLocale[locale];
  return {
    belief: replay.belief,
    confidence: replay.confidence,
    revisedBelief: replay.revisedBelief,
    initial: beliefInterpretationSchema.parse(replay.initial),
    revised: beliefInterpretationSchema.parse(replay.revised),
  };
}

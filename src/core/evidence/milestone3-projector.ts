import type { BeliefInterpretation, ReasoningChangeMap } from "../ai/schemas";
import type { LearningSession } from "../learning/types";
import type { BloomTransferSession } from "../transfer/bloom-transfer";
import { simulationEngineVersion } from "../simulation/version";
import { learningPolicyVersion } from "../learning/version";

export interface Milestone3EvidenceCard {
  readonly schemaVersion: "3.0.0";
  readonly versions: {
    readonly signalScenario: string;
    readonly bloomScenario: string;
    readonly simulationEngine: typeof simulationEngineVersion;
    readonly learningPolicy: typeof learningPolicyVersion;
  };
  readonly initialBelief: { readonly original: string; readonly interpretation?: BeliefInterpretation };
  readonly revisedBelief?: { readonly original: string; readonly interpretation?: BeliefInterpretation };
  readonly reasoningChange?: ReasoningChangeMap;
  readonly bloomTransfer: {
    readonly state: "not_started" | "in_progress" | "complete_supported" | "complete_unsupported";
    readonly actions: BloomTransferSession["actions"];
    readonly conclusion?: string;
  };
  readonly aiState: "not_requested" | "fixture" | "openai" | "error";
  readonly claimStates: readonly {
    readonly claim: string;
    readonly state: "observed" | "supported_by_selected_evidence" | "not_yet_tested" | "contradicted_by_selected_evidence" | "unresolved";
  }[];
  readonly limitations: readonly string[];
}

export function createMilestone3EvidenceCard(input: {
  session: LearningSession;
  initial?: BeliefInterpretation;
  revised?: BeliefInterpretation;
  changeMap?: ReasoningChangeMap;
  bloom: BloomTransferSession;
  aiError?: boolean;
}): Milestone3EvidenceCard | undefined {
  if (!input.session.initialBelief) return undefined;
  const bloomState = input.bloom.phase === "hypothesis" ? "not_started"
    : input.bloom.phase !== "complete" ? "in_progress"
      : input.bloom.successful ? "complete_supported" : "complete_unsupported";
  const mode = input.aiError ? "error" : input.revised?.provenance.mode ?? input.initial?.provenance.mode ?? "not_requested";
  const claimStates: Milestone3EvidenceCard["claimStates"][number][] = input.session.experiments.map((record) => ({
    claim: `comparison:${record.comparison.sourceId}:${record.comparison.outcomeDelta}`,
    state: "observed",
  }));
  for (const claim of input.changeMap?.claimsSupportedByEvidence ?? []) {
    claimStates.push({ claim, state: "supported_by_selected_evidence" });
  }
  for (const claim of input.changeMap?.claimsNotYetSupported ?? []) {
    claimStates.push({ claim, state: "not_yet_tested" });
  }
  if (input.revised?.beliefModel.claimedCause === "unclear") {
    claimStates.push({ claim: "revised_causal_claim", state: "unresolved" });
  }
  const revised = input.revised?.beliefModel;
  const isolatedAlternatives = input.session.experiments.flatMap((record) =>
    record.comparison.changedFactors.length === 1 && record.comparison.classification !== "temporal"
      ? record.comparison.changedFactors : [],
  );
  if (revised?.reasoningPatterns.includes("single_cause_assumption") &&
      isolatedAlternatives.some((factor) => factor !== revised.claimedCause)) {
    claimStates.push({ claim: `${revised.claimedCause}:only_contributor`, state: "contradicted_by_selected_evidence" });
  }
  return {
    schemaVersion: "3.0.0",
    versions: {
      signalScenario: input.session.scenarioVersion,
      bloomScenario: input.bloom.scenarioVersion,
      simulationEngine: simulationEngineVersion,
      learningPolicy: learningPolicyVersion,
    },
    initialBelief: {
      original: input.session.initialBelief.text,
      ...(input.initial ? { interpretation: input.initial } : {}),
    },
    ...(input.session.finalReflection ? {
      revisedBelief: {
        original: input.session.finalReflection.text,
        ...(input.revised ? { interpretation: input.revised } : {}),
      },
    } : {}),
    ...(input.changeMap ? { reasoningChange: input.changeMap } : {}),
    bloomTransfer: {
      state: bloomState,
      actions: input.bloom.actions,
      ...(input.bloom.conclusion ? { conclusion: input.bloom.conclusion } : {}),
    },
    aiState: mode,
    claimStates,
    limitations: [
      "AI mirrors language; it does not establish causal truth or grade the learner.",
      "Recorded actions do not establish durable learning or transfer beyond this synthetic exhibit.",
    ],
  };
}

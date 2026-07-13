import { runBloomExperiment, type BloomExperimentId } from "../../scenarios/bloom-station/experiments";
import { bloomStationManifest } from "../../scenarios/bloom-station/manifest";
import { evaluateMeaningfulExplanation } from "../ai/meaningful-text";
import { deterministicHash } from "../simulation/canonical";
import type { ScenarioComparison } from "../simulation/types";

export type BloomTransferPhase = "hypothesis" | "investigate" | "conclude" | "complete";
export type BloomConclusionConcept =
  | "before_after_insufficient"
  | "alternative_contributor"
  | "remaining_uncertainty";

export interface BloomTransferAction {
  readonly actionId: string;
  readonly sequence: number;
  readonly logicalTimestamp: `bloom-step-${number}`;
  readonly type: "hypothesis_committed" | "comparison_recorded" | "conclusion_submitted";
  readonly payload: Readonly<Record<string, unknown>>;
}

export interface BloomTransferSession {
  readonly scenarioId: typeof bloomStationManifest.id;
  readonly scenarioVersion: typeof bloomStationManifest.version;
  readonly seed: typeof bloomStationManifest.seed;
  readonly phase: BloomTransferPhase;
  readonly logicalClock: number;
  readonly actions: readonly BloomTransferAction[];
  readonly hypothesis?: string;
  readonly comparisons: readonly ScenarioComparison[];
  readonly conclusion?: string;
  readonly concepts: readonly BloomConclusionConcept[];
  readonly successful: boolean;
}

export type BloomTransferCommand =
  | { readonly type: "COMMIT_HYPOTHESIS"; readonly hypothesis: string }
  | { readonly type: "RUN_COMPARISON"; readonly experimentId: BloomExperimentId }
  | { readonly type: "BEGIN_CONCLUSION" }
  | {
      readonly type: "SUBMIT_CONCLUSION";
      readonly conclusion: string;
      readonly concepts: readonly BloomConclusionConcept[];
    };

export class BloomTransferError extends Error {
  constructor(
    public readonly code: "INVALID_TRANSITION" | "INVALID_INPUT" | "EVIDENCE_INSUFFICIENT",
    message: string,
  ) {
    super(message);
    this.name = "BloomTransferError";
  }
}

function appendAction(
  session: BloomTransferSession,
  type: BloomTransferAction["type"],
  payload: BloomTransferAction["payload"],
): BloomTransferAction {
  const sequence = session.logicalClock + 1;
  return {
    actionId: `bloom-act-${deterministicHash({ sequence, type, payload })}`,
    sequence,
    logicalTimestamp: `bloom-step-${sequence}`,
    type,
    payload,
  };
}

export function createBloomTransferSession(): BloomTransferSession {
  return {
    scenarioId: bloomStationManifest.id,
    scenarioVersion: bloomStationManifest.version,
    seed: bloomStationManifest.seed,
    phase: "hypothesis",
    logicalClock: 0,
    actions: [],
    comparisons: [],
    concepts: [],
    successful: false,
  };
}

export function hasBloomControlledEvidence(session: BloomTransferSession): boolean {
  return session.comparisons.some((comparison) =>
    comparison.sourceId === "isolate-irrigation" &&
    comparison.classification === "controlled" &&
    comparison.changedFactors.length === 1 &&
    comparison.changedFactors[0] === "irrigation",
  );
}

export function transitionBloomTransfer(
  session: BloomTransferSession,
  command: BloomTransferCommand,
): BloomTransferSession {
  if (command.type === "COMMIT_HYPOTHESIS") {
    if (session.phase !== "hypothesis") throw new BloomTransferError("INVALID_TRANSITION", "Hypothesis is already committed.");
    if (!evaluateMeaningfulExplanation(command.hypothesis).accepted) {
      throw new BloomTransferError("INVALID_INPUT", "A meaningful Bloom Station hypothesis is required.");
    }
    const hypothesis = command.hypothesis.trim();
    const action = appendAction(session, "hypothesis_committed", { hypothesis });
    return { ...session, phase: "investigate", hypothesis, logicalClock: action.sequence, actions: [...session.actions, action] };
  }

  if (command.type === "RUN_COMPARISON") {
    if (session.phase !== "investigate") throw new BloomTransferError("INVALID_TRANSITION", "Comparisons require the investigation phase.");
    const comparison = runBloomExperiment(command.experimentId);
    const action = appendAction(session, "comparison_recorded", {
      experimentId: command.experimentId,
      comparisonId: comparison.comparisonId,
      classification: comparison.classification,
      changedFactors: comparison.changedFactors,
      heldConstantFactors: comparison.heldConstantFactors,
      outcomeDelta: comparison.outcomeDelta,
    });
    return { ...session, logicalClock: action.sequence, actions: [...session.actions, action], comparisons: [...session.comparisons, comparison] };
  }

  if (command.type === "BEGIN_CONCLUSION") {
    if (session.phase !== "investigate") throw new BloomTransferError("INVALID_TRANSITION", "Conclusion cannot begin now.");
    if (!hasBloomControlledEvidence(session)) {
      throw new BloomTransferError("EVIDENCE_INSUFFICIENT", "An irrigation-controlled comparison is required.");
    }
    return { ...session, phase: "conclude" };
  }

  if (session.phase !== "conclude") throw new BloomTransferError("INVALID_TRANSITION", "Conclusion cannot be submitted now.");
  const concepts = [...new Set(command.concepts)];
  if (!evaluateMeaningfulExplanation(command.conclusion).accepted || concepts.length === 0) {
    throw new BloomTransferError("INVALID_INPUT", "A meaningful conclusion and structured evidence selection are required.");
  }
  const successful = hasBloomControlledEvidence(session) &&
    concepts.includes("before_after_insufficient") &&
    (concepts.includes("alternative_contributor") || concepts.includes("remaining_uncertainty"));
  const conclusion = command.conclusion.trim();
  const action = appendAction(session, "conclusion_submitted", { conclusion, concepts, successful });
  return {
    ...session, phase: "complete", conclusion, concepts, successful,
    logicalClock: action.sequence, actions: [...session.actions, action],
  };
}

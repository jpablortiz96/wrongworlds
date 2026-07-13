import { deterministicHash } from "../simulation/canonical";
import type { LearningSession } from "../learning/types";
import type { BehaviorId, EvidenceCard, EvidenceFact, EvidenceManifest } from "./types";

const allBehaviors: readonly BehaviorId[] = [
  "temporal_comparison",
  "controlled_comparison",
  "population_comparison",
  "confounder_isolation",
  "multiple_causes_recognized",
  "controlled_evidence_requested",
  "transfer_supported",
];

function getBehaviors(session: LearningSession): {
  demonstrated: BehaviorId[];
  unresolved: BehaviorId[];
} {
  const demonstrated = new Set<BehaviorId>();
  for (const experiment of session.experiments) {
    const classification = experiment.comparison.classification;
    if (classification === "temporal") demonstrated.add("temporal_comparison");
    if (classification === "controlled") demonstrated.add("controlled_comparison");
    if (classification === "population") demonstrated.add("population_comparison");
    if (classification === "confounder_isolation") demonstrated.add("confounder_isolation");
  }
  if (session.finalReflection?.concepts.includes("multiple_causes")) {
    demonstrated.add("multiple_causes_recognized");
  }
  if (session.finalReflection?.concepts.includes("controlled_comparison_needed")) {
    demonstrated.add("controlled_evidence_requested");
  }
  if (session.transferResponse?.supported) demonstrated.add("transfer_supported");

  return {
    demonstrated: allBehaviors.filter((behavior) => demonstrated.has(behavior)),
    unresolved: allBehaviors.filter((behavior) => !demonstrated.has(behavior)),
  };
}

function getFacts(session: LearningSession): EvidenceFact[] {
  return session.experiments.map((experiment) => {
    const comparison = experiment.comparison;
    const identity = {
      comparisonId: comparison.comparisonId,
      actionId: experiment.actionId,
    };
    return {
      factId: `fact-${deterministicHash(identity)}`,
      messageKey: `fact.${comparison.classification}`,
      value: comparison.outcomeDelta,
      sourceActionIds: [experiment.actionId],
      sourceObservationIds: [comparison.left.observationId, comparison.right.observationId],
    };
  });
}

function requireCompleteSession(session: LearningSession): asserts session is LearningSession & {
  initialBelief: NonNullable<LearningSession["initialBelief"]>;
  finalReflection: NonNullable<LearningSession["finalReflection"]>;
  transferResponse: NonNullable<LearningSession["transferResponse"]>;
} {
  if (!session.initialBelief || !session.finalReflection || !session.transferResponse) {
    throw new Error("Evidence can only be projected after belief, rebuild, and transfer responses exist.");
  }
}

export function createEvidenceCard(session: LearningSession): EvidenceCard {
  requireCompleteSession(session);
  const behaviors = getBehaviors(session);
  return {
    schemaVersion: "1.0.0",
    sessionId: session.sessionId,
    scenarioId: session.scenarioId,
    scenarioVersion: session.scenarioVersion,
    initialBelief: session.initialBelief.text,
    initialConfidence: session.initialBelief.confidence,
    experimentCount: session.experiments.length,
    controlledComparisons: session.experiments
      .filter((experiment) => experiment.comparison.classification === "controlled")
      .map((experiment) => experiment.comparison.sourceId),
    confoundersIdentified: session.experiments
      .filter((experiment) => experiment.comparison.classification === "confounder_isolation")
      .flatMap((experiment) => experiment.comparison.changedFactors),
    finalReflection: session.finalReflection.text,
    reconstructionConcepts: session.finalReflection.concepts,
    transferResponse: session.transferResponse,
    facts: getFacts(session),
    demonstratedBehaviors: behaviors.demonstrated,
    unresolvedBehaviors: behaviors.unresolved,
    limitations: [
      "limitation.actions_not_mastery",
      "limitation.synthetic_world",
      "limitation.free_text_not_graded",
    ],
  };
}

export function createEvidenceManifest(session: LearningSession): EvidenceManifest {
  requireCompleteSession(session);
  const behaviors = getBehaviors(session);
  const observations = session.experiments.flatMap((experiment) => [
    experiment.comparison.left,
    experiment.comparison.right,
  ]);
  return {
    schemaVersion: "1.0.0",
    sessionId: session.sessionId,
    scenarioId: session.scenarioId,
    scenarioVersion: session.scenarioVersion,
    seed: session.seed,
    initialBelief: session.initialBelief.text,
    initialConfidence: session.initialBelief.confidence,
    orderedActions: session.actions,
    observations,
    evidenceUnlocked: session.fractureUnlocked,
    finalReflection: session.finalReflection.text,
    transferResponse: session.transferResponse,
    demonstratedBehaviors: behaviors.demonstrated,
    unresolvedBehaviors: behaviors.unresolved,
    logicalClock: session.logicalClock,
  };
}

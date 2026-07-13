import { bloomStationTransferFixture } from "../../scenarios/bloom-station/transfer-fixture";
import { evaluateMeaningfulExplanation } from "../ai/meaningful-text";
import { deterministicHash } from "../simulation/canonical";
import { hasRelevantFractureEvidence, isSupportedReconstruction } from "./evidence-rules";
import { LearningError } from "./errors";
import type {
  CreateSessionInput,
  LearningAction,
  LearningCommand,
  LearningPhase,
  LearningSession,
  ReconstructionConcept,
} from "./types";

function requirePhase(
  session: LearningSession,
  expected: LearningPhase,
  command: LearningCommand["type"],
): void {
  if (session.phase !== expected) {
    throw new LearningError(
      "INVALID_TRANSITION",
      `Command ${command} is not allowed during ${session.phase}.`,
      { expected, actual: session.phase, command },
    );
  }
}

function appendAction(
  session: LearningSession,
  type: LearningAction["type"],
  payload: LearningAction["payload"],
): { action: LearningAction; clock: number } {
  const clock = session.logicalClock + 1;
  const identity = { sessionId: session.sessionId, sequence: clock, type, payload };
  return {
    action: {
      actionId: `act-${deterministicHash(identity)}`,
      sequence: clock,
      logicalTimestamp: `step-${clock}`,
      type,
      payload,
    },
    clock,
  };
}

function uniqueConcepts(concepts: readonly ReconstructionConcept[]): ReconstructionConcept[] {
  return [...new Set(concepts)];
}

export function createLearningSession(input: CreateSessionInput): LearningSession {
  if (input.sessionId.trim().length === 0) {
    throw new LearningError("INVALID_INPUT", "sessionId is required.");
  }
  return {
    sessionId: input.sessionId,
    scenarioId: input.manifest.id,
    scenarioVersion: input.manifest.version,
    seed: input.manifest.seed,
    locale: input.locale,
    phase: "intro",
    logicalClock: 0,
    actions: [],
    experiments: [],
    fractureUnlocked: false,
  };
}

export function transitionLearningSession(
  session: LearningSession,
  command: LearningCommand,
): LearningSession {
  if (command.type === "SET_LOCALE") {
    return { ...session, locale: command.locale };
  }

  if (command.type === "BEGIN_INVESTIGATION") {
    requirePhase(session, "intro", command.type);
    const { action, clock } = appendAction(session, "investigation_started", {});
    return {
      ...session,
      phase: "commit_belief",
      logicalClock: clock,
      actions: [...session.actions, action],
    };
  }

  if (command.type === "COMMIT_BELIEF") {
    requirePhase(session, "commit_belief", command.type);
    const belief = command.belief.trim();
    if (belief.length === 0) {
      throw new LearningError("INVALID_INPUT", "An initial belief is required.");
    }
    const { action, clock } = appendAction(session, "belief_committed", {
      confidence: command.confidence,
      belief,
    });
    return {
      ...session,
      phase: "world_lab",
      logicalClock: clock,
      actions: [...session.actions, action],
      initialBelief: { text: belief, confidence: command.confidence },
    };
  }

  if (command.type === "RECORD_EXPERIMENT") {
    requirePhase(session, "world_lab", command.type);
    const comparison = command.comparison;
    if (
      comparison.left.scenarioId !== session.scenarioId ||
      comparison.left.scenarioVersion !== session.scenarioVersion ||
      comparison.left.seed !== session.seed
    ) {
      throw new LearningError("INVALID_INPUT", "Comparison provenance does not match the session.");
    }
    const { action, clock } = appendAction(session, "experiment_recorded", {
      comparisonId: comparison.comparisonId,
      sourceId: comparison.sourceId,
      classification: comparison.classification,
      changedFactors: comparison.changedFactors,
      heldConstantFactors: comparison.heldConstantFactors,
      outcomeDelta: comparison.outcomeDelta,
    });
    const experiments = [...session.experiments, { actionId: action.actionId, comparison }];
    return {
      ...session,
      logicalClock: clock,
      actions: [...session.actions, action],
      experiments,
      fractureUnlocked: hasRelevantFractureEvidence(
        experiments.map((experiment) => experiment.comparison),
      ),
    };
  }

  if (command.type === "OPEN_FRACTURE") {
    requirePhase(session, "world_lab", command.type);
    if (!session.fractureUnlocked) {
      throw new LearningError(
        "EVIDENCE_INSUFFICIENT",
        "Relevant controlled evidence is required before fracture.",
      );
    }
    const { action, clock } = appendAction(session, "fracture_opened", {
      experimentActionIds: session.experiments.map((experiment) => experiment.actionId),
    });
    return {
      ...session,
      phase: "fracture",
      logicalClock: clock,
      actions: [...session.actions, action],
    };
  }

  if (command.type === "ACKNOWLEDGE_FRACTURE") {
    requirePhase(session, "fracture", command.type);
    const { action, clock } = appendAction(session, "fracture_reviewed", {});
    return {
      ...session,
      phase: "rebuild",
      logicalClock: clock,
      actions: [...session.actions, action],
    };
  }

  if (command.type === "SUBMIT_REBUILD") {
    requirePhase(session, "rebuild", command.type);
    const reflection = command.reflection.trim();
    const concepts = uniqueConcepts(command.concepts);
    if (!evaluateMeaningfulExplanation(reflection).accepted || concepts.length === 0) {
      throw new LearningError(
        "INVALID_INPUT",
        "A reflection and at least one structured concept are required.",
      );
    }
    const supported = isSupportedReconstruction(concepts);
    const { action, clock } = appendAction(session, "rebuild_submitted", {
      concepts,
      supported,
      reflection,
    });
    return {
      ...session,
      phase: "transfer",
      logicalClock: clock,
      actions: [...session.actions, action],
      finalReflection: { text: reflection, concepts, supported },
    };
  }

  requirePhase(session, "transfer", command.type);
  const explanation = command.explanation.trim();
  if (explanation.length === 0) {
    throw new LearningError("INVALID_INPUT", "A transfer explanation is required.");
  }
  const supported = command.evidenceChoice === bloomStationTransferFixture.supportedChoice;
  const { action, clock } = appendAction(session, "transfer_submitted", {
    fixtureId: bloomStationTransferFixture.id,
    evidenceChoice: command.evidenceChoice,
    supported,
    explanation,
  });
  return {
    ...session,
    phase: "evidence_card",
    logicalClock: clock,
    actions: [...session.actions, action],
    transferResponse: {
      fixtureId: bloomStationTransferFixture.id,
      evidenceChoice: command.evidenceChoice,
      explanation,
      supported,
    },
  };
}

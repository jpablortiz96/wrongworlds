import { deterministicHash } from "./canonical";
import { SimulationError } from "./errors";
import { parseScenarioManifest, validateScenarioState } from "./manifest-validator";
import type {
  ComparisonClassification,
  InterventionRequest,
  InterventionResult,
  ScenarioComparison,
  ScenarioManifest,
  ScenarioObservation,
  ScenarioState,
} from "./types";

function validated(manifest: ScenarioManifest): ScenarioManifest {
  return parseScenarioManifest(manifest);
}

function sortedState(state: ScenarioState): ScenarioState {
  return Object.fromEntries(Object.entries(state).sort(([a], [b]) => a.localeCompare(b)));
}

export function getDefaultState(manifestInput: ScenarioManifest): ScenarioState {
  const manifest = validated(manifestInput);
  return Object.fromEntries(
    manifest.factors.map((factor) => [factor.id, factor.defaultLevelId]),
  );
}

export function getFrameState(manifestInput: ScenarioManifest, frameId: string): ScenarioState {
  const manifest = validated(manifestInput);
  const frame = manifest.frames.find((candidate) => candidate.id === frameId);
  if (!frame) {
    throw new SimulationError("FRAME_NOT_FOUND", `Unknown frame "${frameId}".`, { frameId });
  }
  return sortedState(frame.state);
}

export function observe(
  manifestInput: ScenarioManifest,
  stateInput: ScenarioState,
): ScenarioObservation {
  const manifest = validated(manifestInput);
  validateScenarioState(manifest, stateInput);
  const state = sortedState(stateInput);
  const contributions = manifest.factors.map((factor) => {
    const levelId = state[factor.id];
    const level = factor.levels.find((candidate) => candidate.id === levelId);
    if (!level) {
      throw new SimulationError("LEVEL_NOT_FOUND", "Validated state level disappeared.", {
        factorId: factor.id,
        levelId,
      });
    }
    return { factorId: factor.id, levelId: level.id, outcomeDelta: level.outcomeDelta };
  });
  const value = contributions.reduce(
    (total, contribution) => total + contribution.outcomeDelta,
    manifest.outcome.baseline,
  );
  const identity = {
    scenarioId: manifest.id,
    scenarioVersion: manifest.version,
    seed: manifest.seed,
    state,
    outcomeId: manifest.outcome.id,
    value,
  };

  return {
    observationId: `obs-${deterministicHash(identity)}`,
    scenarioId: manifest.id,
    scenarioVersion: manifest.version,
    seed: manifest.seed,
    state,
    outcome: { id: manifest.outcome.id, unitKey: manifest.outcome.unitKey, value },
    contributions,
  };
}

export function compareStates(
  manifestInput: ScenarioManifest,
  leftState: ScenarioState,
  rightState: ScenarioState,
  classification: ComparisonClassification,
  sourceId: string,
): ScenarioComparison {
  const manifest = validated(manifestInput);
  const left = observe(manifest, leftState);
  const right = observe(manifest, rightState);
  const changedFactors = manifest.factors
    .filter((factor) => left.state[factor.id] !== right.state[factor.id])
    .map((factor) => factor.id);
  const heldConstantFactors = manifest.factors
    .filter((factor) => left.state[factor.id] === right.state[factor.id])
    .map((factor) => factor.id);
  const identity = {
    sourceId,
    classification,
    leftObservationId: left.observationId,
    rightObservationId: right.observationId,
  };

  return {
    comparisonId: `cmp-${deterministicHash(identity)}`,
    sourceId,
    classification,
    left,
    right,
    changedFactors,
    heldConstantFactors,
    outcomeDelta: right.outcome.value - left.outcome.value,
  };
}

export function compareFrames(
  manifestInput: ScenarioManifest,
  leftFrameId: string,
  rightFrameId: string,
): ScenarioComparison {
  const manifest = validated(manifestInput);
  return compareStates(
    manifest,
    getFrameState(manifest, leftFrameId),
    getFrameState(manifest, rightFrameId),
    "temporal",
    `${leftFrameId}-to-${rightFrameId}`,
  );
}

export function applyIntervention(
  manifestInput: ScenarioManifest,
  stateInput: ScenarioState,
  request: InterventionRequest,
): InterventionResult {
  const manifest = validated(manifestInput);
  validateScenarioState(manifest, stateInput);
  const definition = manifest.allowedInterventions.find(
    (candidate) => candidate.id === request.interventionId,
  );
  if (!definition) {
    throw new SimulationError(
      "INTERVENTION_NOT_ALLOWED",
      `Intervention "${request.interventionId}" is not allowed.`,
      { interventionId: request.interventionId },
    );
  }
  const factor = manifest.factors.find((candidate) => candidate.id === definition.factorId);
  if (!factor) {
    throw new SimulationError("INTERVENTION_NOT_ALLOWED", "Intervention factor is invalid.", {
      interventionId: request.interventionId,
      factorId: definition.factorId,
    });
  }
  if (!factor.levels.some((level) => level.id === request.toLevelId)) {
    throw new SimulationError("LEVEL_NOT_FOUND", `Unknown level "${request.toLevelId}".`, {
      factorId: factor.id,
      levelId: request.toLevelId,
    });
  }
  if (stateInput[factor.id] === request.toLevelId) {
    throw new SimulationError("NO_CHANGE", "Intervention must change one factor.", {
      factorId: factor.id,
      levelId: request.toLevelId,
    });
  }

  const previousState = sortedState(stateInput);
  const nextState = sortedState({ ...previousState, [factor.id]: request.toLevelId });
  const comparison = compareStates(
    manifest,
    previousState,
    nextState,
    definition.classification,
    definition.id,
  );

  if (comparison.changedFactors.length !== 1 || comparison.changedFactors[0] !== factor.id) {
    throw new SimulationError("STATE_INVALID", "Controlled intervention changed unexpected factors.");
  }

  return {
    previousState,
    nextState,
    observation: comparison.right,
    comparison,
  };
}

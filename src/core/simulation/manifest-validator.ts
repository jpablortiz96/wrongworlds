import { ManifestValidationError, SimulationError } from "./errors";
import type { ScenarioManifest, ScenarioState } from "./types";

const classifications = new Set(["controlled", "population", "confounder_isolation"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function collectDuplicateIds(items: readonly unknown[], path: string, issues: string[]): void {
  const seen = new Set<string>();
  items.forEach((item, index) => {
    if (!isRecord(item) || !isNonEmptyString(item.id)) {
      issues.push(`${path}[${index}].id must be a non-empty string.`);
      return;
    }
    if (seen.has(item.id)) {
      issues.push(`${path} contains duplicate id "${item.id}".`);
    }
    seen.add(item.id);
  });
}

export function parseScenarioManifest(value: unknown): ScenarioManifest {
  const issues: string[] = [];

  if (!isRecord(value)) {
    throw new ManifestValidationError(["Manifest must be an object."]);
  }

  if (value.schemaVersion !== "1.0.0") issues.push("schemaVersion must be 1.0.0.");
  for (const field of ["id", "version", "seed"] as const) {
    if (!isNonEmptyString(value[field])) issues.push(`${field} must be a non-empty string.`);
  }

  if (!isRecord(value.outcome)) {
    issues.push("outcome must be an object.");
  } else {
    for (const field of ["id", "labelKey", "unitKey"] as const) {
      if (!isNonEmptyString(value.outcome[field])) {
        issues.push(`outcome.${field} must be a non-empty string.`);
      }
    }
    if (typeof value.outcome.baseline !== "number" || !Number.isFinite(value.outcome.baseline)) {
      issues.push("outcome.baseline must be a finite number.");
    }
  }

  if (!Array.isArray(value.factors) || value.factors.length === 0) {
    issues.push("factors must be a non-empty array.");
  } else {
    collectDuplicateIds(value.factors, "factors", issues);
    value.factors.forEach((factor, factorIndex) => {
      if (!isRecord(factor)) return;
      if (!isNonEmptyString(factor.labelKey)) {
        issues.push(`factors[${factorIndex}].labelKey must be a non-empty string.`);
      }
      if (!Array.isArray(factor.levels) || factor.levels.length < 2) {
        issues.push(`factors[${factorIndex}].levels must contain at least two levels.`);
        return;
      }
      collectDuplicateIds(factor.levels, `factors[${factorIndex}].levels`, issues);
      factor.levels.forEach((level, levelIndex) => {
        if (!isRecord(level)) return;
        if (!isNonEmptyString(level.labelKey)) {
          issues.push(`factors[${factorIndex}].levels[${levelIndex}].labelKey is required.`);
        }
        if (typeof level.outcomeDelta !== "number" || !Number.isFinite(level.outcomeDelta)) {
          issues.push(`factors[${factorIndex}].levels[${levelIndex}].outcomeDelta must be finite.`);
        }
      });
      if (
        !isNonEmptyString(factor.defaultLevelId) ||
        !factor.levels.some((level) => isRecord(level) && level.id === factor.defaultLevelId)
      ) {
        issues.push(`factors[${factorIndex}].defaultLevelId must reference a level.`);
      }
    });
  }

  for (const arrayField of ["populations", "frames", "allowedInterventions"] as const) {
    const collection = value[arrayField];
    if (!Array.isArray(collection) || collection.length === 0) {
      issues.push(`${arrayField} must be a non-empty array.`);
    } else {
      collectDuplicateIds(collection, arrayField, issues);
    }
  }

  if (issues.length > 0) throw new ManifestValidationError(issues);

  const manifest = value as unknown as ScenarioManifest;
  const factorById = new Map(manifest.factors.map((factor) => [factor.id, factor]));

  const validateAssignments = (
    assignments: Readonly<Record<string, string>>,
    path: string,
    requireComplete: boolean,
  ): void => {
    if (!isRecord(assignments)) {
      issues.push(`${path} must be an object.`);
      return;
    }
    if (requireComplete && Object.keys(assignments).length !== manifest.factors.length) {
      issues.push(`${path} must assign every factor exactly once.`);
    }
    for (const [factorId, levelId] of Object.entries(assignments)) {
      const factor = factorById.get(factorId);
      if (!factor) {
        issues.push(`${path} references unknown factor "${factorId}".`);
      } else if (!factor.levels.some((level) => level.id === levelId)) {
        issues.push(`${path}.${factorId} references unknown level "${levelId}".`);
      }
    }
    if (requireComplete) {
      for (const factor of manifest.factors) {
        if (!(factor.id in assignments)) issues.push(`${path} is missing factor "${factor.id}".`);
      }
    }
  };

  manifest.populations.forEach((population, index) => {
    if (!isNonEmptyString(population.labelKey)) {
      issues.push(`populations[${index}].labelKey must be a non-empty string.`);
    }
    validateAssignments(population.assignments, `populations[${index}].assignments`, false);
  });

  manifest.frames.forEach((frame, index) => {
    if (!isNonEmptyString(frame.labelKey)) {
      issues.push(`frames[${index}].labelKey must be a non-empty string.`);
    }
    validateAssignments(frame.state, `frames[${index}].state`, true);
  });

  manifest.allowedInterventions.forEach((intervention, index) => {
    if (!isNonEmptyString(intervention.labelKey)) {
      issues.push(`allowedInterventions[${index}].labelKey must be a non-empty string.`);
    }
    if (!factorById.has(intervention.factorId)) {
      issues.push(`allowedInterventions[${index}] references unknown factor "${intervention.factorId}".`);
    }
    if (!classifications.has(intervention.classification)) {
      issues.push(`allowedInterventions[${index}].classification is invalid.`);
    }
  });

  if (issues.length > 0) throw new ManifestValidationError(issues);
  return manifest;
}

export function validateScenarioState(manifest: ScenarioManifest, state: ScenarioState): void {
  const issues: string[] = [];
  const expectedIds = new Set(manifest.factors.map((factor) => factor.id));

  for (const key of Object.keys(state)) {
    if (!expectedIds.has(key)) issues.push(`Unknown factor "${key}".`);
  }

  for (const factor of manifest.factors) {
    const levelId = state[factor.id];
    if (!levelId) {
      issues.push(`Missing factor "${factor.id}".`);
    } else if (!factor.levels.some((level) => level.id === levelId)) {
      issues.push(`Unknown level "${levelId}" for factor "${factor.id}".`);
    }
  }

  if (issues.length > 0) {
    throw new SimulationError("STATE_INVALID", "Scenario state validation failed.", { issues });
  }
}

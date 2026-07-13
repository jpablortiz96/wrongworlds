import { parseScenarioManifest } from "../../core/simulation/manifest-validator";
import type { ScenarioManifest } from "../../core/simulation/types";

const definition = {
  schemaVersion: "1.0.0",
  id: "bloom-station",
  version: "1.0.0",
  seed: "bloom-station-transfer-2026",
  outcome: { id: "growth", labelKey: "bloom.outcome", unitKey: "bloom.unit", baseline: 80 },
  factors: [
    {
      id: "irrigation", labelKey: "bloom.factor.irrigation", defaultLevelId: "off",
      levels: [
        { id: "off", labelKey: "bloom.level.off", outcomeDelta: 0 },
        { id: "on", labelKey: "bloom.level.on", outcomeDelta: 12 },
      ],
    },
    {
      id: "rainfall", labelKey: "bloom.factor.rainfall", defaultLevelId: "normal",
      levels: [
        { id: "normal", labelKey: "bloom.level.normal", outcomeDelta: 0 },
        { id: "wet", labelKey: "bloom.level.wet", outcomeDelta: 32 },
      ],
    },
    {
      id: "zone", labelKey: "bloom.factor.zone", defaultLevelId: "outer",
      levels: [
        { id: "outer", labelKey: "bloom.level.outer", outcomeDelta: 0 },
        { id: "glasshouse", labelKey: "bloom.level.glasshouse", outcomeDelta: 18 },
      ],
    },
  ],
  populations: [
    { id: "outer-beds", labelKey: "bloom.population.outer", assignments: { zone: "outer" } },
    { id: "glasshouse-beds", labelKey: "bloom.population.glasshouse", assignments: { zone: "glasshouse" } },
  ],
  frames: [
    { id: "before", labelKey: "bloom.frame.before", state: { irrigation: "off", rainfall: "normal", zone: "outer" } },
    { id: "after", labelKey: "bloom.frame.after", state: { irrigation: "on", rainfall: "wet", zone: "glasshouse" } },
  ],
  allowedInterventions: [
    { id: "isolate-irrigation", labelKey: "bloom.experiment.irrigation", factorId: "irrigation", classification: "controlled" },
    { id: "isolate-rainfall", labelKey: "bloom.experiment.rainfall", factorId: "rainfall", classification: "confounder_isolation" },
    { id: "compare-zone", labelKey: "bloom.experiment.zone", factorId: "zone", classification: "population" },
  ],
} as const satisfies ScenarioManifest;

export const bloomStationManifest = parseScenarioManifest(definition);

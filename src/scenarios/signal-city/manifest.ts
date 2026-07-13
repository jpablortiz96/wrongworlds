import { parseScenarioManifest } from "../../core/simulation/manifest-validator";
import type { ScenarioManifest } from "../../core/simulation/types";

const definition = {
  schemaVersion: "1.0.0",
  id: "signal-city",
  version: "1.1.0",
  seed: "signal-city-build-week-2026",
  outcome: {
    id: "sales",
    labelKey: "outcome.sales",
    unitKey: "unit.sales",
    baseline: 100,
  },
  factors: [
    {
      id: "campaign",
      labelKey: "factor.campaign",
      defaultLevelId: "off",
      levels: [
        { id: "off", labelKey: "level.off", outcomeDelta: 0 },
        { id: "on", labelKey: "level.on", outcomeDelta: 10 },
      ],
    },
    {
      id: "festival",
      labelKey: "factor.festival",
      defaultLevelId: "off",
      levels: [
        { id: "off", labelKey: "level.off", outcomeDelta: 0 },
        { id: "on", labelKey: "level.on", outcomeDelta: 40 },
      ],
    },
    {
      id: "district",
      labelKey: "factor.district",
      defaultLevelId: "inland",
      levels: [
        { id: "inland", labelKey: "level.inland", outcomeDelta: 0 },
        { id: "coastal", labelKey: "level.coastal", outcomeDelta: 20 },
      ],
    },
  ],
  populations: [
    { id: "inland-market", labelKey: "population.inland", assignments: { district: "inland" } },
    {
      id: "coastal-market",
      labelKey: "population.coastal",
      assignments: { district: "coastal" },
    },
  ],
  frames: [
    {
      id: "before",
      labelKey: "frame.before",
      state: { campaign: "off", festival: "off", district: "inland" },
    },
    {
      id: "after",
      labelKey: "frame.after",
      state: { campaign: "on", festival: "on", district: "coastal" },
    },
  ],
  allowedInterventions: [
    {
      id: "isolate-campaign",
      labelKey: "experiment.campaign",
      factorId: "campaign",
      classification: "controlled",
    },
    {
      id: "isolate-festival",
      labelKey: "experiment.festival",
      factorId: "festival",
      classification: "confounder_isolation",
    },
    {
      id: "compare-district",
      labelKey: "experiment.district",
      factorId: "district",
      classification: "population",
    },
  ],
} as const satisfies ScenarioManifest;

export const signalCityManifest = parseScenarioManifest(definition);

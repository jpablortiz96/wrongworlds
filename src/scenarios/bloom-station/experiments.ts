import { applyIntervention, compareFrames, getFrameState } from "../../core/simulation/engine";
import type { ScenarioComparison } from "../../core/simulation/types";
import { bloomStationManifest } from "./manifest";

export type BloomExperimentId =
  | "before-after"
  | "isolate-irrigation"
  | "isolate-rainfall"
  | "compare-zone";

export const bloomExperimentIds = [
  "before-after", "isolate-irrigation", "isolate-rainfall", "compare-zone",
] as const satisfies readonly BloomExperimentId[];

export function runBloomExperiment(id: BloomExperimentId): ScenarioComparison {
  if (id === "before-after") return compareFrames(bloomStationManifest, "before", "after");
  const after = getFrameState(bloomStationManifest, "after");
  const intervention = bloomStationManifest.allowedInterventions.find((item) => item.id === id);
  if (!intervention) throw new Error(`Missing Bloom Station experiment: ${id}`);
  const factor = bloomStationManifest.factors.find((item) => item.id === intervention.factorId);
  if (!factor) throw new Error(`Missing Bloom Station factor: ${intervention.factorId}`);
  const targetLevel = after[factor.id];
  if (!targetLevel) throw new Error(`Bloom after frame is missing ${factor.id}.`);
  return applyIntervention(
    bloomStationManifest,
    { ...after, [factor.id]: factor.defaultLevelId },
    { interventionId: id, toLevelId: targetLevel },
  ).comparison;
}

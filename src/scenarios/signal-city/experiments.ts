import {
  applyIntervention,
  compareFrames,
  getFrameState,
} from "../../core/simulation/engine";
import type { ScenarioComparison } from "../../core/simulation/types";
import { signalCityManifest } from "./manifest";

export type SignalCityExperimentId =
  | "before-after"
  | "isolate-campaign"
  | "isolate-festival"
  | "compare-district";

export const signalCityExperimentIds = [
  "before-after",
  "isolate-campaign",
  "isolate-festival",
  "compare-district",
] as const satisfies readonly SignalCityExperimentId[];

export function runSignalCityExperiment(
  id: SignalCityExperimentId,
  contextFrameId: "before" | "after" = "after",
): ScenarioComparison {
  if (id === "before-after") {
    return compareFrames(signalCityManifest, "before", "after");
  }

  const afterState = getFrameState(signalCityManifest, "after");
  const contextState = getFrameState(signalCityManifest, contextFrameId);
  const definition = signalCityManifest.allowedInterventions.find(
    (candidate) => candidate.id === id,
  );
  if (!definition) throw new Error(`Missing Signal City experiment definition: ${id}`);
  const factor = signalCityManifest.factors.find(
    (candidate) => candidate.id === definition.factorId,
  );
  if (!factor) throw new Error(`Missing factor for Signal City experiment: ${id}`);
  const afterLevelId = afterState[factor.id];
  if (!afterLevelId) throw new Error(`After frame is missing factor: ${factor.id}`);
  const comparisonStart = { ...contextState, [factor.id]: factor.defaultLevelId };

  return applyIntervention(signalCityManifest, comparisonStart, {
    interventionId: id,
    toLevelId: afterLevelId,
  }).comparison;
}

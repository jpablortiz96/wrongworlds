import type { ScenarioComparison } from "../simulation/types";
import {
  requiredReconstructionConcepts,
  type ReconstructionConcept,
} from "./types";

export function hasRelevantFractureEvidence(
  comparisons: readonly ScenarioComparison[],
): boolean {
  const hasControlled = comparisons.some(
    (comparison) =>
      comparison.classification === "controlled" && comparison.changedFactors.length === 1,
  );
  const hasDifferentRelevantComparison = comparisons.some(
    (comparison) =>
      (comparison.classification === "confounder_isolation" ||
        comparison.classification === "population") &&
      comparison.changedFactors.length === 1,
  );

  return hasControlled && hasDifferentRelevantComparison;
}

export function isSupportedReconstruction(
  concepts: readonly ReconstructionConcept[],
): boolean {
  const selected = new Set(concepts);
  return requiredReconstructionConcepts.every((concept) => selected.has(concept));
}

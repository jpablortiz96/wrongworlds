import type { Locale } from "../learning/types";
import type { ScenarioComparison } from "../simulation/types";
import {
  reasoningChangeMapSchema,
  type BeliefModel,
  type ReasoningChangeMap,
  type RelevantBeliefVariable,
} from "./schemas";

function evidencedFactors(comparisons: readonly ScenarioComparison[]): Set<string> {
  return new Set(
    comparisons
      .filter((comparison) => comparison.changedFactors.length === 1)
      .flatMap((comparison) => comparison.changedFactors),
  );
}

function claimFor(model: BeliefModel): string {
  return `${model.claimedCause}:${model.causalStrength}`;
}

export function reconcileReasoningChange(
  initial: BeliefModel,
  revised: BeliefModel,
  comparisons: readonly ScenarioComparison[],
  locale: Locale,
): ReasoningChangeMap {
  const tested = evidencedFactors(comparisons);
  const initialVariables = new Set(initial.mentionedExplanatoryVariables);
  const newlyConsideredVariables = revised.mentionedExplanatoryVariables.filter(
    (variable): variable is RelevantBeliefVariable =>
      !initialVariables.has(variable),
  );
  const retainedClaims = initial.claimedCause === revised.claimedCause ? [claimFor(revised)] : [];
  const revisedClaims = initial.claimedCause !== revised.claimedCause || initial.causalStrength !== revised.causalStrength
    ? [claimFor(revised)]
    : [];

  const revisedCauses = revised.claimedCause === "multiple"
    ? revised.mentionedExplanatoryVariables.filter((variable) => ["campaign", "festival", "district"].includes(variable))
    : [revised.claimedCause];
  const supportedCauses = revisedCauses.filter((cause) => tested.has(cause));
  const unsupportedCauses = revisedCauses.filter(
    (cause) => cause === "unclear" || !tested.has(cause),
  );
  const uncertaintyAdded = revised.uncertaintyLanguage.filter(
    (phrase) => !initial.uncertaintyLanguage.includes(phrase),
  );
  const uncertaintyRemoved = initial.uncertaintyLanguage.filter(
    (phrase) => !revised.uncertaintyLanguage.includes(phrase),
  );

  const humanReadableSummary = locale === "es"
    ? `La explicaci\u00f3n revisada ${newlyConsideredVariables.length > 0 ? "incorpora nuevas variables" : "conserva su marco principal"}. Las afirmaciones s\u00f3lo se marcan como respaldadas cuando existe una comparaci\u00f3n registrada que a\u00edsla ese factor.`
    : `The revised explanation ${newlyConsideredVariables.length > 0 ? "adds newly considered variables" : "retains its main frame"}. Claims are marked supported only when a recorded comparison isolates that factor.`;

  return reasoningChangeMapSchema.parse({
    schemaVersion: "1.0.0",
    retainedClaims,
    revisedClaims,
    newlyConsideredVariables,
    claimsSupportedByEvidence: supportedCauses.map((cause) => `${cause}:supported_by_selected_evidence`),
    claimsNotYetSupported: unsupportedCauses.map((cause) => `${cause}:not_yet_tested`),
    uncertaintyAdded,
    uncertaintyRemoved,
    humanReadableSummary,
  });
}

import type { Locale } from "../learning/types";
import {
  beliefModelSchema,
  type BeliefModel,
  type BeliefStage,
  type BeliefVariable,
  type ReasoningPattern,
  type RelevantBeliefVariable,
} from "./schemas";

const variableTerms: Record<BeliefVariable, readonly string[]> = {
  campaign: ["campaign", "marketing", "campa\u00f1a", "publicidad"],
  festival: ["festival", "event", "evento"],
  district: ["district", "coastal", "inland", "distrito", "costero", "interior"],
  time: ["before", "after", "time", "antes", "despu\u00e9s", "tiempo", "mismo tiempo"],
  sales: ["sales", "sale", "ventas", "venta", "increase", "aumento"],
};

const uncertaintyTerms = [
  "may", "might", "possibly", "probably", "uncertain", "not enough",
  "puede", "podr\u00eda", "posiblemente", "probablemente", "incierto", "no hay suficiente",
] as const;

function includesAny(text: string, terms: readonly string[]): boolean {
  return terms.some((term) => text.includes(term));
}

function unique<T>(values: readonly T[]): T[] {
  return [...new Set(values)];
}

export function createFixtureBeliefModel(
  text: string,
  language: Locale,
  stage: BeliefStage,
): BeliefModel {
  const normalized = text.trim().replace(/\s+/g, " ");
  const lower = normalized.toLocaleLowerCase(language);
  const mentionedVariables = (Object.keys(variableTerms) as BeliefVariable[]).filter((variable) =>
    includesAny(lower, variableTerms[variable]),
  );
  const mentionedCauses = (["campaign", "festival", "district"] as const).filter((cause) =>
    mentionedVariables.includes(cause),
  );
  const insufficient = includesAny(lower, [
    "don't know", "do not know", "not enough", "insufficient",
    "no s\u00e9", "no se", "no hay suficiente", "insuficiente",
  ]);
  const controlledAware = includesAny(lower, [
    "controlled", "control comparison", "hold constant", "holding constant",
    "comparaci\u00f3n controlada", "mantener constante", "manteniendo constante",
  ]);
  const confounderAware = includesAny(lower, [
    "confound", "other cause", "other change", "multiple", "several", "confus",
    "otra causa", "otro cambio", "m\u00faltiples", "varios",
  ]);
  const beforeAfter = mentionedVariables.includes("time") || includesAny(lower, ["then", "luego"]);
  const uncertaintyLanguage = uncertaintyTerms.filter((term) => lower.includes(term));

  let claimedCause: BeliefModel["claimedCause"] = "unclear";
  if (mentionedCauses.length > 1) claimedCause = "multiple";
  else if (mentionedCauses[0]) claimedCause = mentionedCauses[0];

  let causalStrength: BeliefModel["causalStrength"] = "unclear";
  if (uncertaintyLanguage.some((term) =>
    ["may", "might", "possibly", "puede", "podr\u00eda", "posiblemente"].includes(term))) {
    causalStrength = "possible";
  } else if (uncertaintyLanguage.some((term) => ["probably", "probablemente"].includes(term))) {
    causalStrength = "probable";
  } else if (claimedCause !== "unclear" && !insufficient) {
    causalStrength = "certain";
  }

  const patterns: ReasoningPattern[] = [];
  if (beforeAfter && claimedCause !== "unclear") patterns.push("before_after_causation");
  if (mentionedCauses.length === 1 && !confounderAware) patterns.push("single_cause_assumption");
  if (confounderAware) patterns.push("confounder_awareness");
  if (controlledAware) patterns.push("controlled_comparison_awareness");
  if (includesAny(lower, ["correlation", "correlaci\u00f3n"])) patterns.push("correlation_only");
  if (insufficient) patterns.push("insufficient_information");
  if (patterns.length === 0) patterns.push("unclear");

  const relevant: RelevantBeliefVariable[] = ["campaign", "festival", "district", "time"];
  const causeLabel = language === "es"
    ? {
        campaign: "la campa\u00f1a", festival: "el festival", district: "el distrito",
        multiple: "m\u00faltiples factores", unclear: "una causa todav\u00eda ambigua",
      }[claimedCause]
    : {
        campaign: "the campaign", festival: "the festival", district: "the district",
        multiple: "multiple factors", unclear: "a still-unclear cause",
      }[claimedCause];

  return beliefModelSchema.parse({
    schemaVersion: "1.0.0",
    language,
    primaryClaim: normalized.slice(0, 280) ||
      (language === "es" ? "La afirmaci\u00f3n no est\u00e1 clara." : "The claim is unclear."),
    claimedCause,
    claimedEffect: "sales",
    causalStrength,
    mentionedVariables: unique(mentionedVariables),
    omittedRelevantVariables: relevant.filter((variable) => !mentionedVariables.includes(variable)),
    reasoningPatterns: unique(patterns),
    uncertaintyLanguage: unique(uncertaintyLanguage),
    conciseMirror: language === "es"
      ? `${stage === "initial" ? "Tu explicaci\u00f3n inicial" : "Tu explicaci\u00f3n revisada"} presenta ${causeLabel} como contribuci\u00f3n a las ventas.`
      : `${stage === "initial" ? "Your initial explanation" : "Your revised explanation"} presents ${causeLabel} as a contributor to sales.`,
  });
}

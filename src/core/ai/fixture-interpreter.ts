import type { Locale } from "../learning/types";
import {
  beliefModelSchema,
  type BeliefModel,
  type BeliefStage,
  type ExplanatoryBeliefVariable,
  type ReasoningPattern,
  type RelevantBeliefVariable,
} from "./schemas";

const variableTerms: Record<ExplanatoryBeliefVariable, readonly string[]> = {
  campaign: ["campaign", "marketing", "campa\u00f1a", "publicidad"],
  festival: ["festival", "event", "evento"],
  district: ["district", "coastal", "inland", "distrito", "costero", "interior"],
  time: ["before", "after", "time", "antes", "despu\u00e9s", "tiempo", "mismo tiempo"],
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
  const mentionedExplanatoryVariables = (Object.keys(variableTerms) as ExplanatoryBeliefVariable[]).filter((variable) =>
    includesAny(lower, variableTerms[variable]),
  );
  const mentionedCauses = (["campaign", "festival", "district"] as const).filter((cause) =>
    mentionedExplanatoryVariables.includes(cause),
  );
  const insufficient = includesAny(lower, [
    "don't know", "do not know", "not enough", "insufficient",
    "uncertain how much", "more comparison is needed",
    "no s\u00e9", "no se", "no hay suficiente", "insuficiente", "no s\u00e9 cu\u00e1nto",
    "hace falta comparar",
  ]);
  const controlledAware = includesAny(lower, [
    "controlled", "control comparison", "hold constant", "holding constant",
    "comparaci\u00f3n controlada", "mantener constante", "manteniendo constante",
  ]);
  const confounderAware = includesAny(lower, [
    "confound", "other cause", "other change", "multiple", "several", "confus",
    "otra causa", "otro cambio", "m\u00faltiples", "varios",
  ]);
  const beforeAfter = mentionedExplanatoryVariables.includes("time") || includesAny(lower, ["then", "luego"]);
  const uncertaintyLanguage = uncertaintyTerms.filter((term) => lower.includes(term));
  const causalClaim = includesAny(lower, [
    "cause", "caused", "contribute", "contributed", "helped", "increased", "explains", "explain",
    "supports a contribution", "drove", "raises sales",
    "causa", "caus\u00f3", "contribuye", "contribuy\u00f3", "aporta", "aport\u00f3", "ayud\u00f3",
    "aument\u00f3", "explica", "apoya un aporte", "dispar\u00f3", "aumenta las ventas",
  ]);
  const exclusiveCause = includesAny(lower, [
    "only cause", "alone caused", "fully caused", "caused the change", "caused the increase",
    "explains the higher", "every extra sale", "what drove the sales jump", "by itself",
    "\u00fanica causa", "caus\u00f3 sola", "caus\u00f3 el cambio", "caus\u00f3 el aumento", "explica las ventas",
    "caus\u00f3 todo", "fue lo que dispar\u00f3", "por s\u00ed sola",
  ]);
  const correlationOnly = includesAny(lower, ["correlation", "correlated", "correlaci\u00f3n", "correlacionadas"]);

  let claimedCause: BeliefModel["claimedCause"] = "unclear";
  if (mentionedCauses.length > 1) claimedCause = "multiple";
  else if (mentionedCauses[0]) claimedCause = mentionedCauses[0];

  let causalStrength: BeliefModel["causalStrength"] = "unclear";
  if (uncertaintyLanguage.some((term) =>
    ["may", "might", "possibly", "puede", "podr\u00eda", "posiblemente"].includes(term))) {
    causalStrength = "possible";
  } else if (uncertaintyLanguage.some((term) => ["probably", "probablemente"].includes(term))) {
    causalStrength = "probable";
  } else if (claimedCause !== "unclear" && causalClaim && !correlationOnly) {
    causalStrength = "certain";
  }

  const patterns: ReasoningPattern[] = [];
  if (beforeAfter && claimedCause !== "unclear") patterns.push("before_after_causation");
  if (mentionedCauses.length === 1 && exclusiveCause) patterns.push("single_cause_assumption");
  if (confounderAware) patterns.push("confounder_awareness");
  if (controlledAware) patterns.push("controlled_comparison_awareness");
  if (correlationOnly) patterns.push("correlation_only");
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
    schemaVersion: "2.0.0",
    language,
    primaryClaim: normalized.slice(0, 280) ||
      (language === "es" ? "La afirmaci\u00f3n no est\u00e1 clara." : "The claim is unclear."),
    claimedCause,
    claimedEffect: "sales",
    causalStrength,
    mentionedExplanatoryVariables: unique(mentionedExplanatoryVariables),
    omittedRelevantVariables: relevant.filter((variable) => !mentionedExplanatoryVariables.includes(variable)),
    reasoningPatterns: unique(patterns),
    uncertaintyLanguage: unique(uncertaintyLanguage),
    conciseMirror: language === "es"
      ? `${stage === "initial" ? "Tu explicaci\u00f3n inicial" : "Tu explicaci\u00f3n revisada"} presenta ${causeLabel} como contribuci\u00f3n a las ventas.`
      : `${stage === "initial" ? "Your initial explanation" : "Your revised explanation"} presents ${causeLabel} as a contributor to sales.`,
  });
}

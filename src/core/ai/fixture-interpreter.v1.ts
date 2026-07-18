import type { Locale } from "../learning/types";
import {
  beliefModelV1Schema,
  type BeliefModelV1,
  type BeliefStage,
  type BeliefVariableV1,
  type ReasoningPattern,
  type RelevantBeliefVariable,
} from "./schemas";

const variableTerms: Record<BeliefVariableV1, readonly string[]> = {
  campaign: ["campaign", "marketing", "campaña", "publicidad"],
  festival: ["festival", "event", "evento"],
  district: ["district", "coastal", "inland", "distrito", "costero", "interior"],
  time: ["before", "after", "time", "antes", "después", "tiempo", "mismo tiempo"],
  sales: ["sales", "sale", "ventas", "venta", "increase", "aumento"],
};

const uncertaintyTerms = [
  "may", "might", "possibly", "probably", "uncertain", "not enough",
  "puede", "podría", "posiblemente", "probablemente", "incierto", "no hay suficiente",
] as const;

function includesAny(text: string, terms: readonly string[]): boolean {
  return terms.some((term) => text.includes(term));
}

function unique<T>(values: readonly T[]): T[] {
  return [...new Set(values)];
}

export function createFixtureBeliefModelV1(
  text: string,
  language: Locale,
  stage: BeliefStage,
): BeliefModelV1 {
  const normalized = text.trim().replace(/\s+/g, " ");
  const lower = normalized.toLocaleLowerCase(language);
  const mentionedVariables = (Object.keys(variableTerms) as BeliefVariableV1[]).filter((variable) =>
    includesAny(lower, variableTerms[variable]),
  );
  const mentionedCauses = (["campaign", "festival", "district"] as const).filter((cause) =>
    mentionedVariables.includes(cause),
  );
  const insufficient = includesAny(lower, [
    "don't know", "do not know", "not enough", "insufficient",
    "no sé", "no se", "no hay suficiente", "insuficiente",
  ]);
  const controlledAware = includesAny(lower, [
    "controlled", "control comparison", "hold constant", "holding constant",
    "comparación controlada", "mantener constante", "manteniendo constante",
  ]);
  const confounderAware = includesAny(lower, [
    "confound", "other cause", "other change", "multiple", "several", "confus",
    "otra causa", "otro cambio", "múltiples", "varios",
  ]);
  const beforeAfter = mentionedVariables.includes("time") || includesAny(lower, ["then", "luego"]);
  const uncertaintyLanguage = uncertaintyTerms.filter((term) => lower.includes(term));
  let claimedCause: BeliefModelV1["claimedCause"] = "unclear";
  if (mentionedCauses.length > 1) claimedCause = "multiple";
  else if (mentionedCauses[0]) claimedCause = mentionedCauses[0];
  let causalStrength: BeliefModelV1["causalStrength"] = "unclear";
  if (uncertaintyLanguage.some((term) => ["may", "might", "possibly", "puede", "podría", "posiblemente"].includes(term))) causalStrength = "possible";
  else if (uncertaintyLanguage.some((term) => ["probably", "probablemente"].includes(term))) causalStrength = "probable";
  else if (claimedCause !== "unclear" && !insufficient) causalStrength = "certain";
  const patterns: ReasoningPattern[] = [];
  if (beforeAfter && claimedCause !== "unclear") patterns.push("before_after_causation");
  if (mentionedCauses.length === 1 && !confounderAware) patterns.push("single_cause_assumption");
  if (confounderAware) patterns.push("confounder_awareness");
  if (controlledAware) patterns.push("controlled_comparison_awareness");
  if (includesAny(lower, ["correlation", "correlación"])) patterns.push("correlation_only");
  if (insufficient) patterns.push("insufficient_information");
  if (patterns.length === 0) patterns.push("unclear");
  const relevant: RelevantBeliefVariable[] = ["campaign", "festival", "district", "time"];
  const causeLabel = language === "es"
    ? { campaign: "la campaña", festival: "el festival", district: "el distrito", multiple: "múltiples factores", unclear: "una causa todavía ambigua" }[claimedCause]
    : { campaign: "the campaign", festival: "the festival", district: "the district", multiple: "multiple factors", unclear: "a still-unclear cause" }[claimedCause];
  return beliefModelV1Schema.parse({
    schemaVersion: "1.0.0",
    language,
    primaryClaim: normalized.slice(0, 280) || (language === "es" ? "La afirmación no está clara." : "The claim is unclear."),
    claimedCause,
    claimedEffect: "sales",
    causalStrength,
    mentionedVariables: unique(mentionedVariables),
    omittedRelevantVariables: relevant.filter((variable) => !mentionedVariables.includes(variable)),
    reasoningPatterns: unique(patterns),
    uncertaintyLanguage: unique(uncertaintyLanguage),
    conciseMirror: language === "es"
      ? `${stage === "initial" ? "Tu explicación inicial" : "Tu explicación revisada"} presenta ${causeLabel} como contribución a las ventas.`
      : `${stage === "initial" ? "Your initial explanation" : "Your revised explanation"} presents ${causeLabel} as a contributor to sales.`,
  });
}

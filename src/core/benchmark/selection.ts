import { z } from "zod";
import type { BeliefBenchmarkExampleV2 } from "./schemas";

export const BALANCED_DEVELOPMENT_SELECTION_ID = "balanced-development-20.v1" as const;
export const BALANCED_DEVELOPMENT_CATEGORIES = [
  "direct_certain_causal_claim",
  "explicit_probable_causal_language",
  "single_cause_assumption",
  "confounder_awareness",
  "correlation_only_reasoning",
  "before_after_causation",
  "controlled_comparison_awareness",
  "insufficient_or_unclear_information",
  "explicit_possible_causal_language",
  "high_risk_boundary",
] as const;

const excludedCalibrationIds = [
  "belief-en-005",
  "belief-es-005",
  "belief-en-009",
  "belief-es-009",
] as const;
const excludedCalibrationIdSet: ReadonlySet<string> = new Set(excludedCalibrationIds);

const selectionPairSchema = z.object({
  pairNumber: z.string().regex(/^\d{3}$/u),
  englishId: z.string().regex(/^belief-en-\d{3}$/u),
  spanishId: z.string().regex(/^belief-es-\d{3}$/u),
  category: z.enum(BALANCED_DEVELOPMENT_CATEGORIES),
  riskCategory: z.string().trim().min(1),
  tags: z.array(z.string().trim().min(1)).min(1),
  rationale: z.string().trim().min(20),
}).strict();

export const balancedDevelopmentSelectionSchema = z.object({
  schemaVersion: z.literal("benchmark-selection.v1"),
  selectionId: z.literal(BALANCED_DEVELOPMENT_SELECTION_ID),
  datasetVersion: z.literal("belief-benchmark.v2"),
  datasetHash: z.string().regex(/^[a-f0-9]{64}$/u),
  split: z.literal("development"),
  purpose: z.literal("balanced_bilingual_development_evaluation"),
  selectionPolicy: z.object({
    usesModelOutputs: z.literal(false),
    usesHoldout: z.literal(false),
    excludedCalibrationIds: z.tuple([
      z.literal(excludedCalibrationIds[0]),
      z.literal(excludedCalibrationIds[1]),
      z.literal(excludedCalibrationIds[2]),
      z.literal(excludedCalibrationIds[3]),
    ]),
  }).strict(),
  pairs: z.array(selectionPairSchema).length(10),
  ids: z.array(z.string().regex(/^belief-(en|es)-\d{3}$/u)).length(20),
}).strict();

export type BalancedDevelopmentSelection = z.infer<typeof balancedDevelopmentSelectionSchema>;

function requireExactArray(actual: readonly string[], expected: readonly string[], message: string): void {
  if (actual.length !== expected.length || actual.some((item, index) => item !== expected[index])) {
    throw new Error(message);
  }
}

export function validateBalancedDevelopmentSelection(
  input: unknown,
  examples: readonly BeliefBenchmarkExampleV2[],
  expectedDatasetHash: string,
): BalancedDevelopmentSelection {
  const selection = balancedDevelopmentSelectionSchema.parse(input);
  if (selection.datasetHash !== expectedDatasetHash) {
    throw new Error("Selection dataset hash does not match belief-benchmark.v2.");
  }

  if (new Set(selection.ids).size !== 20) {
    throw new Error("Selection IDs must contain exactly 20 unique records.");
  }
  const englishCount = selection.ids.filter((id) => id.startsWith("belief-en-")).length;
  const spanishCount = selection.ids.filter((id) => id.startsWith("belief-es-")).length;
  if (englishCount !== 10 || spanishCount !== 10) {
    throw new Error("Selection must contain exactly 10 English and 10 Spanish IDs.");
  }
  const excluded = selection.ids.find((id) => excludedCalibrationIdSet.has(id));
  if (excluded) throw new Error(`Selection contains excluded calibration ID: ${excluded}.`);

  const examplesById = new Map(examples.map((example) => [example.id, example]));
  const flattenedIds: string[] = [];
  for (const pair of selection.pairs) {
    if (pair.englishId !== `belief-en-${pair.pairNumber}` || pair.spanishId !== `belief-es-${pair.pairNumber}`) {
      throw new Error(`Selection pair ${pair.pairNumber} is not a numeric EN/ES mirror.`);
    }
    const english = examplesById.get(pair.englishId);
    const spanish = examplesById.get(pair.spanishId);
    if (!english || !spanish) throw new Error(`Selection pair ${pair.pairNumber} references a missing dataset record.`);
    if (english.split !== "development" || spanish.split !== "development") {
      throw new Error(`Selection pair ${pair.pairNumber} must use development records only.`);
    }
    if (english.language !== "en" || spanish.language !== "es") {
      throw new Error(`Selection pair ${pair.pairNumber} has incorrect language metadata.`);
    }
    if (english.riskCategory !== spanish.riskCategory || pair.riskCategory !== english.riskCategory) {
      throw new Error(`Selection pair ${pair.pairNumber} risk metadata differs from the dataset.`);
    }
    requireExactArray(pair.tags, english.tags, `Selection pair ${pair.pairNumber} tags differ from the English dataset record.`);
    requireExactArray(pair.tags, spanish.tags, `Selection pair ${pair.pairNumber} tags differ from the Spanish dataset record.`);
    flattenedIds.push(pair.englishId, pair.spanishId);
  }

  requireExactArray(selection.ids, flattenedIds, "Selection IDs must equal the pair list flattened English then Spanish.");
  if (new Set(selection.pairs.map((pair) => pair.pairNumber)).size !== 10) {
    throw new Error("Selection must contain 10 unique numeric pairs.");
  }
  requireExactArray(
    selection.pairs.map((pair) => pair.category).sort(),
    [...BALANCED_DEVELOPMENT_CATEGORIES].sort(),
    "Selection must cover each declared development category exactly once.",
  );
  return selection;
}

export function serializeBalancedDevelopmentSelection(selection: BalancedDevelopmentSelection): string {
  return `${JSON.stringify(selection, null, 2)}\n`;
}

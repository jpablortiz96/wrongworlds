import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { sha256 } from "../../../evidence/scripts/lib";
import { beliefBenchmarkExampleV2Schema, type BeliefBenchmarkExampleV2 } from "./schemas";
import {
  balancedDevelopmentSelectionSchema,
  serializeBalancedDevelopmentSelection,
  validateBalancedDevelopmentSelection,
  type BalancedDevelopmentSelection,
} from "./selection";

function jsonLines(relativePath: string): BeliefBenchmarkExampleV2[] {
  return readFileSync(path.join(process.cwd(), relativePath), "utf8")
    .split(/\r?\n/u)
    .filter(Boolean)
    .map((line) => beliefBenchmarkExampleV2Schema.parse(JSON.parse(line) as unknown));
}

const examples = jsonLines("evidence/datasets/belief-benchmark.v2.jsonl");
const datasetHash = sha256(examples);
const selectionBytes = readFileSync(
  path.join(process.cwd(), "evidence/selections/balanced-development-20.v1.json"),
  "utf8",
);
const frozenSelection = balancedDevelopmentSelectionSchema.parse(JSON.parse(selectionBytes) as unknown);

function cloneSelection(): BalancedDevelopmentSelection {
  return structuredClone(frozenSelection);
}

function replacePair(
  selection: BalancedDevelopmentSelection,
  pairIndex: number,
  pairNumber: string,
): void {
  const english = examples.find((example) => example.id === `belief-en-${pairNumber}`);
  const spanish = examples.find((example) => example.id === `belief-es-${pairNumber}`);
  if (!english || !spanish) throw new Error(`Missing test pair ${pairNumber}.`);
  const current = selection.pairs[pairIndex];
  if (!current) throw new Error(`Missing selection pair index ${pairIndex}.`);
  selection.pairs[pairIndex] = {
    ...current,
    pairNumber,
    englishId: english.id,
    spanishId: spanish.id,
    riskCategory: english.riskCategory,
    tags: [...english.tags],
  };
  selection.ids = selection.pairs.flatMap((pair) => [pair.englishId, pair.spanishId]);
}

describe("frozen balanced development selection", () => {
  it("validates the committed artifact and reproduces it byte-for-byte without dataset text or labels", () => {
    const selection = validateBalancedDevelopmentSelection(frozenSelection, examples, datasetHash);
    expect(selection.pairs).toHaveLength(10);
    expect(selection.ids).toHaveLength(20);
    expect(serializeBalancedDevelopmentSelection(selection)).toBe(selectionBytes);
    expect(selectionBytes).not.toMatch(/"(?:input|expected|acceptableAlternatives|datasetRationale)"/u);
  });

  it("rejects duplicate IDs", () => {
    const selection = cloneSelection();
    selection.ids[3] = selection.ids[1]!;
    expect(() => validateBalancedDevelopmentSelection(selection, examples, datasetHash)).toThrow(/20 unique/u);
  });

  it("rejects a holdout pair without inspecting its text or labels", () => {
    const holdoutEnglish = examples.find((example) => example.split === "holdout" && example.language === "en");
    if (!holdoutEnglish) throw new Error("Missing holdout test fixture.");
    const pairNumber = holdoutEnglish.id.slice(-3);
    const selection = cloneSelection();
    replacePair(selection, 0, pairNumber);
    expect(() => validateBalancedDevelopmentSelection(selection, examples, datasetHash)).toThrow(/development records only/u);
  });

  it("rejects an unmatched numeric language pair", () => {
    const selection = cloneSelection();
    const firstSpanish = selection.pairs[0]!.spanishId;
    selection.pairs[0]!.spanishId = selection.pairs[1]!.spanishId;
    selection.pairs[1]!.spanishId = firstSpanish;
    selection.ids = selection.pairs.flatMap((pair) => [pair.englishId, pair.spanishId]);
    expect(() => validateBalancedDevelopmentSelection(selection, examples, datasetHash)).toThrow(/numeric EN\/ES mirror/u);
  });

  it("rejects an excluded calibration pair", () => {
    const selection = cloneSelection();
    replacePair(selection, 0, "005");
    expect(() => validateBalancedDevelopmentSelection(selection, examples, datasetHash)).toThrow(/excluded calibration ID/u);
  });

  it("rejects a mismatched dataset hash", () => {
    const selection = cloneSelection();
    selection.datasetHash = "0".repeat(64);
    expect(() => validateBalancedDevelopmentSelection(selection, examples, datasetHash)).toThrow(/dataset hash/u);
  });

  it("rejects incorrect language counts", () => {
    const selection = cloneSelection();
    selection.ids[1] = "belief-en-011";
    expect(() => validateBalancedDevelopmentSelection(selection, examples, datasetHash)).toThrow(/10 English and 10 Spanish/u);
  });

  it("rejects copied dataset fields outside the metadata-only selection contract", () => {
    const selectionWithInput: unknown = {
      ...cloneSelection(),
      pairs: [{ ...cloneSelection().pairs[0], input: "copied learner text" }, ...cloneSelection().pairs.slice(1)],
    };
    expect(() => validateBalancedDevelopmentSelection(selectionWithInput, examples, datasetHash)).toThrow();
  });
});

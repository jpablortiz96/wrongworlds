import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { developmentCorrections } from "../../../evidence/scripts/migrate-belief-dataset-v2";
import { beliefBenchmarkExampleSchema, beliefBenchmarkExampleV2Schema, sessionReplayFixtureSchema, transferBenchmarkExampleSchema } from "./schemas";

function jsonLines(relativePath: string): unknown[] {
  return readFileSync(path.join(process.cwd(), relativePath), "utf8").split(/\r?\n/u).filter(Boolean).map((line) => JSON.parse(line) as unknown);
}

describe("versioned evidence datasets", () => {
  it("validates the balanced bilingual belief corpus and frozen split", () => {
    const examples = jsonLines("evidence/datasets/belief-benchmark.v1.jsonl").map((item) => beliefBenchmarkExampleSchema.parse(item));
    expect(examples).toHaveLength(80);
    expect(examples.filter((item) => item.language === "en")).toHaveLength(40);
    expect(examples.filter((item) => item.language === "es")).toHaveLength(40);
    expect(examples.filter((item) => item.split === "development")).toHaveLength(60);
    expect(examples.filter((item) => item.split === "holdout")).toHaveLength(20);
    expect(new Set(examples.map((item) => item.id)).size).toBe(80);
  });

  it("keeps acceptable alternatives distinct and prevents normalized split leakage", () => {
    const examples = jsonLines("evidence/datasets/belief-benchmark.v1.jsonl").map((item) => beliefBenchmarkExampleSchema.parse(item));
    for (const example of examples) {
      expect(example.acceptableAlternatives.claimedCause).not.toContain(example.expected.claimedCause);
    }
    const development = new Set(examples.filter((item) => item.split === "development").map((item) => item.input.trim().toLowerCase().replaceAll(/\s+/gu, " ")));
    expect(examples.filter((item) => item.split === "holdout").some((item) => development.has(item.input.trim().toLowerCase().replaceAll(/\s+/gu, " ")))).toBe(false);
  });

  it("mechanically migrates holdout while limiting substantive corrections to declared development IDs", () => {
    const v1 = jsonLines("evidence/datasets/belief-benchmark.v1.jsonl").map((item) => beliefBenchmarkExampleSchema.parse(item));
    const v2 = jsonLines("evidence/datasets/belief-benchmark.v2.jsonl").map((item) => beliefBenchmarkExampleV2Schema.parse(item));
    expect(v2).toHaveLength(80);
    const v2ById = new Map(v2.map((item) => [item.id, item]));
    for (const original of v1.filter((item) => item.split === "holdout")) {
      const migrated = v2ById.get(original.id)!;
      const { mentionedVariables, ...expectedWithoutLegacyField } = original.expected;
      expect(migrated.input).toBe(original.input);
      expect(migrated.split).toBe(original.split);
      expect(migrated.expected).toEqual({
        ...expectedWithoutLegacyField,
        mentionedExplanatoryVariables: mentionedVariables,
      });
      expect(migrated.acceptableAlternatives).toEqual(original.acceptableAlternatives);
      expect(migrated.rationale).toBe(original.rationale);
    }
    expect(Object.keys(developmentCorrections)).toHaveLength(24);
    expect(Object.keys(developmentCorrections).every((id) => v2ById.get(id)?.split === "development")).toBe(true);
  });

  it("applies the declared uncertainty and unhedged-confounder development corrections", () => {
    const examples = jsonLines("evidence/datasets/belief-benchmark.v2.jsonl").map((item) => beliefBenchmarkExampleV2Schema.parse(item));
    const byId = new Map(examples.map((item) => [item.id, item]));
    expect(byId.get("belief-en-005")?.expected).toMatchObject({
      claimedCause: "campaign",
      causalStrength: "possible",
      reasoningPatterns: ["insufficient_information"],
      mentionedExplanatoryVariables: ["campaign"],
    });
    expect(byId.get("belief-en-009")?.expected.causalStrength).toBe("certain");
    expect(byId.get("belief-es-005")?.expected.reasoningPatterns).toEqual(["insufficient_information"]);
    expect(byId.get("belief-es-009")?.expected.causalStrength).toBe("certain");
  });

  it("validates all transfer sessions and ten replay fixtures", () => {
    expect(jsonLines("evidence/datasets/transfer-benchmark.v1.jsonl").map((item) => transferBenchmarkExampleSchema.parse(item))).toHaveLength(30);
    expect(jsonLines("evidence/replays/session-replays.v1.jsonl").map((item) => sessionReplayFixtureSchema.parse(item))).toHaveLength(10);
  });
});

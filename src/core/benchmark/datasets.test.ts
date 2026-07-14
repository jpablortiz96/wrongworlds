import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { beliefBenchmarkExampleSchema, sessionReplayFixtureSchema, transferBenchmarkExampleSchema } from "./schemas";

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

  it("validates all transfer sessions and ten replay fixtures", () => {
    expect(jsonLines("evidence/datasets/transfer-benchmark.v1.jsonl").map((item) => transferBenchmarkExampleSchema.parse(item))).toHaveLength(30);
    expect(jsonLines("evidence/replays/session-replays.v1.jsonl").map((item) => sessionReplayFixtureSchema.parse(item))).toHaveLength(10);
  });
});

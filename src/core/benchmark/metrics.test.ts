import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { calculateSetMetrics, buildBeliefMetricsV2, percentile, safeRatio } from "./metrics";
import { aiBenchmarkRunV2Schema, beliefBenchmarkExampleV2Schema } from "./schemas";

describe("benchmark metric arithmetic", () => {
  it("calculates precision, recall, and F1 without hiding false positives", () => {
    expect(calculateSetMetrics(["a", "b"], ["a", "c"])).toEqual({
      truePositive: 1, falsePositive: 1, falseNegative: 1, precision: 0.5, recall: 0.5, f1: 0.5,
    });
  });

  it("returns null for undefined zero-denominator ratios", () => {
    expect(safeRatio(0, 0)).toBeNull();
    expect(calculateSetMetrics([], []).precision).toBeNull();
    expect(calculateSetMetrics([], []).recall).toBeNull();
  });

  it("uses nearest-rank percentiles", () => {
    expect(percentile([8, 2, 4, 6], 50)).toBe(4);
    expect(percentile([8, 2, 4, 6], 95)).toBe(8);
    expect(percentile([], 50)).toBeNull();
  });

  it("reports clarified semantic, operational, and stability metrics separately", () => {
    const examples = readFileSync("evidence/datasets/belief-benchmark.v2.jsonl", "utf8")
      .trim().split(/\r?\n/u).map((line) => beliefBenchmarkExampleV2Schema.parse(JSON.parse(line)));
    const run = aiBenchmarkRunV2Schema.parse(JSON.parse(readFileSync("evidence/runs/ai-fixture-contract-v2.json", "utf8")));
    const metrics = buildBeliefMetricsV2(run, examples);
    expect(metrics.overall).toHaveProperty("linguisticConfidenceAcceptableMatch");
    expect(metrics.overall).toHaveProperty("explanatoryVariables");
    expect(metrics.operations).toMatchObject({ invalidOutputRate: 0, timeoutRate: 0, retryRate: 0 });
    expect(metrics.operations.latencyMs).toEqual({ median: 0, p90: 0, p95: 0 });
    expect(metrics.stability).toHaveProperty("structuredLabelStability");
  });
});

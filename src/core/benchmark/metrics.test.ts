import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { calculateSetMetrics, buildBeliefMetricsV2, median, percentile, safeRatio } from "./metrics";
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

  it("uses the conventional numeric median", () => {
    expect(median([])).toBeNull();
    expect(median([7])).toBe(7);
    expect(median([9, 3, 5])).toBe(5);
    expect(median([8, 2, 4, 6])).toBe(5);
    expect(median([1, 2])).toBe(1.5);
    expect(median([3218, 3273, 3775, 3885, 4564, 4634, 4711, 5025, 5324, 6114, 7065, 8111])).toBe(4672.5);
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
    expect(metrics.stability.explicitRepeatedRun.status).toBe("not_applicable");
    expect(metrics.stability.declaredStabilitySet.status).toBe("not_applicable");
  });

  it("calculates repeated-run stability independently from declared stability membership", () => {
    const examples = readFileSync("evidence/datasets/belief-benchmark.v2.jsonl", "utf8")
      .trim().split(/\r?\n/u).map((line) => beliefBenchmarkExampleV2Schema.parse(JSON.parse(line)));
    const run = aiBenchmarkRunV2Schema.parse(JSON.parse(
      readFileSync("evidence/runs/ai-live-20260719T015829469Z-22428.json", "utf8"),
    ));
    const metrics = buildBeliefMetricsV2(run, examples);
    expect(metrics.operations.latencyMs.median).toBe(4672.5);
    expect(metrics.stability.explicitRepeatedRun).toMatchObject({
      status: "computed",
      repeatedExamples: 4,
      attemptedResults: 12,
      successfulResults: 12,
      evaluatedExamples: 4,
      completionRate: 1,
      claimedCauseStability: 1,
      causalStrengthStability: 1,
      explanatoryVariableSetStability: 1,
      reasoningPatternSetStability: 1,
      exactStructuredLabelStability: 1,
    });
    expect(metrics.stability.declaredStabilitySet).toMatchObject({
      status: "not_applicable",
      repeatedExamples: 0,
      attemptedResults: 0,
      completionRate: null,
    });
  });

  it("excludes failed attempts from label agreement and exposes them through completion", () => {
    const examples = readFileSync("evidence/datasets/belief-benchmark.v2.jsonl", "utf8")
      .trim().split(/\r?\n/u).map((line) => beliefBenchmarkExampleV2Schema.parse(JSON.parse(line)));
    const original = aiBenchmarkRunV2Schema.parse(JSON.parse(
      readFileSync("evidence/runs/ai-live-20260719T015829469Z-22428.json", "utf8"),
    ));
    const first = original.results[0];
    if (!first) throw new Error("Expected a benchmark result.");
    const failedFirst = {
      exampleId: first.exampleId,
      repetition: first.repetition,
      status: "error" as const,
      latencyMs: first.latencyMs,
      retryCount: first.retryCount,
      inputHash: first.inputHash,
      validationFailure: "TIMEOUT",
    };
    const run = aiBenchmarkRunV2Schema.parse({ ...original, results: [failedFirst, ...original.results.slice(1)] });
    const metrics = buildBeliefMetricsV2(run, examples);
    expect(metrics.stability.failedAttemptsPolicy).toBe("excluded_from_label_agreement_reported_in_completion_rate");
    expect(metrics.stability.explicitRepeatedRun.completionRate).toBe(11 / 12);
    expect(metrics.stability.explicitRepeatedRun.exactStructuredLabelStability).toBe(1);
  });

  it("compares set fields without order and reports declared-set stability separately", () => {
    const examples = readFileSync("evidence/datasets/belief-benchmark.v2.jsonl", "utf8")
      .trim().split(/\r?\n/u).map((line) => beliefBenchmarkExampleV2Schema.parse(JSON.parse(line)));
    const original = aiBenchmarkRunV2Schema.parse(JSON.parse(
      readFileSync("evidence/runs/ai-fixture-contract-v2.json", "utf8"),
    ));
    const first = original.results[0];
    if (!first?.parsed) throw new Error("Expected a parsed fixture result.");
    const reordered = {
      ...first,
      repetition: 2,
      parsed: {
        ...first.parsed,
        reasoningPatterns: [...first.parsed.reasoningPatterns].reverse(),
        mentionedExplanatoryVariables: [...first.parsed.mentionedExplanatoryVariables].reverse(),
      },
    };
    const run = aiBenchmarkRunV2Schema.parse({
      ...original,
      requestedIds: [first.exampleId],
      repeat: 2,
      maxExamples: 2,
      results: [first, reordered],
    });
    const metrics = buildBeliefMetricsV2(run, examples);
    expect(metrics.stability.explicitRepeatedRun.explanatoryVariableSetStability).toBe(1);
    expect(metrics.stability.explicitRepeatedRun.reasoningPatternSetStability).toBe(1);
    expect(metrics.stability.explicitRepeatedRun.exactStructuredLabelStability).toBe(1);
    expect(metrics.stability.declaredStabilitySet).toMatchObject({
      status: "computed",
      repeatedExamples: 1,
      exactStructuredLabelStability: 1,
    });
  });
});

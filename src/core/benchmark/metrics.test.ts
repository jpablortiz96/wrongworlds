import { describe, expect, it } from "vitest";
import { calculateSetMetrics, percentile, safeRatio } from "./metrics";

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
});

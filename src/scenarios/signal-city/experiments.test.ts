import { describe, expect, it } from "vitest";
import { runSignalCityExperiment } from "./experiments";

describe("Signal City experiment contexts", () => {
  it("forms the curated campaign world from the before frame without duplicating math", () => {
    const comparison = runSignalCityExperiment("isolate-campaign", "before");
    expect(comparison.outcomeDelta).toBe(10);
    expect(comparison.right.state).toEqual({ campaign: "on", festival: "off", district: "inland" });
    expect(comparison.changedFactors).toEqual(["campaign"]);
    expect(comparison.heldConstantFactors).toEqual(["festival", "district"]);
  });

  it("isolates every observed contribution from the same curated baseline", () => {
    expect(runSignalCityExperiment("isolate-festival", "before").outcomeDelta).toBe(40);
    expect(runSignalCityExperiment("compare-district", "before").outcomeDelta).toBe(20);
    expect(runSignalCityExperiment("before-after").outcomeDelta).toBe(70);
  });
});

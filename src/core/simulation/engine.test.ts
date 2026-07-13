import { describe, expect, it } from "vitest";
import { signalCityManifest } from "../../scenarios/signal-city/manifest";
import { canonicalJson } from "./canonical";
import {
  applyIntervention,
  compareFrames,
  compareStates,
  getFrameState,
  observe,
} from "./engine";
import { ManifestValidationError, SimulationError } from "./errors";
import { parseScenarioManifest } from "./manifest-validator";

const validCases = [
  ["off", "off", "inland", 100],
  ["on", "off", "inland", 110],
  ["off", "on", "inland", 140],
  ["on", "on", "inland", 150],
  ["off", "off", "coastal", 120],
  ["on", "off", "coastal", 130],
  ["off", "on", "coastal", 160],
  ["on", "on", "coastal", 170],
] as const;

describe("manifest-driven simulation", () => {
  it("returns byte-equivalent results for the same manifest, seed, and state", () => {
    const state = getFrameState(signalCityManifest, "after");
    const first = observe(signalCityManifest, state);
    const second = observe(signalCityManifest, state);

    expect(canonicalJson(first)).toBe(canonicalJson(second));
  });

  it("produces the expected combined campaign, festival, and coastal outcome", () => {
    const before = observe(signalCityManifest, getFrameState(signalCityManifest, "before"));
    const after = observe(signalCityManifest, getFrameState(signalCityManifest, "after"));
    const temporal = compareFrames(signalCityManifest, "before", "after");

    expect(before.outcome.value).toBe(100);
    expect(after.outcome.value).toBe(170);
    expect(temporal.outcomeDelta).toBe(70);
    expect(temporal.changedFactors).toEqual(["campaign", "festival", "district"]);
    expect(temporal.heldConstantFactors).toEqual([]);
  });

  it.each(validCases)(
    "matches the invariant for campaign=%s festival=%s district=%s",
    (campaign, festival, district, expectedSales) => {
      const result = observe(signalCityManifest, { campaign, festival, district });
      expect(result.outcome.value).toBe(expectedSales);
    },
  );

  it("isolates every factor while naming held constants", () => {
    const after = getFrameState(signalCityManifest, "after");
    const campaign = applyIntervention(signalCityManifest, after, {
      interventionId: "isolate-campaign",
      toLevelId: "off",
    }).comparison;
    const festival = applyIntervention(signalCityManifest, after, {
      interventionId: "isolate-festival",
      toLevelId: "off",
    }).comparison;
    const district = applyIntervention(signalCityManifest, after, {
      interventionId: "compare-district",
      toLevelId: "inland",
    }).comparison;

    expect(campaign.outcomeDelta).toBe(-10);
    expect(campaign.changedFactors).toEqual(["campaign"]);
    expect(campaign.heldConstantFactors).toEqual(["festival", "district"]);
    expect(festival.outcomeDelta).toBe(-40);
    expect(festival.changedFactors).toEqual(["festival"]);
    expect(district.outcomeDelta).toBe(-20);
    expect(district.changedFactors).toEqual(["district"]);
  });

  it("keeps each isolated effect invariant across every frozen context", () => {
    for (const festival of ["off", "on"] as const) {
      for (const district of ["inland", "coastal"] as const) {
        const comparison = compareStates(
          signalCityManifest,
          { campaign: "off", festival, district },
          { campaign: "on", festival, district },
          "controlled",
          "campaign-invariant",
        );
        expect(comparison.outcomeDelta).toBe(10);
      }
    }

    for (const campaign of ["off", "on"] as const) {
      for (const district of ["inland", "coastal"] as const) {
        expect(
          compareStates(
            signalCityManifest,
            { campaign, festival: "off", district },
            { campaign, festival: "on", district },
            "confounder_isolation",
            "festival-invariant",
          ).outcomeDelta,
        ).toBe(40);
      }
      for (const festival of ["off", "on"] as const) {
        expect(
          compareStates(
            signalCityManifest,
            { campaign, festival, district: "inland" },
            { campaign, festival, district: "coastal" },
            "population",
            "district-invariant",
          ).outcomeDelta,
        ).toBe(20);
      }
    }
  });

  it("rejects invalid actions with typed errors", () => {
    expect(() =>
      applyIntervention(signalCityManifest, getFrameState(signalCityManifest, "after"), {
        interventionId: "invented-action",
        toLevelId: "off",
      }),
    ).toThrowError(SimulationError);

    try {
      observe(signalCityManifest, { campaign: "maybe", festival: "on", district: "coastal" });
      throw new Error("Expected state validation to fail.");
    } catch (error) {
      expect(error).toBeInstanceOf(SimulationError);
      expect((error as SimulationError).code).toBe("STATE_INVALID");
    }
  });

  it("runtime-validates manifests before simulation", () => {
    const malformed = { ...signalCityManifest, factors: [] };
    expect(() => parseScenarioManifest(malformed)).toThrowError(ManifestValidationError);
  });
});

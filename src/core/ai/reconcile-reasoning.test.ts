import { describe, expect, it } from "vitest";
import { runSignalCityExperiment } from "../../scenarios/signal-city/experiments";
import { createFixtureBeliefModel } from "./fixture-interpreter";
import { reconcileReasoningChange } from "./reconcile-reasoning";

describe("deterministic reasoning change reconciliation", () => {
  it("supports only claims backed by recorded isolating evidence", () => {
    const initial = createFixtureBeliefModel(
      "The campaign certainly caused the sales increase after launch.",
      "en",
      "initial",
    );
    const revised = createFixtureBeliefModel(
      "The campaign may contribute, while the festival and district are other possible causes.",
      "en",
      "revised",
    );
    const change = reconcileReasoningChange(
      initial,
      revised,
      [runSignalCityExperiment("isolate-campaign")],
      "en",
    );

    expect(change.claimsSupportedByEvidence).toEqual([
      "campaign:supported_by_selected_evidence",
    ]);
    expect(change.claimsNotYetSupported).toContain("festival:not_yet_tested");
    expect(change.claimsNotYetSupported).toContain("district:not_yet_tested");
  });

  it("prevents temporal evidence from producing an isolated-effect false positive", () => {
    const initial = createFixtureBeliefModel("The campaign caused sales after launch.", "en", "initial");
    const revised = createFixtureBeliefModel("The campaign probably caused sales after launch.", "en", "revised");
    const change = reconcileReasoningChange(
      initial,
      revised,
      [runSignalCityExperiment("before-after")],
      "en",
    );
    expect(change.claimsSupportedByEvidence).toEqual([]);
    expect(change.claimsNotYetSupported).toEqual(["campaign:not_yet_tested"]);
  });
});

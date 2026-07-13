import { describe, expect, it } from "vitest";
import { observe } from "../../core/simulation/engine";
import { bloomExperimentIds, runBloomExperiment } from "./experiments";
import { bloomStationManifest } from "./manifest";

describe("Bloom Station transfer manifest", () => {
  it("reproduces the observed 80 to 142 change", () => {
    const before = observe(bloomStationManifest, { irrigation: "off", rainfall: "normal", zone: "outer" });
    const after = observe(bloomStationManifest, { irrigation: "on", rainfall: "wet", zone: "glasshouse" });
    expect([before.outcome.value, after.outcome.value, after.outcome.value - before.outcome.value]).toEqual([80, 142, 62]);
  });

  it("isolates every factor with deterministic comparisons", () => {
    const results = bloomExperimentIds.map(runBloomExperiment);
    expect(results.map((result) => result.outcomeDelta)).toEqual([62, 12, 32, 18]);
    for (const id of bloomExperimentIds) expect(runBloomExperiment(id)).toEqual(runBloomExperiment(id));
  });

  it("satisfies all eight mathematical combinations", () => {
    const values = ["off", "on"].flatMap((irrigation) =>
      ["normal", "wet"].flatMap((rainfall) =>
        ["outer", "glasshouse"].map((zone) =>
          observe(bloomStationManifest, { irrigation, rainfall, zone }).outcome.value,
        ),
      ),
    );
    expect(values).toEqual([80, 98, 112, 130, 92, 110, 124, 142]);
  });
});

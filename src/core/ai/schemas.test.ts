import { describe, expect, it } from "vitest";
import { createFixtureBeliefModel } from "./fixture-interpreter";
import { evaluateMeaningfulExplanation } from "./meaningful-text";
import { beliefModelSchema } from "./schemas";

describe("BeliefModel schemas and deterministic fixtures", () => {
  it("parses English and Spanish explanations", () => {
    const english = createFixtureBeliefModel(
      "The campaign probably caused sales to increase after it launched.", "en", "initial",
    );
    const spanish = createFixtureBeliefModel(
      "La campa\u00f1a probablemente aument\u00f3 las ventas despu\u00e9s de comenzar.", "es", "initial",
    );
    expect(english.claimedCause).toBe("campaign");
    expect(english.causalStrength).toBe("probable");
    expect(spanish.claimedCause).toBe("campaign");
    expect(spanish.language).toBe("es");
    expect(beliefModelSchema.parse(english)).toEqual(english);
    expect(beliefModelSchema.parse(spanish)).toEqual(spanish);
  });

  it("represents ambiguity honestly", () => {
    const model = createFixtureBeliefModel(
      "I do not know; there is not enough information to identify a cause.", "en", "initial",
    );
    expect(model.claimedCause).toBe("unclear");
    expect(model.causalStrength).toBe("unclear");
    expect(model.reasoningPatterns).toContain("insufficient_information");
  });

  it("rejects invalid structured output", () => {
    expect(() => beliefModelSchema.parse({ schemaVersion: "1.0.0" })).toThrow();
  });

  it("rejects trivial revised explanations without requiring exact wording", () => {
    expect(evaluateMeaningfulExplanation("ok").accepted).toBe(false);
    expect(evaluateMeaningfulExplanation("I agree with the evidence now.").accepted).toBe(true);
    expect(evaluateMeaningfulExplanation(
      "Ahora considero varias causas y evidencia controlada.",
    ).accepted).toBe(true);
  });
});

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createFixtureBeliefModel } from "./fixture-interpreter";
import { evaluateMeaningfulExplanation } from "./meaningful-text";
import { beliefModelSchema, beliefModelV1Schema } from "./schemas";

describe("BeliefModel schemas and deterministic fixtures", () => {
  it("parses English and Spanish explanations", () => {
    const english = createFixtureBeliefModel(
      "The campaign probably caused sales to increase after it launched.", "en", "initial",
    );
    const spanish = createFixtureBeliefModel(
      "La campa\u00f1a probablemente aument\u00f3 las ventas despu\u00e9s de comenzar.", "es", "initial",
    );
    expect(english.claimedCause).toBe("campaign");
    expect(english.schemaVersion).toBe("2.0.0");
    expect(english.causalStrength).toBe("probable");
    expect(spanish.claimedCause).toBe("campaign");
    expect(spanish.language).toBe("es");
    expect(beliefModelSchema.parse(english)).toEqual(english);
    expect(beliefModelSchema.parse(spanish)).toEqual(spanish);
  });

  it("keeps stored BeliefModel v1 fixtures valid", () => {
    const fixture = JSON.parse(readFileSync("evidence/ai/fixtures/belief-initial-en.json", "utf8")) as { output: unknown };
    expect(beliefModelV1Schema.parse(fixture.output).schemaVersion).toBe("1.0.0");
  });

  it("excludes the effect from explanatory variables and does not infer absent context", () => {
    const noVariables = createFixtureBeliefModel("There is not enough information.", "en", "initial");
    expect(noVariables.mentionedExplanatoryVariables).toEqual([]);
    expect(() => beliefModelSchema.parse({
      ...noVariables,
      mentionedExplanatoryVariables: ["sales"],
    })).toThrow();
  });

  it("maps clarified uncertainty, confounder, and bilingual confidence wording", () => {
    const uncertain = createFixtureBeliefModel(
      "The campaign may have contributed, but I am uncertain how much.", "en", "initial",
    );
    expect(uncertain.causalStrength).toBe("possible");
    expect(uncertain.reasoningPatterns).toContain("insufficient_information");
    expect(uncertain.reasoningPatterns).not.toContain("single_cause_assumption");
    expect(createFixtureBeliefModel(
      "The festival and district are confounders, so the campaign cannot explain the whole increase by itself.",
      "en", "revised",
    ).causalStrength).toBe("certain");
    expect(createFixtureBeliefModel("The festival probably contributed.", "en", "initial").causalStrength).toBe("probable");
    expect(createFixtureBeliefModel("The district might contribute.", "en", "initial").causalStrength).toBe("possible");
    expect(createFixtureBeliefModel("El festival probablemente contribuyó.", "es", "initial").causalStrength).toBe("probable");
    expect(createFixtureBeliefModel("El distrito podría contribuir.", "es", "initial").causalStrength).toBe("possible");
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

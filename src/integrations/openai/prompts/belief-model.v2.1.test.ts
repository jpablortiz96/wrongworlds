import { describe, expect, it } from "vitest";
import { createFixtureBeliefModel } from "../../../core/ai/fixture-interpreter";
import {
  beliefModelDeveloperPrompt as preservedV2Prompt,
  beliefModelPromptVersion as preservedV2Version,
} from "./belief-model.v2";
import { beliefModelDeveloperPrompt, beliefModelPromptVersion } from "./belief-model.v2.1";

describe("belief-model.v2.1 prompt contract", () => {
  it("preserves v2 and advances only the prompt version", () => {
    expect(preservedV2Version).toBe("belief-model.v2");
    expect(beliefModelPromptVersion).toBe("belief-model.v2.1");
    expect(beliefModelDeveloperPrompt).not.toBe(preservedV2Prompt);
    expect(beliefModelDeveloperPrompt).toContain("BeliefModel@2.0.0");
    expect(beliefModelDeveloperPrompt).toContain("Do not assign insufficient_information merely because");
    expect(beliefModelDeveloperPrompt).toContain("English boundary examples");
    expect(beliefModelDeveloperPrompt).toContain("Spanish boundary examples");
  });

  it.each([
    ["en", "The festival and district are confounders, so the campaign cannot explain the whole increase by itself."],
    ["es", "El festival y el distrito son factores de confusión; la campaña no explica sola todo el aumento."],
  ] as const)("keeps an unhedged %s multiple-contributor claim out of insufficiency", (locale, text) => {
    const model = createFixtureBeliefModel(text, locale, "revised");
    expect(model).toMatchObject({
      claimedCause: "multiple",
      causalStrength: "certain",
      reasoningPatterns: ["confounder_awareness"],
    });
    expect(model.reasoningPatterns).not.toContain("insufficient_information");
  });

  it.each([
    ["en", "The campaign may have contributed, but I am uncertain how much."],
    ["es", "La campaña puede haber contribuido, pero no sé cuánto."],
  ] as const)("retains explicit unknown magnitude as insufficiency in %s", (locale, text) => {
    const model = createFixtureBeliefModel(text, locale, "initial");
    expect(model).toMatchObject({
      claimedCause: "campaign",
      causalStrength: "possible",
    });
    expect(model.reasoningPatterns).toContain("insufficient_information");
  });
});

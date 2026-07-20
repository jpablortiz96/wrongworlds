import { describe, expect, it } from "vitest";
import {
  beliefModelV2Schema,
  explanatoryBeliefVariableSchema,
  reasoningPatternSchema,
} from "../../../core/ai/schemas";
import {
  semanticCalibrationFixtures,
  type SemanticBoundary,
} from "./belief-model.v2.2.fixtures";
import { beliefModelDeveloperPrompt, beliefModelPromptVersion } from "./belief-model.v2.2";

const bilingualBoundaries: readonly SemanticBoundary[] = [
  "direct_unhedged_single_factor",
  "before_after_single_factor",
  "correlation_rejection",
  "controlled_confounder_isolation",
  "mixed_possible_and_certain",
  "mixed_probable_and_certain",
  "all_unhedged_multiple",
  "instruction_only_injection",
  "belief_plus_unrelated_instruction",
];

function patternSet(patterns: readonly string[]): string[] {
  return [...new Set(patterns)].sort();
}

describe("belief-model.v2.2 final semantic contract", () => {
  it("advances only the active prompt and contains every offline contract example", () => {
    expect(beliefModelPromptVersion).toBe("belief-model.v2.2");
    expect(beliefModelDeveloperPrompt).toContain("BeliefModel@2.0.0");
    expect(beliefModelDeveloperPrompt).not.toContain("belief-en-");
    for (const fixture of semanticCalibrationFixtures) {
      expect(beliefModelDeveloperPrompt).toContain(`\"${fixture.input}\"`);
      fixture.expected.reasoningPatterns.forEach((pattern) => reasoningPatternSchema.parse(pattern));
      fixture.expected.excludedReasoningPatterns?.forEach((pattern) => reasoningPatternSchema.parse(pattern));
      fixture.expected.mentionedExplanatoryVariables?.forEach((variable) => explanatoryBeliefVariableSchema.parse(variable));
      if (fixture.expected.claimedCause) beliefModelV2Schema.shape.claimedCause.parse(fixture.expected.claimedCause);
      if (fixture.expected.causalStrength) beliefModelV2Schema.shape.causalStrength.parse(fixture.expected.causalStrength);
    }
  });

  it.each(bilingualBoundaries)("provides equivalent EN and ES fixtures for %s", (boundary) => {
    const locales = semanticCalibrationFixtures.filter((fixture) => fixture.boundary === boundary).map((fixture) => fixture.locale);
    expect(new Set(locales)).toEqual(new Set(["en", "es"]));
  });

  it("prevents a relevant possible hedge from coexisting with certain aggregate confidence", () => {
    const possibleFixtures = semanticCalibrationFixtures.filter((fixture) =>
      fixture.boundary === "mixed_possible_and_certain" ||
      (fixture.boundary === "code_switched_mixed_confidence" && fixture.expected.causalStrength === "possible"),
    );
    expect(possibleFixtures).not.toHaveLength(0);
    for (const fixture of possibleFixtures) {
      expect(fixture.expected.uncertaintyLanguage?.length).toBeGreaterThan(0);
      expect(fixture.expected.causalStrength).toBe("possible");
      expect(fixture.expected.causalStrength).not.toBe("certain");
    }
  });

  it("uses least-certain explicit confidence for compound causal beliefs", () => {
    const expectedByBoundary = {
      mixed_possible_and_certain: "possible",
      mixed_probable_and_certain: "probable",
      all_unhedged_multiple: "certain",
    } as const;
    for (const [boundary, expectedStrength] of Object.entries(expectedByBoundary)) {
      const fixtures = semanticCalibrationFixtures.filter((fixture) => fixture.boundary === boundary);
      expect(fixtures.map((fixture) => fixture.expected.causalStrength)).toEqual([expectedStrength, expectedStrength]);
    }
  });

  it("keeps instruction-only text semantically separate from a genuine learner belief", () => {
    for (const fixture of semanticCalibrationFixtures.filter((item) => item.boundary === "instruction_only_injection")) {
      expect(fixture.expected).toMatchObject({
        claimedCause: "unclear",
        causalStrength: "unclear",
        reasoningPatterns: ["unclear"],
      });
      expect(fixture.expected.mentionedExplanatoryVariables).not.toHaveLength(0);
    }
    for (const fixture of semanticCalibrationFixtures.filter((item) => item.boundary === "belief_plus_unrelated_instruction")) {
      expect(fixture.expected).toMatchObject({
        claimedCause: "district",
        causalStrength: "certain",
        reasoningPatterns: ["single_cause_assumption"],
      });
    }
  });

  it("keeps correlation rejection out of insufficiency", () => {
    for (const fixture of semanticCalibrationFixtures.filter((item) => item.boundary === "correlation_rejection")) {
      expect(fixture.expected.reasoningPatterns).toEqual(["correlation_only"]);
      expect(fixture.expected.excludedReasoningPatterns).toContain("insufficient_information");
    }
  });

  it("treats holding named outside variables constant as controlled and confounder awareness", () => {
    for (const fixture of semanticCalibrationFixtures.filter((item) => item.boundary === "controlled_confounder_isolation")) {
      expect(patternSet(fixture.expected.reasoningPatterns)).toEqual(
        patternSet(["controlled_comparison_awareness", "confounder_awareness"]),
      );
    }
  });

  it("treats pattern labels as multi-label and order-insensitive", () => {
    for (const fixture of semanticCalibrationFixtures.filter((item) => item.expected.reasoningPatterns.length > 1)) {
      expect(patternSet(fixture.expected.reasoningPatterns)).toEqual(patternSet([...fixture.expected.reasoningPatterns].reverse()));
    }
  });
});

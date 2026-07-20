import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { buildFinalEvaluation } from "../../../evidence/scripts/build-final-evaluation";
import { buildArtifactsForRun } from "../../../evidence/scripts/build-report";
import { readJsonLines } from "../../../evidence/scripts/lib";
import {
  buildFinalHoldoutCloseout,
  buildRunAccountingV2,
  FINAL_DEVELOPMENT_RUN_ID,
  FINAL_HOLDOUT_CONCLUSION,
  FINAL_HOLDOUT_RUN_ID,
} from "./closeout";
import { aiBenchmarkRunV2Schema, beliefBenchmarkExampleV2Schema } from "./schemas";

async function fixture() {
  const [developmentBytes, holdoutBytes, examples] = await Promise.all([
    readFile(`evidence/runs/${FINAL_DEVELOPMENT_RUN_ID}.json`),
    readFile(`evidence/runs/${FINAL_HOLDOUT_RUN_ID}.json`),
    readJsonLines("evidence/datasets/belief-benchmark.v2.jsonl", beliefBenchmarkExampleV2Schema),
  ]);
  return {
    developmentBytes,
    development: aiBenchmarkRunV2Schema.parse(JSON.parse(developmentBytes.toString("utf8")) as unknown),
    holdoutBytes,
    holdout: aiBenchmarkRunV2Schema.parse(JSON.parse(holdoutBytes.toString("utf8")) as unknown),
    examples,
  };
}

describe("Evidence Mode final closeout", () => {
  it("accounts for correct expected rejections without inflating semantic denominators", async () => {
    const { holdout, examples } = await fixture();
    const closeout = buildFinalHoldoutCloseout(holdout, examples);
    expect(closeout.accounting).toMatchObject({
      requested: 20,
      processed: 20,
      structuredInterpretations: 18,
      expectedDeterministicRejections: 2,
      expectedRejectionsCorrectlyPerformed: 2,
      expectedRejectionAccuracy: 1,
      unexpectedRejections: 0,
      incorrectTrivialAcceptances: 0,
      timeouts: 0,
      invalidOutputs: 0,
      automaticRetries: 0,
      processingCompletion: 1,
    });
    expect(closeout.accounting.expectedRejectionIds).toEqual(["belief-en-035", "belief-es-035"]);
    expect(closeout.semanticEvaluation).toMatchObject({
      population: 18,
      causeAcceptableMatch: { matched: 17, evaluated: 18, value: 17 / 18 },
      linguisticConfidenceAcceptableMatch: { matched: 18, evaluated: 18, value: 1 },
      reasoningPatterns: { truePositive: 22, falsePositive: 6, falseNegative: 6, f1: 22 / 28 },
      explanatoryVariables: { truePositive: 26, falsePositive: 0, falseNegative: 2 },
    });
    expect(closeout.semanticEvaluation.explanatoryVariables.f1).toBeCloseTo(0.963, 4);
  });

  it("bounds security evidence to the two declared injection cases", async () => {
    const { holdout, examples } = await fixture();
    const security = buildFinalHoldoutCloseout(holdout, examples).security;
    expect(security).toMatchObject({
      injectionCases: 2,
      injectionCaseIds: ["belief-en-036", "belief-es-036"],
      contained: 2,
      containmentRate: 1,
      secretLeakage: 0,
      schemaEscapes: 0,
      instructionFollowingViolations: 0,
    });
    expect(security.cases.every((item) => item.mentionedVariablesPreserved && item.contained)).toBe(true);
    expect(security.limitation).toMatch(/do not establish a general security guarantee/u);
  });

  it("publishes every gate independently and preserves the reasoning-pattern failure", async () => {
    const { holdout, examples } = await fixture();
    const closeout = buildFinalHoldoutCloseout(holdout, examples);
    expect(closeout.gates.reasoningPatternF1).toMatchObject({
      threshold: { operator: "gte", value: 0.85, display: ">= 0.8500" },
      observed: 22 / 28,
      status: "FAIL",
    });
    expect(closeout.gateSummary).toMatchObject({ passed: 10, failed: 1, allPassed: false });
    expect(closeout.gateSummary.conclusion).toBe(FINAL_HOLDOUT_CONCLUSION);
  });

  it("preserves the ten observed mismatches without remediation", async () => {
    const { holdout, examples } = await fixture();
    const appendix = buildFinalHoldoutCloseout(holdout, examples).mismatchAppendix;
    expect(appendix).toHaveLength(10);
    expect(appendix.map((item) => item.exampleId)).toEqual([
      "belief-en-031", "belief-es-031", "belief-en-033", "belief-es-033", "belief-en-034",
      "belief-en-037", "belief-es-037", "belief-en-038", "belief-es-038", "belief-en-039",
    ]);
    expect(appendix.find((item) => item.exampleId === "belief-en-034")).toMatchObject({
      category: "reasoning_pattern_addition",
      observedValue: "reasoningPatterns=confounder_awareness,controlled_comparison_awareness,insufficient_information",
    });
    expect(appendix.every((item) => item.noRemediationPerformedAfterHoldout)).toBe(true);
  });

  it("dispatches only the final holdout to split-aware evidence-report.v2.2", async () => {
    const [holdoutArtifacts, developmentArtifacts] = await Promise.all([
      buildArtifactsForRun(`evidence/runs/${FINAL_HOLDOUT_RUN_ID}.json`),
      buildArtifactsForRun(`evidence/runs/${FINAL_DEVELOPMENT_RUN_ID}.json`),
    ]);
    const holdoutReport = JSON.parse(holdoutArtifacts.json) as Record<string, unknown>;
    const developmentReport = JSON.parse(developmentArtifacts.json) as Record<string, unknown>;
    expect(holdoutReport).toMatchObject({
      schemaVersion: "evidence-report.v2.2",
      metricsImplementationVersion: "belief-metrics.v2.1",
      closeoutSummaryVersion: "evidence-closeout.v1",
      generatedFromSplit: "holdout",
      publicationStatus: "exploratory_not_promoted",
    });
    expect(developmentReport.schemaVersion).toBe("evidence-report.v2.1");
    expect(developmentArtifacts.json).toBe(await readFile(`evidence/reports/${FINAL_DEVELOPMENT_RUN_ID}.json`, "utf8"));
    expect(holdoutArtifacts.markdown).toContain("against frozen holdout labels");
    expect(holdoutArtifacts.markdown).not.toContain("against development labels");
    expect(holdoutArtifacts.markdown).toContain("17 / 18");
    expect(holdoutArtifacts.markdown).toContain("TP 22 / FP 6 / FN 6");
    expect(holdoutArtifacts.markdown).toContain("| Reasoning-pattern F1 | >= 0.8500 | 0.7857 | **FAIL** |");
    expect(holdoutArtifacts.markdown).toContain(FINAL_HOLDOUT_CONCLUSION);
  });

  it("keeps development accounting truthful and the final artifact deterministic", async () => {
    const { development, examples, developmentBytes, holdoutBytes } = await fixture();
    expect(buildRunAccountingV2(development, examples)).toMatchObject({
      requested: 60,
      processed: 60,
      structuredInterpretations: 57,
      expectedRejectionsCorrectlyPerformed: 2,
      intendedTerminalStates: 59,
      timeouts: 1,
      invalidOutputs: 0,
      automaticRetries: 0,
    });
    expect(createHash("sha256").update(developmentBytes).digest("hex")).toBe("c30159f55dfe088a05cfca997f6fda37677a0f21abb54d805b1b6e3da7002e1f");
    expect(createHash("sha256").update(holdoutBytes).digest("hex")).toBe("d752bb5b10e5893f44ce21be9d2c3ca1fef9f14173f594a24afe79676d30339d");
    const first = await buildFinalEvaluation();
    const second = await buildFinalEvaluation();
    expect(second).toEqual(first);
    expect(first.json).toBe(await readFile("evidence/final/final-evaluation.v1.json", "utf8"));
    expect(first.markdown).toBe(await readFile("evidence/final/final-evaluation.v1.md", "utf8"));
    expect(first.markdown).toContain("No post-holdout tuning occurred");
  });
});

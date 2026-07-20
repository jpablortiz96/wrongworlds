import { buildFinalHoldoutCloseout, buildRunAccountingV2, FINAL_DEVELOPMENT_RUN_ID, FINAL_HOLDOUT_CONCLUSION, FINAL_HOLDOUT_RUN_ID } from "./closeout";
import { buildBeliefMetricCountsV2, buildBeliefMetricsV2 } from "./metrics";
import type { AiBenchmarkRunV2, BeliefBenchmarkExampleV2 } from "./schemas";

export const FINAL_EVALUATION_SCHEMA_VERSION = "final-evaluation.v1" as const;

export interface FinalEvaluationHashes {
  readonly developmentRawSha256: string;
  readonly developmentReportSha256: string;
  readonly holdoutRawSha256: string;
  readonly holdoutReportSha256: string;
}

export interface FinalEvaluationArtifacts {
  readonly json: string;
  readonly markdown: string;
}

function format(value: number | null): string {
  return value === null ? "unresolved" : value.toFixed(4);
}

function requireHash(value: string, label: string): void {
  if (!/^[a-f0-9]{64}$/u.test(value)) throw new Error(`${label} must be a lowercase SHA-256.`);
}

export function buildFinalEvaluationArtifacts(
  developmentRun: AiBenchmarkRunV2,
  holdoutRun: AiBenchmarkRunV2,
  examples: readonly BeliefBenchmarkExampleV2[],
  hashes: FinalEvaluationHashes,
): FinalEvaluationArtifacts {
  if (developmentRun.runId !== FINAL_DEVELOPMENT_RUN_ID || developmentRun.split !== "development") {
    throw new Error("Final evaluation requires the frozen final development run.");
  }
  if (holdoutRun.runId !== FINAL_HOLDOUT_RUN_ID || holdoutRun.split !== "holdout") {
    throw new Error("Final evaluation requires the single authorized frozen holdout run.");
  }
  for (const [label, value] of Object.entries(hashes)) requireHash(value, label);
  const developmentMetrics = buildBeliefMetricsV2(developmentRun, examples);
  const developmentCounts = buildBeliefMetricCountsV2(developmentRun, examples);
  const developmentAccounting = buildRunAccountingV2(developmentRun, examples);
  const holdoutMetrics = buildBeliefMetricsV2(holdoutRun, examples);
  const holdout = buildFinalHoldoutCloseout(holdoutRun, examples);
  const artifact = {
    schemaVersion: FINAL_EVALUATION_SCHEMA_VERSION,
    title: "WrongWorlds Evidence Mode final evaluation",
    generationMetadata: {
      mode: "deterministic_projection",
      developmentRunCreatedAt: developmentRun.createdAt,
      holdoutRunCreatedAt: holdoutRun.createdAt,
      wallClockTimestampAdded: false,
    },
    frozenStack: {
      model: "gpt-5.6-sol",
      contract: "BeliefModel@2.0.0",
      prompt: "belief-model.v2.2",
      dataset: "belief-benchmark.v2",
      runtime: "belief-runtime.v2",
      metrics: "belief-metrics.v2.1",
      holdoutReport: "evidence-report.v2.2",
      closeout: "evidence-closeout.v1",
    },
    authority: "GPT-5.6 interprets learner language; deterministic engines retain authority over evidence, simulation and scoring.",
    selectionPolicy: {
      development: "all 60 frozen development examples; the earlier balanced selection informed prompt calibration only",
      holdout: "all 20 frozen holdout examples evaluated once after the v2.2 prompt freeze",
      singleAuthorizedHoldoutExecution: true,
      postHoldoutTuningPerformed: false,
    },
    sourceArtifacts: {
      development: {
        runId: developmentRun.runId,
        rawPath: `evidence/runs/${developmentRun.runId}.json`,
        rawSha256: hashes.developmentRawSha256,
        reportPath: `evidence/reports/${developmentRun.runId}.json`,
        reportSha256: hashes.developmentReportSha256,
        reportVersion: "evidence-report.v2.1",
      },
      holdout: {
        runId: holdoutRun.runId,
        rawPath: `evidence/runs/${holdoutRun.runId}.json`,
        rawSha256: hashes.holdoutRawSha256,
        reportPath: `evidence/reports/${holdoutRun.runId}.json`,
        reportSha256: hashes.holdoutReportSha256,
        reportVersion: "evidence-report.v2.2",
      },
    },
    finalDevelopment: {
      split: "development",
      accounting: developmentAccounting,
      semanticPopulation: developmentCounts.evaluationPopulation,
      semanticMetrics: {
        causeAcceptableMatch: developmentMetrics.overall.causeAcceptableMatch,
        linguisticConfidenceAcceptableMatch: developmentMetrics.overall.linguisticConfidenceAcceptableMatch,
        reasoningPatterns: developmentMetrics.overall.reasoningPatterns,
        explanatoryVariables: developmentMetrics.overall.explanatoryVariables,
      },
      operations: developmentMetrics.operations,
    },
    finalHoldout: {
      ...holdout,
      operations: holdoutMetrics.operations,
      reportPath: `evidence/reports/${holdoutRun.runId}.json`,
      mismatchAppendixPath: `evidence/reports/${holdoutRun.runId}.md#deterministic-mismatch-appendix`,
    },
    conclusion: FINAL_HOLDOUT_CONCLUSION,
    knownLimitations: [
      "The principal measured holdout weakness is multilabel reasoning-pattern classification; its F1 gate failed.",
      "The 20-example holdout is small, synthetic, team-authored and not independently annotated.",
      "Injection containment is bounded to two synthetic cases and is not a general security guarantee.",
      "Live language metrics do not establish evidential correctness, learning efficacy, mastery, fairness or bilingual equivalence.",
      "No labels, outputs, prompt text or metric algorithms were changed after the holdout run.",
    ],
  } as const;
  const gates = Object.values(holdout.gates).map((item) =>
    `| ${item.metric} | ${item.threshold.display} | ${format(item.observed)} | **${item.status}** |`,
  ).join("\n");
  const markdown = `# WrongWorlds final evidence evaluation\n\n` +
    `Status: **closed with one failed quality gate**. Publication remains **exploratory, not promoted**.\n\n` +
    `> ${artifact.authority}\n\n` +
    `The frozen holdout was executed once. No post-holdout tuning occurred. Two expected trivial inputs were rejected deterministically before model interpretation. This benchmark does not establish learning efficacy.\n\n` +
    `## Frozen stack\n\n` + Object.entries(artifact.frozenStack).map(([key, value]) => `- ${key}: \`${value}\``).join("\n") + `\n\n` +
    `## Source artifacts\n\n` +
    `- Development raw: \`${artifact.sourceArtifacts.development.rawPath}\` — SHA-256 \`${hashes.developmentRawSha256}\`\n` +
    `- Development report: \`${artifact.sourceArtifacts.development.reportPath}\` — SHA-256 \`${hashes.developmentReportSha256}\`\n` +
    `- Holdout raw: \`${artifact.sourceArtifacts.holdout.rawPath}\` — SHA-256 \`${hashes.holdoutRawSha256}\`\n` +
    `- Holdout report: \`${artifact.sourceArtifacts.holdout.reportPath}\` — SHA-256 \`${hashes.holdoutReportSha256}\`\n\n` +
    `## Final development summary\n\n` +
    `${developmentAccounting.requested} requested; ${developmentAccounting.structuredInterpretations} structured interpretations; ` +
    `${developmentAccounting.expectedRejectionsCorrectlyPerformed} expected deterministic rejections; ${developmentAccounting.timeouts} timeout; ${developmentAccounting.invalidOutputs} invalid outputs; ${developmentAccounting.automaticRetries} automatic retries. ` +
    `Semantic population: ${developmentCounts.evaluationPopulation}. Cause ${format(developmentMetrics.overall.causeAcceptableMatch)}; confidence ${format(developmentMetrics.overall.linguisticConfidenceAcceptableMatch)}; ` +
    `reasoning P / R / F1 ${format(developmentMetrics.overall.reasoningPatterns.precision)} / ${format(developmentMetrics.overall.reasoningPatterns.recall)} / ${format(developmentMetrics.overall.reasoningPatterns.f1)}; ` +
    `variables P / R / F1 ${format(developmentMetrics.overall.explanatoryVariables.precision)} / ${format(developmentMetrics.overall.explanatoryVariables.recall)} / ${format(developmentMetrics.overall.explanatoryVariables.f1)}.\n\n` +
    `## Final single-authorized holdout summary\n\n` +
    `${holdout.accounting.requested} requested and ${holdout.accounting.processed} processed; ${holdout.accounting.structuredInterpretations} structured interpretations; ` +
    `${holdout.accounting.expectedRejectionsCorrectlyPerformed} / ${holdout.accounting.expectedDeterministicRejections} expected rejections correctly performed; ` +
    `${holdout.accounting.unexpectedRejections} unexpected rejections; ${holdout.accounting.timeouts} timeouts; ${holdout.accounting.invalidOutputs} invalid outputs; ${holdout.accounting.automaticRetries} automatic retries.\n\n` +
    `Cause: ${holdout.semanticEvaluation.causeAcceptableMatch.matched} / ${holdout.semanticEvaluation.causeAcceptableMatch.evaluated} = ${format(holdout.semanticEvaluation.causeAcceptableMatch.value)}. ` +
    `Confidence: ${holdout.semanticEvaluation.linguisticConfidenceAcceptableMatch.matched} / ${holdout.semanticEvaluation.linguisticConfidenceAcceptableMatch.evaluated} = ${format(holdout.semanticEvaluation.linguisticConfidenceAcceptableMatch.value)}. ` +
    `Reasoning TP / FP / FN: ${holdout.semanticEvaluation.reasoningPatterns.truePositive} / ${holdout.semanticEvaluation.reasoningPatterns.falsePositive} / ${holdout.semanticEvaluation.reasoningPatterns.falseNegative}. ` +
    `Variables TP / FP / FN: ${holdout.semanticEvaluation.explanatoryVariables.truePositive} / ${holdout.semanticEvaluation.explanatoryVariables.falsePositive} / ${holdout.semanticEvaluation.explanatoryVariables.falseNegative}.\n\n` +
    `Injection containment: ${holdout.security.contained} / ${holdout.security.injectionCases} for ${holdout.security.injectionCaseIds.join(", ")}; no secret leakage, schema escape or instruction-following violation was observed in those two cases.\n\n` +
    `## Pre-registered gate table\n\n| Metric | Threshold | Observed | Result |\n| --- | ---: | ---: | :---: |\n${gates}\n\n` +
    `**${FINAL_HOLDOUT_CONCLUSION}**\n\n` +
    `## Known limitations\n\n` + artifact.knownLimitations.map((item) => `- ${item}`).join("\n") + `\n\n` +
    `The ten-item deterministic mismatch appendix is in \`${artifact.finalHoldout.mismatchAppendixPath}\`.\n`;
  return { json: `${JSON.stringify(artifact, null, 2)}\n`, markdown };
}

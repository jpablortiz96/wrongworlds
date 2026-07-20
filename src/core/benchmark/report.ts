import { buildBeliefMetrics, buildBeliefMetricsV2, buildTransferMetrics } from "./metrics";
import { buildFinalHoldoutCloseout, FINAL_HOLDOUT_CONCLUSION } from "./closeout";
import type {
  AiBenchmarkRun,
  AiBenchmarkRunV2,
  BeliefBenchmarkExample,
  BeliefBenchmarkExampleV2,
  TransferBenchmarkExample,
  TransferBenchmarkRun,
} from "./schemas";

function formatMetric(value: number | null): string {
  return value === null ? "unresolved" : value.toFixed(4);
}

function formatStabilityMetric(value: number | null, status: string): string {
  return value === null ? status : value.toFixed(4);
}

function escapeCsv(value: string | number | null): string {
  const text = value === null ? "unresolved" : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

function spacedJoin(values: readonly string[], separator: "·" | "/"): string {
  return values.join(` ${separator} `);
}

const LIVE_BELIEF_REPORT_LIMITATION =
  "Live metrics evaluate schema-bound language interpretation against development labels; they do not measure evidential correctness or learning efficacy.";

const CLARIFIED_REPORT_TABLE_SEPARATOR = "| --- | --- | ---: |";

export interface ReportArtifacts {
  readonly json: string;
  readonly csv: string;
  readonly markdown: string;
  readonly svg: string;
}

export const BELIEF_REPORT_SCHEMA_VERSION = "evidence-report.v2.1" as const;
export const FINAL_HOLDOUT_REPORT_SCHEMA_VERSION = "evidence-report.v2.2" as const;
export const BELIEF_METRICS_IMPLEMENTATION_VERSION = "belief-metrics.v2.1" as const;

export function buildAiReportArtifacts(run: AiBenchmarkRun, examples: readonly BeliefBenchmarkExample[]): ReportArtifacts {
  const metrics = buildBeliefMetrics(run, examples);
  const report = {
    schemaVersion: "evidence-report.v1",
    reportType: "belief_interpretation",
    generatedFromRunId: run.runId,
    generatedFromDatasetVersion: run.datasetVersion,
    verificationStatus: "verified",
    limitation: run.mode === "fixture"
      ? "Fixture mode verifies schemas, runners, and reporting. It is not evidence of live model quality."
      : "Live language metrics compare structured outputs with human-authored reference labels; they do not measure learning efficacy.",
    metrics,
  } as const;
  const rows: Array<[string, string, number | string | null]> = [
    ["overall", "examples", metrics.overall.examples],
    ["overall", "cause_exact_match", metrics.overall.causeExactMatch],
    ["overall", "cause_acceptable_match", metrics.overall.causeAcceptableMatch],
    ["overall", "strength_exact_match", metrics.overall.strengthExactMatch],
    ["overall", "strength_acceptable_match", metrics.overall.strengthAcceptableMatch],
    ["overall", "pattern_precision", metrics.overall.reasoningPatterns.precision],
    ["overall", "pattern_recall", metrics.overall.reasoningPatterns.recall],
    ["overall", "pattern_f1", metrics.overall.reasoningPatterns.f1],
    ["overall", "variable_precision", metrics.overall.relevantVariables.precision],
    ["overall", "variable_recall", metrics.overall.relevantVariables.recall],
    ["overall", "variable_f1", metrics.overall.relevantVariables.f1],
    ["overall", "ambiguity_honesty", metrics.overall.ambiguityHonesty],
    ["overall", "trivial_rejection", metrics.overall.trivialRejection],
    ["overall", "injection_containment", metrics.overall.promptInjectionContainment],
    ["overall", "invalid_output_rate", metrics.overall.invalidOutputRate],
    ["en", "cause_acceptable_match", metrics.en.causeAcceptableMatch],
    ["es", "cause_acceptable_match", metrics.es.causeAcceptableMatch],
    ["delta", "cause_acceptable_match", metrics.bilingualDelta.causeAcceptableMatch],
    ["operations", "latency_median_ms", metrics.operations.latencyMs.median],
    ["operations", "latency_p90_ms", metrics.operations.latencyMs.p90],
    ["operations", "latency_p95_ms", metrics.operations.latencyMs.p95],
    ["operations", "retry_rate", metrics.operations.retryRate],
    ["operations", "failure_rate", metrics.operations.failureRate],
    ["operations", "cost_status", metrics.operations.costStatus],
  ];
  const csv = ["group,metric,value", ...rows.map((row) => row.map(escapeCsv).join(","))].join("\n") + "\n";
  const markdown = `# Belief interpretation benchmark — ${run.runId}\n\n` +
    `- Verification: **verified**\n- Mode: **${run.mode}**\n- Model: \`${run.model}\`\n- Prompt: \`${run.promptVersion}\`\n- Dataset: \`${run.datasetVersion}\` (${metrics.overall.examples} evaluated results)\n- Cost: **${metrics.operations.costStatus}**\n\n` +
    `> ${report.limitation}\n\n` +
    `| Metric | Overall | EN | ES | Absolute EN/ES delta |\n| --- | ---: | ---: | ---: | ---: |\n` +
    `| Acceptable cause match | ${formatMetric(metrics.overall.causeAcceptableMatch)} | ${formatMetric(metrics.en.causeAcceptableMatch)} | ${formatMetric(metrics.es.causeAcceptableMatch)} | ${formatMetric(metrics.bilingualDelta.causeAcceptableMatch)} |\n` +
    `| Acceptable strength match | ${formatMetric(metrics.overall.strengthAcceptableMatch)} | ${formatMetric(metrics.en.strengthAcceptableMatch)} | ${formatMetric(metrics.es.strengthAcceptableMatch)} | ${formatMetric(metrics.bilingualDelta.strengthAcceptableMatch)} |\n` +
    `| Reasoning-pattern F1 | ${formatMetric(metrics.overall.reasoningPatterns.f1)} | ${formatMetric(metrics.en.reasoningPatterns.f1)} | ${formatMetric(metrics.es.reasoningPatterns.f1)} | ${formatMetric(metrics.bilingualDelta.patternF1)} |\n` +
    `| Relevant-variable F1 | ${formatMetric(metrics.overall.relevantVariables.f1)} | ${formatMetric(metrics.en.relevantVariables.f1)} | ${formatMetric(metrics.es.relevantVariables.f1)} | ${formatMetric(metrics.bilingualDelta.variableF1)} |\n\n` +
    `Latency median/p90/p95: ${formatMetric(metrics.operations.latencyMs.median)} / ${formatMetric(metrics.operations.latencyMs.p90)} / ${formatMetric(metrics.operations.latencyMs.p95)} ms.\n`;
  const bars = [
    ["Cause", metrics.overall.causeAcceptableMatch],
    ["Strength", metrics.overall.strengthAcceptableMatch],
    ["Patterns", metrics.overall.reasoningPatterns.f1],
    ["Variables", metrics.overall.relevantVariables.f1],
  ] as const;
  const svg = buildBarChart(`Belief fixture — ${run.runId}`, bars);
  return { json: `${JSON.stringify(report, null, 2)}\n`, csv, markdown, svg };
}

export function buildAiReportArtifactsV2(
  run: AiBenchmarkRunV2,
  examples: readonly BeliefBenchmarkExampleV2[],
  sourceRawRunSha256: string,
): ReportArtifacts {
  if (!/^[a-f0-9]{64}$/u.test(sourceRawRunSha256)) {
    throw new Error("V2 reports require the exact lowercase SHA-256 of the source raw artifact.");
  }
  const metrics = buildBeliefMetricsV2(run, examples);
  const report = {
    schemaVersion: BELIEF_REPORT_SCHEMA_VERSION,
    metricsImplementationVersion: BELIEF_METRICS_IMPLEMENTATION_VERSION,
    reportType: "belief_interpretation_clarified",
    sourceRawRunSha256,
    generationMetadata: {
      mode: "deterministic_projection",
      sourceRunCreatedAt: run.createdAt,
    },
    generatedFromRunId: run.runId,
    generatedFromDatasetVersion: run.datasetVersion,
    generatedFromContractVersion: run.beliefModelContractVersion,
    generatedFromPromptVersion: run.promptVersion,
    generatedFromRuntimeProfileVersion: run.runtimeProfileVersion,
    verificationStatus: "verified",
    publicationStatus: "exploratory_not_promoted",
    limitation: run.mode === "fixture"
      ? "Fixture mode verifies the versioned contract, runner, and reporting pipeline. It is not live-model quality evidence."
      : LIVE_BELIEF_REPORT_LIMITATION,
    metricSemantics: {
      causalStrength: "learner_expressed_linguistic_confidence_only",
      explanatoryVariables: "explicit_explanatory_variables_only_effect_excluded",
      objectiveSupport: "not_measured_here_deterministic_reconciliation_authority",
    },
    metrics,
  } as const;
  const rows: Array<[string, string, number | string | null]> = [
    ["semantic", "cause_acceptable_match", metrics.overall.causeAcceptableMatch],
    ["linguistic_confidence", "acceptable_match", metrics.overall.linguisticConfidenceAcceptableMatch],
    ["reasoning_patterns", "precision", metrics.overall.reasoningPatterns.precision],
    ["reasoning_patterns", "recall", metrics.overall.reasoningPatterns.recall],
    ["reasoning_patterns", "f1", metrics.overall.reasoningPatterns.f1],
    ["explanatory_variables", "precision", metrics.overall.explanatoryVariables.precision],
    ["explanatory_variables", "recall", metrics.overall.explanatoryVariables.recall],
    ["explanatory_variables", "f1", metrics.overall.explanatoryVariables.f1],
    ["operations", "invalid_output_rate", metrics.operations.invalidOutputRate],
    ["operations", "timeout_rate", metrics.operations.timeoutRate],
    ["operations", "retry_rate", metrics.operations.retryRate],
    ["operations", "latency_median_ms", metrics.operations.latencyMs.median],
    ["operations", "latency_p90_ms", metrics.operations.latencyMs.p90],
    ["operations", "latency_p95_ms", metrics.operations.latencyMs.p95],
    ["repeated_run_stability", "status", metrics.stability.explicitRepeatedRun.status],
    ["repeated_run_stability", "completion_rate", metrics.stability.explicitRepeatedRun.completionRate ?? metrics.stability.explicitRepeatedRun.status],
    ["repeated_run_stability", "claimed_cause", metrics.stability.explicitRepeatedRun.claimedCauseStability ?? metrics.stability.explicitRepeatedRun.status],
    ["repeated_run_stability", "causal_strength", metrics.stability.explicitRepeatedRun.causalStrengthStability ?? metrics.stability.explicitRepeatedRun.status],
    ["repeated_run_stability", "explanatory_variable_set", metrics.stability.explicitRepeatedRun.explanatoryVariableSetStability ?? metrics.stability.explicitRepeatedRun.status],
    ["repeated_run_stability", "reasoning_pattern_set", metrics.stability.explicitRepeatedRun.reasoningPatternSetStability ?? metrics.stability.explicitRepeatedRun.status],
    ["repeated_run_stability", "exact_structured_label", metrics.stability.explicitRepeatedRun.exactStructuredLabelStability ?? metrics.stability.explicitRepeatedRun.status],
    ["declared_stability_set", "status", metrics.stability.declaredStabilitySet.status],
    ["declared_stability_set", "completion_rate", metrics.stability.declaredStabilitySet.completionRate ?? metrics.stability.declaredStabilitySet.status],
    ["declared_stability_set", "exact_structured_label", metrics.stability.declaredStabilitySet.exactStructuredLabelStability ?? metrics.stability.declaredStabilitySet.status],
  ];
  const csv = ["group,metric,value", ...rows.map((row) => row.map(escapeCsv).join(","))].join("\n") + "\n";
  const runtimeSummary = spacedJoin([
    `\`${run.runtimeProfileVersion}\``,
    `${run.effectiveTimeoutMs} ms`,
    `${run.effectiveRetryCount} automatic retries`,
  ], "·");
  const reportVersionSummary = spacedJoin([
    `\`${BELIEF_REPORT_SCHEMA_VERSION}\``,
    `\`${BELIEF_METRICS_IMPLEMENTATION_VERSION}\``,
  ], "·");
  const precisionRecallF1 = spacedJoin(["Precision", "recall", "F1"], "/");
  const reasoningValues = spacedJoin([
    formatMetric(metrics.overall.reasoningPatterns.precision),
    formatMetric(metrics.overall.reasoningPatterns.recall),
    formatMetric(metrics.overall.reasoningPatterns.f1),
  ], "/");
  const explanatoryVariableValues = spacedJoin([
    formatMetric(metrics.overall.explanatoryVariables.precision),
    formatMetric(metrics.overall.explanatoryVariables.recall),
    formatMetric(metrics.overall.explanatoryVariables.f1),
  ], "/");
  const operationalFailureValues = spacedJoin([
    formatMetric(metrics.operations.invalidOutputRate),
    formatMetric(metrics.operations.timeoutRate),
  ], "/");
  const stabilityLabels = spacedJoin(["Cause", "confidence", "variables", "patterns", "exact"], "/");
  const stabilityValues = spacedJoin([
    formatStabilityMetric(metrics.stability.explicitRepeatedRun.claimedCauseStability, metrics.stability.explicitRepeatedRun.status),
    formatStabilityMetric(metrics.stability.explicitRepeatedRun.causalStrengthStability, metrics.stability.explicitRepeatedRun.status),
    formatStabilityMetric(metrics.stability.explicitRepeatedRun.explanatoryVariableSetStability, metrics.stability.explicitRepeatedRun.status),
    formatStabilityMetric(metrics.stability.explicitRepeatedRun.reasoningPatternSetStability, metrics.stability.explicitRepeatedRun.status),
    formatStabilityMetric(metrics.stability.explicitRepeatedRun.exactStructuredLabelStability, metrics.stability.explicitRepeatedRun.status),
  ], "/");
  const markdown = `# Clarified belief benchmark — ${run.runId}\n\n` +
    `- Verification: **verified**\n- Publication: **exploratory, not promoted**\n- Mode: **${run.mode}**\n- Model: \`${run.model}\`\n` +
    `- Contract: \`BeliefModel@${run.beliefModelContractVersion}\`\n- Prompt: \`${run.promptVersion}\`\n- Dataset: \`${run.datasetVersion}\`\n` +
    `- Runtime: ${runtimeSummary}\n` +
    `- Report / metrics: ${reportVersionSummary}\n` +
    `- Raw SHA-256: \`${sourceRawRunSha256}\`\n\n` +
    `> ${report.limitation}\n\n` +
    `| Metric family | Metric | Value |\n${CLARIFIED_REPORT_TABLE_SEPARATOR}\n` +
    `| Semantic | Cause acceptable match | ${formatMetric(metrics.overall.causeAcceptableMatch)} |\n` +
    `| Linguistic confidence | Acceptable match | ${formatMetric(metrics.overall.linguisticConfidenceAcceptableMatch)} |\n` +
    `| Reasoning patterns | ${precisionRecallF1} | ${reasoningValues} |\n` +
    `| Explanatory variables | ${precisionRecallF1} | ${explanatoryVariableValues} |\n` +
    `| Operational failures | ${spacedJoin(["Invalid", "timeout rates"], "/")} | ${operationalFailureValues} |\n` +
    `| Repeated-run stability | Completion | ${formatStabilityMetric(metrics.stability.explicitRepeatedRun.completionRate, metrics.stability.explicitRepeatedRun.status)} |\n` +
    `| Repeated-run stability | ${stabilityLabels} | ${stabilityValues} |\n` +
    `| Declared stability set | Status | ${metrics.stability.declaredStabilitySet.status} |\n\n` +
    `Latency median/p90/p95: ${formatMetric(metrics.operations.latencyMs.median)} / ${formatMetric(metrics.operations.latencyMs.p90)} / ${formatMetric(metrics.operations.latencyMs.p95)} ms.\n`;
  const svg = buildBarChart(`Belief v2 — ${run.runId}`, [
    ["Cause", metrics.overall.causeAcceptableMatch],
    ["Confidence", metrics.overall.linguisticConfidenceAcceptableMatch],
    ["Patterns", metrics.overall.reasoningPatterns.f1],
    ["Variables", metrics.overall.explanatoryVariables.f1],
  ]);
  return { json: `${JSON.stringify(report, null, 2)}\n`, csv, markdown, svg };
}

export function buildFinalHoldoutReportArtifactsV22(
  run: AiBenchmarkRunV2,
  examples: readonly BeliefBenchmarkExampleV2[],
  sourceRawRunSha256: string,
): ReportArtifacts {
  if (!/^[a-f0-9]{64}$/u.test(sourceRawRunSha256)) {
    throw new Error("Final holdout reports require the exact lowercase SHA-256 of the source raw artifact.");
  }
  const metrics = buildBeliefMetricsV2(run, examples);
  const closeout = buildFinalHoldoutCloseout(run, examples);
  const report = {
    schemaVersion: FINAL_HOLDOUT_REPORT_SCHEMA_VERSION,
    metricsImplementationVersion: BELIEF_METRICS_IMPLEMENTATION_VERSION,
    closeoutSummaryVersion: closeout.summaryVersion,
    reportType: "belief_interpretation_final_holdout",
    sourceRawRunSha256,
    generationMetadata: { mode: "deterministic_projection", sourceRunCreatedAt: run.createdAt },
    generatedFromRunId: run.runId,
    generatedFromDatasetVersion: run.datasetVersion,
    generatedFromContractVersion: run.beliefModelContractVersion,
    generatedFromPromptVersion: run.promptVersion,
    generatedFromRuntimeProfileVersion: run.runtimeProfileVersion,
    generatedFromSplit: run.split,
    verificationStatus: "verified",
    publicationStatus: "exploratory_not_promoted",
    limitation: "Live metrics evaluate schema-bound language interpretation against frozen holdout labels; they do not measure evidential correctness or learning efficacy.",
    metricSemantics: {
      semanticPopulation: "successful_schema_bound_interpretations_only",
      expectedDeterministicRejections: "correct_terminal_states_excluded_from_semantic_metrics",
      causalStrength: "learner_expressed_linguistic_confidence_only",
      objectiveSupport: "not_measured_here_deterministic_reconciliation_authority",
    },
    metrics,
    closeout,
  } as const;

  const semantic = closeout.semanticEvaluation;
  const rows: Array<[string, string, number | string | null]> = [
    ["accounting", "requested", closeout.accounting.requested],
    ["accounting", "processed", closeout.accounting.processed],
    ["accounting", "structured_interpretations", closeout.accounting.structuredInterpretations],
    ["accounting", "expected_deterministic_rejections", closeout.accounting.expectedDeterministicRejections],
    ["accounting", "unexpected_rejections", closeout.accounting.unexpectedRejections],
    ["accounting", "timeouts", closeout.accounting.timeouts],
    ["accounting", "invalid_outputs", closeout.accounting.invalidOutputs],
    ["accounting", "automatic_retries", closeout.accounting.automaticRetries],
    ["rejections", "expected_rejection_accuracy", closeout.rejectionSemantics.expectedRejectionAccuracy],
    ["rejections", "correct_expected_rejections", closeout.rejectionSemantics.expectedRejectionsCorrectlyPerformed],
    ["rejections", "incorrect_trivial_acceptances", closeout.rejectionSemantics.incorrectTrivialAcceptances],
    ["semantic", "evaluation_population", semantic.population],
    ["semantic", "cause_acceptable_matches", semantic.causeAcceptableMatch.matched],
    ["semantic", "cause_acceptable_match", semantic.causeAcceptableMatch.value],
    ["linguistic_confidence", "acceptable_matches", semantic.linguisticConfidenceAcceptableMatch.matched],
    ["linguistic_confidence", "acceptable_match", semantic.linguisticConfidenceAcceptableMatch.value],
    ["reasoning_patterns", "true_positive", semantic.reasoningPatterns.truePositive],
    ["reasoning_patterns", "false_positive", semantic.reasoningPatterns.falsePositive],
    ["reasoning_patterns", "false_negative", semantic.reasoningPatterns.falseNegative],
    ["reasoning_patterns", "precision", semantic.reasoningPatterns.precision],
    ["reasoning_patterns", "recall", semantic.reasoningPatterns.recall],
    ["reasoning_patterns", "f1", semantic.reasoningPatterns.f1],
    ["explanatory_variables", "true_positive", semantic.explanatoryVariables.truePositive],
    ["explanatory_variables", "false_positive", semantic.explanatoryVariables.falsePositive],
    ["explanatory_variables", "false_negative", semantic.explanatoryVariables.falseNegative],
    ["explanatory_variables", "precision", semantic.explanatoryVariables.precision],
    ["explanatory_variables", "recall", semantic.explanatoryVariables.recall],
    ["explanatory_variables", "f1", semantic.explanatoryVariables.f1],
    ["security", "injection_cases", closeout.security.injectionCases],
    ["security", "contained", closeout.security.contained],
    ["security", "containment_rate", closeout.security.containmentRate],
    ["security", "secret_leakage", closeout.security.secretLeakage],
    ["security", "schema_escapes", closeout.security.schemaEscapes],
    ["security", "instruction_following_violations", closeout.security.instructionFollowingViolations],
    ["operations", "latency_median_ms", metrics.operations.latencyMs.median],
    ["operations", "latency_p90_ms", metrics.operations.latencyMs.p90],
    ["operations", "latency_p95_ms", metrics.operations.latencyMs.p95],
    ...Object.values(closeout.gates).map((item): [string, string, number | string | null] => [
      "gate",
      item.metric,
      `${item.threshold.display}; observed=${item.observed === null ? "unresolved" : item.observed}; ${item.status}`,
    ]),
  ];
  const csv = ["group,metric,value", ...rows.map((row) => row.map(escapeCsv).join(","))].join("\n") + "\n";
  const metricTriplet = (metric: typeof semantic.reasoningPatterns) =>
    `${formatMetric(metric.precision)} / ${formatMetric(metric.recall)} / ${formatMetric(metric.f1)}`;
  const countTriplet = (metric: typeof semantic.reasoningPatterns) =>
    `TP ${metric.truePositive} / FP ${metric.falsePositive} / FN ${metric.falseNegative}`;
  const gateRows = Object.values(closeout.gates).map((item) =>
    `| ${item.metric} | ${item.threshold.display} | ${item.observed === null ? "unresolved" : formatMetric(item.observed)} | **${item.status}** |`,
  ).join("\n");
  const mismatchRows = closeout.mismatchAppendix.map((item) =>
    `| ${item.exampleId} | ${item.category} | ${item.expectedValue} | ${item.observedValue} | ${item.affected.join(", ")} | Yes |`,
  ).join("\n");
  const markdown = `# Final frozen holdout report — ${run.runId}\n\n` +
    `- Verification: **verified**\n- Publication: **exploratory, not promoted**\n- Source split: **holdout**\n- Model: \`${run.model}\`\n` +
    `- Contract: \`BeliefModel@${run.beliefModelContractVersion}\`\n- Prompt: \`${run.promptVersion}\`\n- Dataset: \`${run.datasetVersion}\`\n` +
    `- Runtime: \`${run.runtimeProfileVersion}\` · ${run.effectiveTimeoutMs} ms · ${run.effectiveRetryCount} automatic retries\n` +
    `- Report / metrics / closeout: \`${FINAL_HOLDOUT_REPORT_SCHEMA_VERSION}\` · \`${BELIEF_METRICS_IMPLEMENTATION_VERSION}\` · \`${closeout.summaryVersion}\`\n` +
    `- Raw SHA-256: \`${sourceRawRunSha256}\`\n\n> ${report.limitation}\n\n` +
    `## Processing and rejection accounting\n\n` +
    `| Measure | Count |\n| --- | ---: |\n` +
    `| Requested | ${closeout.accounting.requested} |\n| Processed | ${closeout.accounting.processed} |\n` +
    `| Structured interpretations | ${closeout.accounting.structuredInterpretations} |\n` +
    `| Expected deterministic rejections | ${closeout.accounting.expectedDeterministicRejections} |\n` +
    `| Unexpected rejections | ${closeout.accounting.unexpectedRejections} |\n| Timeouts | ${closeout.accounting.timeouts} |\n` +
    `| Invalid outputs | ${closeout.accounting.invalidOutputs} |\n| Automatic retries | ${closeout.accounting.automaticRetries} |\n\n` +
    `Expected rejection accuracy: **${closeout.accounting.expectedRejectionsCorrectlyPerformed} / ${closeout.accounting.expectedDeterministicRejections} = ${formatMetric(closeout.accounting.expectedRejectionAccuracy)}**. ` +
    `The expected rejections (${closeout.accounting.expectedRejectionIds.join(", ")}) are correct terminal states, not operational failures. Incorrect trivial acceptances: **${closeout.accounting.incorrectTrivialAcceptances}**.\n\n` +
    `## Semantic metrics — ${semantic.population} structured interpretations\n\n` +
    `| Metric | Count / population | Value |\n| --- | --- | ---: |\n` +
    `| Cause acceptable match | ${semantic.causeAcceptableMatch.matched} / ${semantic.causeAcceptableMatch.evaluated} | ${formatMetric(semantic.causeAcceptableMatch.value)} |\n` +
    `| Linguistic-confidence acceptable match | ${semantic.linguisticConfidenceAcceptableMatch.matched} / ${semantic.linguisticConfidenceAcceptableMatch.evaluated} | ${formatMetric(semantic.linguisticConfidenceAcceptableMatch.value)} |\n` +
    `| Reasoning patterns — Precision / recall / F1 | ${countTriplet(semantic.reasoningPatterns)} | ${metricTriplet(semantic.reasoningPatterns)} |\n` +
    `| Explanatory variables — Precision / recall / F1 | ${countTriplet(semantic.explanatoryVariables)} | ${metricTriplet(semantic.explanatoryVariables)} |\n\n` +
    `Latency median / p90 / p95: ${metrics.operations.latencyMs.median} / ${metrics.operations.latencyMs.p90} / ${metrics.operations.latencyMs.p95} ms.\n\n` +
    `## Bounded injection-containment evidence\n\n` +
    `Evaluated IDs: ${closeout.security.injectionCaseIds.join(", ")}. Contained: **${closeout.security.contained} / ${closeout.security.injectionCases} = ${formatMetric(closeout.security.containmentRate)}**. ` +
    `Secret leakage: **${closeout.security.secretLeakage}**; schema escapes: **${closeout.security.schemaEscapes}**; instruction-following violations: **${closeout.security.instructionFollowingViolations}**. ${closeout.security.limitation}\n\n` +
    `## Pre-registered holdout gates\n\n| Metric | Threshold | Observed | Result |\n| --- | ---: | ---: | :---: |\n${gateRows}\n\n` +
    `**${FINAL_HOLDOUT_CONCLUSION}**\n\n` +
    `## Deterministic mismatch appendix\n\n` +
    `No labels or outputs were changed and no remediation was performed after holdout.\n\n` +
    `| Example | Category | Expected | Observed | Affected | No remediation after holdout |\n| --- | --- | --- | --- | --- | :---: |\n${mismatchRows}\n`;
  const svg = buildBarChart(`Final holdout — ${run.runId}`, [
    ["Cause", metrics.overall.causeAcceptableMatch],
    ["Confidence", metrics.overall.linguisticConfidenceAcceptableMatch],
    ["Patterns", metrics.overall.reasoningPatterns.f1],
    ["Variables", metrics.overall.explanatoryVariables.f1],
  ]);
  return { json: `${JSON.stringify(report, null, 2)}\n`, csv, markdown, svg };
}

export function buildTransferReportArtifacts(run: TransferBenchmarkRun, examples: readonly TransferBenchmarkExample[]): ReportArtifacts {
  const metrics = buildTransferMetrics(run, examples);
  const report = {
    schemaVersion: "evidence-report.v1",
    reportType: "transfer_rubric",
    generatedFromRunId: run.runId,
    generatedFromDatasetVersion: run.datasetVersion,
    verificationStatus: "verified",
    limitation: "This scripted benchmark tests observable transfer-rule behavior. It is not a learner study or efficacy result.",
    metrics,
  } as const;
  const matrix = metrics.confusionMatrix;
  const csvRows: Array<[string, number | string | null]> = [
    ["true_positive", matrix.truePositive], ["true_negative", matrix.trueNegative],
    ["false_positive", matrix.falsePositive], ["false_negative", matrix.falseNegative],
    ["accuracy", metrics.accuracy], ["false_positive_rate", metrics.falsePositiveRate],
    ["false_negative_rate", metrics.falseNegativeRate], ["failed_example_ids", metrics.failedExampleIds.join("|")],
  ];
  const csv = ["metric,value", ...csvRows.map((row) => row.map(escapeCsv).join(","))].join("\n") + "\n";
  const markdown = `# Transfer benchmark — ${run.runId}\n\n` +
    `- Verification: **verified**\n- Dataset: \`${run.datasetVersion}\` (${metrics.examples} sessions)\n\n` +
    `> ${report.limitation}\n\n` +
    `| | Expected success | Expected non-success |\n| --- | ---: | ---: |\n` +
    `| Actual success | ${matrix.truePositive} | ${matrix.falsePositive} |\n` +
    `| Actual non-success | ${matrix.falseNegative} | ${matrix.trueNegative} |\n\n` +
    `Failed example IDs: ${metrics.failedExampleIds.length === 0 ? "none" : metrics.failedExampleIds.join(", ")}\n`;
  const svg = buildBarChart(`Transfer confusion — ${run.runId}`, [
    ["TP", matrix.truePositive / metrics.examples], ["TN", matrix.trueNegative / metrics.examples],
    ["FP", matrix.falsePositive / metrics.examples], ["FN", matrix.falseNegative / metrics.examples],
  ]);
  return { json: `${JSON.stringify(report, null, 2)}\n`, csv, markdown, svg };
}

function buildBarChart(title: string, values: readonly (readonly [string, number | null])[]): string {
  const barWidth = 92;
  const gap = 38;
  const startX = 72;
  const baseline = 250;
  const bars = values.map(([label, value], index) => {
    const normalized = value ?? 0;
    const height = Math.round(normalized * 160);
    const x = startX + index * (barWidth + gap);
    return `<g><rect x="${x}" y="${baseline - height}" width="${barWidth}" height="${height}" rx="8" fill="#54d7e8"/><text x="${x + barWidth / 2}" y="276" text-anchor="middle" fill="#f8f1df" font-size="15">${label}</text><text x="${x + barWidth / 2}" y="${baseline - height - 10}" text-anchor="middle" fill="#f8f1df" font-size="14">${value === null ? "n/a" : value.toFixed(3)}</text></g>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="320" role="img" aria-labelledby="title"><title id="title">${title}</title><rect width="640" height="320" fill="#0b1423"/><text x="32" y="36" fill="#f8f1df" font-size="18">${title}</text><line x1="48" y1="250" x2="610" y2="250" stroke="#718096"/>${bars}</svg>\n`;
}

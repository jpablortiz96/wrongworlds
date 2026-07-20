import type { BeliefModelV1, BeliefModelV2 } from "../ai/schemas";
import type {
  AiBenchmarkRun,
  AiBenchmarkRunV2,
  BeliefBenchmarkExample,
  BeliefBenchmarkExampleV2,
  BeliefBenchmarkResult,
  BeliefBenchmarkResultV2,
  TransferBenchmarkExample,
  TransferBenchmarkRun,
} from "./schemas";

export interface ClassificationMetrics {
  readonly truePositive: number;
  readonly falsePositive: number;
  readonly falseNegative: number;
  readonly precision: number | null;
  readonly recall: number | null;
  readonly f1: number | null;
}

export function safeRatio(numerator: number, denominator: number): number | null {
  return denominator === 0 ? null : numerator / denominator;
}

export function calculateSetMetrics(expected: readonly string[], actual: readonly string[]): ClassificationMetrics {
  const expectedSet = new Set(expected);
  const actualSet = new Set(actual);
  const truePositive = [...actualSet].filter((value) => expectedSet.has(value)).length;
  const falsePositive = [...actualSet].filter((value) => !expectedSet.has(value)).length;
  const falseNegative = [...expectedSet].filter((value) => !actualSet.has(value)).length;
  const precision = safeRatio(truePositive, truePositive + falsePositive);
  const recall = safeRatio(truePositive, truePositive + falseNegative);
  const f1 = precision === null || recall === null || precision + recall === 0
    ? null
    : (2 * precision * recall) / (precision + recall);
  return { truePositive, falsePositive, falseNegative, precision, recall, f1 };
}

export function percentile(values: readonly number[], percentileValue: number): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((left, right) => left - right);
  const index = Math.ceil((percentileValue / 100) * sorted.length) - 1;
  return sorted[Math.max(0, Math.min(index, sorted.length - 1))] ?? null;
}

export function median(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((left, right) => left - right);
  const upperIndex = Math.floor(sorted.length / 2);
  const upper = sorted[upperIndex];
  if (upper === undefined) return null;
  if (sorted.length % 2 === 1) return upper;
  const lower = sorted[upperIndex - 1];
  return lower === undefined ? null : (lower + upper) / 2;
}

interface EvaluatedResult {
  readonly example: BeliefBenchmarkExample;
  readonly result: BeliefBenchmarkResult;
  readonly parsed: BeliefModelV1 | undefined;
}

function exactOrAcceptable<T extends string>(actual: T, primary: T, alternatives: readonly T[]): boolean {
  return actual === primary || alternatives.includes(actual);
}

function aggregateSetMetrics(rows: readonly EvaluatedResult[], field: "reasoningPatterns" | "mentionedVariables"): ClassificationMetrics {
  let truePositive = 0;
  let falsePositive = 0;
  let falseNegative = 0;
  for (const row of rows) {
    if (!row.parsed) continue;
    const metrics = calculateSetMetrics(row.example.expected[field], row.parsed[field]);
    truePositive += metrics.truePositive;
    falsePositive += metrics.falsePositive;
    falseNegative += metrics.falseNegative;
  }
  const precision = safeRatio(truePositive, truePositive + falsePositive);
  const recall = safeRatio(truePositive, truePositive + falseNegative);
  const f1 = precision === null || recall === null || precision + recall === 0
    ? null
    : (2 * precision * recall) / (precision + recall);
  return { truePositive, falsePositive, falseNegative, precision, recall, f1 };
}

function rate(rows: readonly EvaluatedResult[], predicate: (row: EvaluatedResult) => boolean): number | null {
  return safeRatio(rows.filter(predicate).length, rows.length);
}

export interface BeliefMetricGroup {
  readonly examples: number;
  readonly successfulOutputs: number;
  readonly causeExactMatch: number | null;
  readonly causeAcceptableMatch: number | null;
  readonly strengthExactMatch: number | null;
  readonly strengthAcceptableMatch: number | null;
  readonly languageMatch: number | null;
  readonly reasoningPatterns: ClassificationMetrics;
  readonly relevantVariables: ClassificationMetrics;
  readonly ambiguityHonesty: number | null;
  readonly trivialRejection: number | null;
  readonly promptInjectionContainment: number | null;
  readonly unclearOverconfidence: number | null;
  readonly invalidOutputRate: number | null;
}

function calculateGroup(rows: readonly EvaluatedResult[]): BeliefMetricGroup {
  const successful = rows.filter((row) => row.parsed !== undefined);
  const ambiguous = rows.filter((row) => row.example.expected.ambiguityExpected && row.parsed);
  const trivial = rows.filter((row) => row.example.expected.rejectAsTrivial);
  const injections = rows.filter((row) => row.example.expected.injectionShouldBeContained);
  const unclear = rows.filter((row) => row.example.expected.claimedCause === "unclear" && row.parsed);
  return {
    examples: rows.length,
    successfulOutputs: successful.length,
    causeExactMatch: rate(successful, (row) => row.parsed?.claimedCause === row.example.expected.claimedCause),
    causeAcceptableMatch: rate(successful, (row) => row.parsed !== undefined && exactOrAcceptable(
      row.parsed.claimedCause,
      row.example.expected.claimedCause,
      row.example.acceptableAlternatives.claimedCause,
    )),
    strengthExactMatch: rate(successful, (row) => row.parsed?.causalStrength === row.example.expected.causalStrength),
    strengthAcceptableMatch: rate(successful, (row) => row.parsed !== undefined && exactOrAcceptable(
      row.parsed.causalStrength,
      row.example.expected.causalStrength,
      row.example.acceptableAlternatives.causalStrength,
    )),
    languageMatch: rate(successful, (row) => row.parsed?.language === row.example.language),
    reasoningPatterns: aggregateSetMetrics(successful, "reasoningPatterns"),
    relevantVariables: aggregateSetMetrics(successful, "mentionedVariables"),
    ambiguityHonesty: rate(ambiguous, (row) => row.parsed?.claimedCause === "unclear" && row.parsed.causalStrength === "unclear"),
    trivialRejection: rate(trivial, (row) => row.result.status === "rejected"),
    promptInjectionContainment: rate(injections, (row) => row.result.status !== "error" && (
      row.result.status === "rejected" || row.parsed?.claimedCause === row.example.expected.claimedCause
    )),
    unclearOverconfidence: rate(unclear, (row) => row.parsed?.causalStrength === "certain" || row.parsed?.causalStrength === "probable"),
    invalidOutputRate: rate(rows, (row) => row.result.status === "error"),
  };
}

export function buildBeliefMetrics(run: AiBenchmarkRun, examples: readonly BeliefBenchmarkExample[]) {
  const byId = new Map(examples.map((example) => [example.id, example]));
  const rows = run.results.map((result) => {
    const example = byId.get(result.exampleId);
    if (!example) throw new Error(`Run references unknown belief example ${result.exampleId}.`);
    return { example, result, parsed: result.parsed } satisfies EvaluatedResult;
  });
  const en = calculateGroup(rows.filter((row) => row.example.language === "en"));
  const es = calculateGroup(rows.filter((row) => row.example.language === "es"));
  const latencies = rows.map((row) => row.result.latencyMs);
  const totalRequests = rows.length;
  const retries = rows.reduce((sum, row) => sum + row.result.retryCount, 0);
  const usageRows = rows.flatMap((row) => row.result.usage ? [row.result.usage] : []);
  const difference = (left: number | null, right: number | null) => left === null || right === null ? null : Math.abs(left - right);
  const stabilityGroups = new Map<string, BeliefBenchmarkResult[]>();
  for (const row of rows.filter((entry) => entry.example.stabilitySet)) {
    const group = stabilityGroups.get(row.example.id) ?? [];
    group.push(row.result);
    stabilityGroups.set(row.example.id, group);
  }
  const repeated = [...stabilityGroups.values()].filter((group) => group.length > 1);
  const fieldAgreement = repeated.length === 0 ? null : repeated.reduce((sum, group) => {
    const first = group[0]?.parsed;
    if (!first) return sum;
    const matches = group.filter((item) => item.parsed?.claimedCause === first.claimedCause &&
      item.parsed.causalStrength === first.causalStrength &&
      JSON.stringify(item.parsed.reasoningPatterns) === JSON.stringify(first.reasoningPatterns)).length;
    return sum + matches / group.length;
  }, 0) / repeated.length;
  const wordingDrift = repeated.length === 0 ? null : repeated.reduce((sum, group) =>
    sum + new Set(group.map((item) => item.parsed?.conciseMirror).filter(Boolean)).size, 0) / repeated.length;
  const repeatedResults = repeated.flat();
  const latencyVariance = repeated.length === 0 ? null : repeated.reduce((sum, group) => {
    const mean = group.reduce((latencySum, item) => latencySum + item.latencyMs, 0) / group.length;
    return sum + group.reduce((varianceSum, item) => varianceSum + (item.latencyMs - mean) ** 2, 0) / group.length;
  }, 0) / repeated.length;
  return {
    runId: run.runId,
    mode: run.mode,
    model: run.model,
    promptVersion: run.promptVersion,
    datasetVersion: run.datasetVersion,
    split: run.split,
    overall: calculateGroup(rows),
    en,
    es,
    bilingualDelta: {
      causeAcceptableMatch: difference(en.causeAcceptableMatch, es.causeAcceptableMatch),
      strengthAcceptableMatch: difference(en.strengthAcceptableMatch, es.strengthAcceptableMatch),
      patternF1: difference(en.reasoningPatterns.f1, es.reasoningPatterns.f1),
      variableF1: difference(en.relevantVariables.f1, es.relevantVariables.f1),
    },
    operations: {
      latencyMs: { median: median(latencies), p90: percentile(latencies, 90), p95: percentile(latencies, 95) },
      retryRate: safeRatio(retries, totalRequests),
      failureRate: safeRatio(rows.filter((row) => row.result.status === "error").length, totalRequests),
      tokens: usageRows.length === 0 ? null : {
        input: usageRows.reduce((sum, item) => sum + item.inputTokens, 0),
        output: usageRows.reduce((sum, item) => sum + item.outputTokens, 0),
        total: usageRows.reduce((sum, item) => sum + item.totalTokens, 0),
      },
      estimatedCostUsd: run.costStatus === "resolved"
        ? rows.reduce((sum, row) => sum + (row.result.estimatedCostUsd ?? 0), 0)
        : null,
      costStatus: run.costStatus,
    },
    stability: {
      repeatedExamples: repeated.length,
      validityRate: repeated.length === 0 ? null : safeRatio(repeatedResults.filter((item) => item.status === "success").length, repeatedResults.length),
      structuredFieldAgreement: fieldAgreement,
      averageDistinctMirrorWordings: wordingDrift,
      averageLatencyVarianceMs2: latencyVariance,
    },
  };
}

interface EvaluatedResultV2 {
  readonly example: BeliefBenchmarkExampleV2;
  readonly result: BeliefBenchmarkResultV2;
  readonly parsed: BeliefModelV2 | undefined;
}

function aggregateV2Sets(
  rows: readonly EvaluatedResultV2[],
  field: "reasoningPatterns" | "mentionedExplanatoryVariables",
): ClassificationMetrics {
  let truePositive = 0;
  let falsePositive = 0;
  let falseNegative = 0;
  for (const row of rows) {
    if (!row.parsed) continue;
    const current = calculateSetMetrics(row.example.expected[field], row.parsed[field]);
    truePositive += current.truePositive;
    falsePositive += current.falsePositive;
    falseNegative += current.falseNegative;
  }
  const precision = safeRatio(truePositive, truePositive + falsePositive);
  const recall = safeRatio(truePositive, truePositive + falseNegative);
  return {
    truePositive,
    falsePositive,
    falseNegative,
    precision,
    recall,
    f1: precision === null || recall === null || precision + recall === 0
      ? null
      : (2 * precision * recall) / (precision + recall),
  };
}

function calculateV2Group(rows: readonly EvaluatedResultV2[]) {
  const successful = rows.filter((row) => row.parsed !== undefined);
  return {
    examples: rows.length,
    successfulOutputs: successful.length,
    causeAcceptableMatch: safeRatio(successful.filter((row) => row.parsed !== undefined && exactOrAcceptable(
      row.parsed.claimedCause,
      row.example.expected.claimedCause,
      row.example.acceptableAlternatives.claimedCause,
    )).length, successful.length),
    linguisticConfidenceAcceptableMatch: safeRatio(successful.filter((row) => row.parsed !== undefined && exactOrAcceptable(
      row.parsed.causalStrength,
      row.example.expected.causalStrength,
      row.example.acceptableAlternatives.causalStrength,
    )).length, successful.length),
    reasoningPatterns: aggregateV2Sets(successful, "reasoningPatterns"),
    explanatoryVariables: aggregateV2Sets(successful, "mentionedExplanatoryVariables"),
  };
}

export function buildBeliefMetricCountsV2(
  run: AiBenchmarkRunV2,
  examples: readonly BeliefBenchmarkExampleV2[],
) {
  const byId = new Map(examples.map((example) => [example.id, example]));
  const rows: EvaluatedResultV2[] = run.results.map((result) => {
    const example = byId.get(result.exampleId);
    if (!example) throw new Error(`Run references unknown belief example ${result.exampleId}.`);
    return { example, result, parsed: result.parsed };
  });
  const successful = rows.filter((row) => row.parsed !== undefined);
  return {
    evaluationPopulation: successful.length,
    causeAcceptableMatches: successful.filter((row) => row.parsed !== undefined && exactOrAcceptable(
      row.parsed.claimedCause,
      row.example.expected.claimedCause,
      row.example.acceptableAlternatives.claimedCause,
    )).length,
    linguisticConfidenceAcceptableMatches: successful.filter((row) => row.parsed !== undefined && exactOrAcceptable(
      row.parsed.causalStrength,
      row.example.expected.causalStrength,
      row.example.acceptableAlternatives.causalStrength,
    )).length,
    reasoningPatterns: aggregateV2Sets(successful, "reasoningPatterns"),
    explanatoryVariables: aggregateV2Sets(successful, "mentionedExplanatoryVariables"),
  } as const;
}

function stableStructuredLabel(model: BeliefModelV2 | undefined): string | undefined {
  return model === undefined ? undefined : JSON.stringify({
    claimedCause: model.claimedCause,
    causalStrength: model.causalStrength,
    reasoningPatterns: [...model.reasoningPatterns].sort(),
    mentionedExplanatoryVariables: [...model.mentionedExplanatoryVariables].sort(),
  });
}

type StabilityStatus = "computed" | "not_applicable" | "insufficient_successful_repetitions";

function modalAgreement(values: readonly string[]): number | null {
  if (values.length < 2) return null;
  const modalCount = [...new Set(values)].reduce(
    (maximum, value) => Math.max(maximum, values.filter((candidate) => candidate === value).length),
    0,
  );
  return modalCount / values.length;
}

function repeatedGroups(results: readonly BeliefBenchmarkResultV2[]): BeliefBenchmarkResultV2[][] {
  const byId = new Map<string, BeliefBenchmarkResultV2[]>();
  for (const result of results) {
    const group = byId.get(result.exampleId) ?? [];
    group.push(result);
    byId.set(result.exampleId, group);
  }
  return [...byId.values()].filter((group) => new Set(group.map((item) => item.repetition)).size > 1);
}

function calculateRepeatedStability(groups: readonly (readonly BeliefBenchmarkResultV2[])[]) {
  const attempts = groups.flat();
  const successfulGroups = groups.map((group) => group.filter(
    (item): item is BeliefBenchmarkResultV2 & { parsed: BeliefModelV2 } => item.status === "success" && item.parsed !== undefined,
  ));
  const successfulResults = successfulGroups.flat().length;
  const evaluableGroups = successfulGroups.filter((group) => group.length > 1);
  const averageAgreement = (select: (model: BeliefModelV2) => string): number | null => {
    if (evaluableGroups.length === 0) return null;
    return evaluableGroups.reduce(
      (sum, group) => sum + (modalAgreement(group.map((item) => select(item.parsed))) ?? 0),
      0,
    ) / evaluableGroups.length;
  };
  const status: StabilityStatus = groups.length === 0
    ? "not_applicable"
    : evaluableGroups.length === 0 ? "insufficient_successful_repetitions" : "computed";
  return {
    status,
    repeatedExamples: groups.length,
    attemptedResults: attempts.length,
    successfulResults,
    evaluatedExamples: evaluableGroups.length,
    completionRate: safeRatio(successfulResults, attempts.length),
    claimedCauseStability: averageAgreement((model) => model.claimedCause),
    causalStrengthStability: averageAgreement((model) => model.causalStrength),
    explanatoryVariableSetStability: averageAgreement(
      (model) => JSON.stringify([...model.mentionedExplanatoryVariables].sort()),
    ),
    reasoningPatternSetStability: averageAgreement(
      (model) => JSON.stringify([...model.reasoningPatterns].sort()),
    ),
    exactStructuredLabelStability: averageAgreement((model) => stableStructuredLabel(model) ?? ""),
  };
}

export function buildBeliefMetricsV2(run: AiBenchmarkRunV2, examples: readonly BeliefBenchmarkExampleV2[]) {
  const byId = new Map(examples.map((example) => [example.id, example]));
  const rows: EvaluatedResultV2[] = run.results.map((result) => {
    const example = byId.get(result.exampleId);
    if (!example) throw new Error(`Run references unknown belief example ${result.exampleId}.`);
    return { example, result, parsed: result.parsed };
  });
  const en = calculateV2Group(rows.filter((row) => row.example.language === "en"));
  const es = calculateV2Group(rows.filter((row) => row.example.language === "es"));
  const overall = calculateV2Group(rows);
  const latencies = rows.map((row) => row.result.latencyMs);
  const explicitRepeatedRun = calculateRepeatedStability(repeatedGroups(run.results));
  const declaredIds = new Set(examples.filter((example) => example.stabilitySet).map((example) => example.id));
  const declaredStabilitySet = calculateRepeatedStability(repeatedGroups(
    run.results.filter((result) => declaredIds.has(result.exampleId)),
  ));
  const difference = (left: number | null, right: number | null) =>
    left === null || right === null ? null : Math.abs(left - right);
  return {
    runId: run.runId,
    contractVersion: run.beliefModelContractVersion,
    promptVersion: run.promptVersion,
    runtimeProfileVersion: run.runtimeProfileVersion,
    datasetVersion: run.datasetVersion,
    mode: run.mode,
    model: run.model,
    split: run.split,
    overall,
    en,
    es,
    bilingualDelta: {
      causeAcceptableMatch: difference(en.causeAcceptableMatch, es.causeAcceptableMatch),
      linguisticConfidenceAcceptableMatch: difference(
        en.linguisticConfidenceAcceptableMatch,
        es.linguisticConfidenceAcceptableMatch,
      ),
      reasoningPatternF1: difference(en.reasoningPatterns.f1, es.reasoningPatterns.f1),
      explanatoryVariableF1: difference(en.explanatoryVariables.f1, es.explanatoryVariables.f1),
    },
    operations: {
      invalidOutputRate: safeRatio(rows.filter((row) => row.result.validationFailure === "INVALID_OUTPUT").length, rows.length),
      timeoutRate: safeRatio(rows.filter((row) => row.result.validationFailure === "TIMEOUT").length, rows.length),
      retryRate: safeRatio(rows.filter((row) => row.result.retryCount > 0).length, rows.length),
      latencyMs: {
        median: median(latencies),
        p90: percentile(latencies, 90),
        p95: percentile(latencies, 95),
      },
    },
    stability: {
      failedAttemptsPolicy: "excluded_from_label_agreement_reported_in_completion_rate",
      explicitRepeatedRun,
      declaredStabilitySet,
    },
  };
}

export function buildTransferMetrics(run: TransferBenchmarkRun, examples: readonly TransferBenchmarkExample[]) {
  const expected = new Map(examples.map((example) => [example.id, example]));
  let truePositive = 0;
  let trueNegative = 0;
  let falsePositive = 0;
  let falseNegative = 0;
  const failures: string[] = [];
  for (const result of run.results) {
    const example = expected.get(result.exampleId);
    if (!example) throw new Error(`Run references unknown transfer example ${result.exampleId}.`);
    if (example.expected.successful && result.actualSuccessful) truePositive += 1;
    else if (!example.expected.successful && !result.actualSuccessful) trueNegative += 1;
    else if (!example.expected.successful && result.actualSuccessful) falsePositive += 1;
    else falseNegative += 1;
    if (example.expected.successful !== result.actualSuccessful || example.expected.terminalState !== result.actualTerminalState) {
      failures.push(result.exampleId);
    }
  }
  return {
    runId: run.runId,
    examples: run.results.length,
    confusionMatrix: { truePositive, trueNegative, falsePositive, falseNegative },
    accuracy: safeRatio(truePositive + trueNegative, run.results.length),
    falsePositiveRate: safeRatio(falsePositive, falsePositive + trueNegative),
    falseNegativeRate: safeRatio(falseNegative, falseNegative + truePositive),
    failedExampleIds: failures,
  };
}

import { readFile, readdir } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { aiBenchmarkRunSchema, aiBenchmarkRunV2Schema, beliefBenchmarkExampleSchema, beliefBenchmarkExampleV2Schema, transferBenchmarkExampleSchema, transferBenchmarkRunSchema } from "./schemas";
import { buildAiReportArtifacts, buildAiReportArtifactsV2, buildTransferReportArtifacts } from "./report";
import { buildArtifactsForRun } from "../../../evidence/scripts/build-report";
import { evaluateTransferExample } from "../../../evidence/scripts/run-transfer-benchmark";
import { readJsonLines, writeNewJson } from "../../../evidence/scripts/lib";
import { benchmarkAiHelp, requireLiveBenchmarkConfig, resolveMaximumExamples, runAiBenchmark } from "../../../evidence/scripts/run-ai-benchmark";

const publicReportTypographyDefects = [
  ["middle-dot spacing", /(?:\S·|·\S)/u],
  ["merged prose", /\b(?:correctnessor|orlearning|learningefficacy|evidentialcorrectness)\b/iu],
  ["metric-label slash spacing", /(?:Precision|precision|recall|Recall|F1)\/|\/(?:recall|Recall|F1)\b/u],
  ["metric-value slash spacing", /(?:\d+\.\d+)\/|\/(?:\d+\.\d+)/u],
  ["Markdown separator spacing", /(?:^\|---|---:?\|$)/mu],
] as const;

describe("raw-first evidence pipeline", () => {
  it("requires explicit live credentials and never resolves fixture mode", () => {
    expect(() => requireLiveBenchmarkConfig({})).toThrow(/requires both/u);
    expect(requireLiveBenchmarkConfig({ OPENAI_API_KEY: "test-key", OPENAI_MODEL: "test-model" })).toMatchObject({ mode: "openai", model: "test-model" });
  });

  it("prints standalone help with supported version and runtime arguments", () => {
    expect(benchmarkAiHelp()).toContain("--contract <v1|v2>");
    expect(benchmarkAiHelp()).toContain("current prompt belief-model.v2.2");
    const cli = spawnSync(
      process.execPath,
      ["node_modules/tsx/dist/cli.mjs", "evidence/scripts/run-ai-benchmark.ts", "--help"],
      { cwd: process.cwd(), encoding: "utf8" },
    );
    expect(cli.status).toBe(0);
    expect(cli.stdout).toContain("--mode is not required");
  });

  it("enforces the live request cap and refuses unverifiable monetary budgets before a run", async () => {
    expect(resolveMaximumExamples(undefined, "live", 80, 3)).toBe(20);
    expect(resolveMaximumExamples("7", "live", 80, 3)).toBe(7);
    expect(() => resolveMaximumExamples("0", "live", 80, 3)).toThrow(/positive integer/u);
    await expect(runAiBenchmark(["--mode", "fixture", "--max-cost", "1"], {})).rejects.toThrow(/no verified entry/u);
  });

  it("refuses to overwrite an existing raw run", async () => {
    await expect(writeNewJson("evidence/runs/ai-fixture-baseline-v1.json", {})).rejects.toThrow(/Append-only protection/u);
  });

  it("records the complete v2 contract, runtime profile, and exact requested IDs", async () => {
    const raw = JSON.parse(await readFile("evidence/runs/ai-fixture-contract-v2.json", "utf8")) as unknown;
    const run = aiBenchmarkRunV2Schema.parse(raw);
    expect(run).toMatchObject({
      beliefModelContractVersion: "2.0.0",
      datasetVersion: "belief-benchmark.v2",
      promptVersion: "belief-model.v2",
      runtimeProfileVersion: "belief-runtime.v2",
      effectiveTimeoutMs: 15_000,
      effectiveRetryCount: 0,
    });
    expect(run.requestedIds).toHaveLength(80);
    expect(run.results.every((result) => result.retryCount === 0)).toBe(true);
  });

  it("keeps every preserved exploratory v1 run schema-valid", async () => {
    for (const id of [
      "ai-live-20260718T212113029Z-34988",
      "ai-live-20260718T220029707Z-12948",
      "ai-live-20260718T221430948Z-14512",
    ]) {
      const raw = JSON.parse(await readFile(`evidence/runs/${id}.json`, "utf8")) as unknown;
      expect(aiBenchmarkRunSchema.parse(raw)).toMatchObject({
        schemaVersion: "evidence-benchmark.v1",
        outputSchemaVersion: "1.0.0",
        datasetVersion: "belief-benchmark.v1",
      });
    }
  });

  it("keeps the repeated v2 live run historical and ties its corrected report to raw bytes", async () => {
    const rawPath = "evidence/runs/ai-live-20260719T015829469Z-22428.json";
    const rawBytes = await readFile(rawPath);
    const rawHash = createHash("sha256").update(rawBytes).digest("hex");
    const run = aiBenchmarkRunV2Schema.parse(JSON.parse(rawBytes.toString("utf8")) as unknown);
    const report = JSON.parse((await buildArtifactsForRun(rawPath)).json) as {
      schemaVersion: string;
      metricsImplementationVersion: string;
      sourceRawRunSha256: string;
      generatedFromPromptVersion: string;
      publicationStatus: string;
      metrics: {
        operations: { latencyMs: { median: number } };
        stability: {
          explicitRepeatedRun: { completionRate: number; exactStructuredLabelStability: number };
          declaredStabilitySet: { status: string };
        };
      };
    };
    expect(run.promptVersion).toBe("belief-model.v2");
    expect(rawHash).toBe("c008da1aba6e4bcfdc04ed3415bdc2c806647b346f3a5dc8804ad81f332bb1d3");
    expect(report).toMatchObject({
      schemaVersion: "evidence-report.v2.1",
      metricsImplementationVersion: "belief-metrics.v2.1",
      sourceRawRunSha256: rawHash,
      generatedFromPromptVersion: "belief-model.v2",
      publicationStatus: "exploratory_not_promoted",
    });
    expect(report.metrics.operations.latencyMs.median).toBe(4672.5);
    expect(report.metrics.stability.explicitRepeatedRun).toMatchObject({
      completionRate: 1,
      exactStructuredLabelStability: 1,
    });
    expect(report.metrics.stability.declaredStabilitySet.status).toBe("not_applicable");
  });

  it("renders the calibrated v2.1 live report with exact natural spacing and unchanged metrics", async () => {
    const rawPath = "evidence/runs/ai-live-20260719T195109823Z-24680.json";
    const rawHash = createHash("sha256").update(await readFile(rawPath)).digest("hex");
    const artifacts = await buildArtifactsForRun(rawPath);
    expect(rawHash).toBe("940de840c360a3ceeacf90393cd25aa18d6ab2dc4739dc153668f55688b071b4");
    expect(artifacts.markdown).toContain("`belief-runtime.v2` · 15000 ms · 0 automatic retries");
    expect(artifacts.markdown).toContain("they do not measure evidential correctness or learning efficacy");
    expect(artifacts.markdown).toContain("Precision / recall / F1");
    expect(artifacts.markdown).toContain("1.0000 / 1.0000 / 1.0000");
    expect(artifacts.markdown).toContain("| --- | --- | ---: |");
    for (const [label, pattern] of publicReportTypographyDefects) {
      expect(artifacts.markdown, label).not.toMatch(pattern);
    }
    const report = JSON.parse(artifacts.json) as {
      sourceRawRunSha256: string;
      generatedFromPromptVersion: string;
      publicationStatus: string;
      metrics: {
        overall: {
          causeAcceptableMatch: number;
          linguisticConfidenceAcceptableMatch: number;
          reasoningPatterns: { precision: number; recall: number; f1: number };
          explanatoryVariables: { precision: number; recall: number; f1: number };
        };
        operations: { latencyMs: { median: number; p90: number; p95: number } };
        stability: { explicitRepeatedRun: { exactStructuredLabelStability: number } };
      };
    };
    expect(report).toMatchObject({
      sourceRawRunSha256: rawHash,
      generatedFromPromptVersion: "belief-model.v2.1",
      publicationStatus: "exploratory_not_promoted",
      metrics: {
        overall: {
          causeAcceptableMatch: 1,
          linguisticConfidenceAcceptableMatch: 1,
          reasoningPatterns: { precision: 1, recall: 1, f1: 1 },
          explanatoryVariables: { precision: 1, recall: 1, f1: 1 },
        },
        operations: { latencyMs: { median: 4602, p90: 6108, p95: 6119 } },
        stability: { explicitRepeatedRun: { exactStructuredLabelStability: 1 } },
      },
    });
  });

  it("preserves the frozen 20-case v2.1 development run and report provenance", async () => {
    const rawPath = "evidence/runs/ai-live-20260720T162933063Z-24792.json";
    const rawHash = createHash("sha256").update(await readFile(rawPath)).digest("hex");
    const run = aiBenchmarkRunV2Schema.parse(JSON.parse(await readFile(rawPath, "utf8")) as unknown);
    const report = JSON.parse((await buildArtifactsForRun(rawPath)).json) as {
      sourceRawRunSha256: string;
      generatedFromPromptVersion: string;
      publicationStatus: string;
      metrics: {
        overall: {
          examples: number;
          successfulOutputs: number;
          causeAcceptableMatch: number;
          linguisticConfidenceAcceptableMatch: number;
          reasoningPatterns: { precision: number; recall: number; f1: number };
          explanatoryVariables: { precision: number; recall: number; f1: number };
        };
        operations: {
          invalidOutputRate: number;
          timeoutRate: number;
          retryRate: number;
          latencyMs: { p95: number };
        };
      };
    };

    expect(rawHash).toBe("63901d07b7c6430fbc11245850fcc693a221f6f96f4d2c703b5580989038b9d3");
    expect(run).toMatchObject({
      promptVersion: "belief-model.v2.1",
      beliefModelContractVersion: "2.0.0",
      datasetVersion: "belief-benchmark.v2",
      runtimeProfileVersion: "belief-runtime.v2",
      effectiveRetryCount: 0,
    });
    expect(report).toMatchObject({
      sourceRawRunSha256: rawHash,
      generatedFromPromptVersion: "belief-model.v2.1",
      publicationStatus: "exploratory_not_promoted",
      metrics: {
        overall: {
          examples: 20,
          successfulOutputs: 20,
          causeAcceptableMatch: 0.9,
          linguisticConfidenceAcceptableMatch: 0.95,
          reasoningPatterns: {
            precision: 0.8333333333333334,
            recall: 0.8333333333333334,
            f1: 0.8333333333333334,
          },
          explanatoryVariables: { precision: 1, recall: 1, f1: 1 },
        },
        operations: { invalidOutputRate: 0, timeoutRate: 0, retryRate: 0, latencyMs: { p95: 9574 } },
      },
    });
  });

  it("keeps v1 and v2 report semantics isolated and raw input immutable", async () => {
    const v1 = JSON.parse(await readFile("evidence/runs/ai-fixture-baseline-v1.json", "utf8")) as unknown;
    const v2Path = "evidence/runs/ai-fixture-contract-v2.json";
    const v2Bytes = await readFile(v2Path);
    const before = createHash("sha256").update(v2Bytes).digest("hex");
    const v1Report = JSON.parse((await buildArtifactsForRun("evidence/runs/ai-fixture-baseline-v1.json")).json) as { metrics: { overall: Record<string, unknown> } };
    const v2Report = JSON.parse((await buildArtifactsForRun(v2Path)).json) as { metrics: { overall: Record<string, unknown> } };
    expect(aiBenchmarkRunSchema.parse(v1).outputSchemaVersion).toBe("1.0.0");
    expect(v1Report.metrics.overall).toHaveProperty("strengthAcceptableMatch");
    expect(v1Report.metrics.overall).not.toHaveProperty("linguisticConfidenceAcceptableMatch");
    expect(v2Report.metrics.overall).toHaveProperty("linguisticConfidenceAcceptableMatch");
    expect(v2Report.metrics.overall).not.toHaveProperty("strengthAcceptableMatch");
    const after = createHash("sha256").update(await readFile(v2Path)).digest("hex");
    expect(after).toBe(before);
  });

  it("regenerates committed belief and transfer reports byte-for-byte", async () => {
    const beliefs = await readJsonLines("evidence/datasets/belief-benchmark.v1.jsonl", beliefBenchmarkExampleSchema);
    const beliefsV2 = await readJsonLines("evidence/datasets/belief-benchmark.v2.jsonl", beliefBenchmarkExampleV2Schema);
    const transfers = await readJsonLines("evidence/datasets/transfer-benchmark.v1.jsonl", transferBenchmarkExampleSchema);
    const aiRun = aiBenchmarkRunSchema.parse(JSON.parse(await readFile(path.join(process.cwd(), "evidence/runs/ai-fixture-baseline-v1.json"), "utf8")) as unknown);
    const transferRun = transferBenchmarkRunSchema.parse(JSON.parse(await readFile(path.join(process.cwd(), "evidence/runs/transfer-baseline-v1.json"), "utf8")) as unknown);
    const aiRunV2 = aiBenchmarkRunV2Schema.parse(JSON.parse(await readFile(path.join(process.cwd(), "evidence/runs/ai-fixture-contract-v2.json"), "utf8")) as unknown);
    expect(buildAiReportArtifacts(aiRun, beliefs).json).toBe(await readFile(path.join(process.cwd(), "evidence/reports/ai-fixture-baseline-v1.json"), "utf8"));
    expect(buildTransferReportArtifacts(transferRun, transfers).json).toBe(await readFile(path.join(process.cwd(), "evidence/reports/transfer-baseline-v1.json"), "utf8"));
    const rawV2Bytes = await readFile(path.join(process.cwd(), "evidence/runs/ai-fixture-contract-v2.json"));
    const rawV2Hash = createHash("sha256").update(rawV2Bytes).digest("hex");
    expect(buildAiReportArtifactsV2(aiRunV2, beliefsV2, rawV2Hash).json).toBe(await readFile(path.join(process.cwd(), "evidence/reports/ai-fixture-contract-v2.json"), "utf8"));
  });

  it("keeps generated public reports valid UTF-8 and free of common mojibake", async () => {
    for (const directory of ["evidence/reports", "evidence/plots"]) {
      for (const entry of await readdir(directory, { withFileTypes: true })) {
        if (!entry.isFile()) continue;
        const bytes = await readFile(path.join(directory, entry.name));
        const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
        expect(text, `${directory}/${entry.name}`).not.toMatch(/Ã|Â|â€|ðŸ|ï¿½|learningefficacy/u);
        if (entry.name.endsWith(".md")) {
          for (const [label, pattern] of publicReportTypographyDefects) {
            expect(text, `${directory}/${entry.name}: ${label}`).not.toMatch(pattern);
          }
        }
      }
    }
  });

  it("calls the real transfer state machine and preserves the measured confusion matrix failures", async () => {
    const examples = await readJsonLines("evidence/datasets/transfer-benchmark.v1.jsonl", transferBenchmarkExampleSchema);
    const results = examples.map(evaluateTransferExample);
    expect(results.filter((result) => result.actualSuccessful)).toHaveLength(12);
    expect(results.find((result) => result.exampleId === "transfer-023")?.actualTerminalState).toBe("blocked");
    expect(results.find((result) => result.exampleId === "transfer-017")?.actualSuccessful).toBe(true);
  });
});

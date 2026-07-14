import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { aiBenchmarkRunSchema, beliefBenchmarkExampleSchema, transferBenchmarkExampleSchema, transferBenchmarkRunSchema } from "./schemas";
import { buildAiReportArtifacts, buildTransferReportArtifacts } from "./report";
import { evaluateTransferExample } from "../../../evidence/scripts/run-transfer-benchmark";
import { readJsonLines, writeNewJson } from "../../../evidence/scripts/lib";
import { requireLiveBenchmarkConfig, resolveMaximumExamples, runAiBenchmark } from "../../../evidence/scripts/run-ai-benchmark";

describe("raw-first evidence pipeline", () => {
  it("requires explicit live credentials and never resolves fixture mode", () => {
    expect(() => requireLiveBenchmarkConfig({})).toThrow(/requires both/u);
    expect(requireLiveBenchmarkConfig({ OPENAI_API_KEY: "test-key", OPENAI_MODEL: "test-model" })).toMatchObject({ mode: "openai", model: "test-model" });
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

  it("regenerates committed belief and transfer reports byte-for-byte", async () => {
    const beliefs = await readJsonLines("evidence/datasets/belief-benchmark.v1.jsonl", beliefBenchmarkExampleSchema);
    const transfers = await readJsonLines("evidence/datasets/transfer-benchmark.v1.jsonl", transferBenchmarkExampleSchema);
    const aiRun = aiBenchmarkRunSchema.parse(JSON.parse(await readFile(path.join(process.cwd(), "evidence/runs/ai-fixture-baseline-v1.json"), "utf8")) as unknown);
    const transferRun = transferBenchmarkRunSchema.parse(JSON.parse(await readFile(path.join(process.cwd(), "evidence/runs/transfer-baseline-v1.json"), "utf8")) as unknown);
    expect(buildAiReportArtifacts(aiRun, beliefs).json).toBe(await readFile(path.join(process.cwd(), "evidence/reports/ai-fixture-baseline-v1.json"), "utf8"));
    expect(buildTransferReportArtifacts(transferRun, transfers).json).toBe(await readFile(path.join(process.cwd(), "evidence/reports/transfer-baseline-v1.json"), "utf8"));
  });

  it("calls the real transfer state machine and preserves the measured confusion matrix failures", async () => {
    const examples = await readJsonLines("evidence/datasets/transfer-benchmark.v1.jsonl", transferBenchmarkExampleSchema);
    const results = examples.map(evaluateTransferExample);
    expect(results.filter((result) => result.actualSuccessful)).toHaveLength(12);
    expect(results.find((result) => result.exampleId === "transfer-023")?.actualTerminalState).toBe("blocked");
    expect(results.find((result) => result.exampleId === "transfer-017")?.actualSuccessful).toBe(true);
  });
});

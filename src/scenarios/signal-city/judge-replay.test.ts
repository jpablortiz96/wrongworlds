import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getJudgeReplay, judgeReplayRun } from "./judge-replay";

interface PreservedResult {
  readonly exampleId: string;
  readonly status: string;
  readonly latencyMs: number;
  readonly inputHash: string;
  readonly outputHash: string;
  readonly parsed: unknown;
}

interface PreservedRun {
  readonly results: readonly PreservedResult[];
}

describe("Signal City judge replay", () => {
  it("is byte-anchored to the immutable development run", () => {
    const bytes = readFileSync(judgeReplayRun.rawPath);
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(judgeReplayRun.rawSha256);
  });

  it.each([
    ["en", "belief-en-001", "belief-en-009"],
    ["es", "belief-es-001", "belief-es-009"],
  ] as const)("replays exact preserved %s interpretations", (locale, initialId, revisedId) => {
    const run = JSON.parse(readFileSync(judgeReplayRun.rawPath, "utf8")) as PreservedRun;
    const replay = getJudgeReplay(locale);
    const initial = run.results.find((result) => result.exampleId === initialId);
    const revised = run.results.find((result) => result.exampleId === revisedId);

    expect(initial?.status).toBe("success");
    expect(revised?.status).toBe("success");
    expect(replay.initial.beliefModel).toEqual(initial?.parsed);
    expect(replay.revised.beliefModel).toEqual(revised?.parsed);
    expect(replay.initial.provenance).toMatchObject({
      latencyMs: initial?.latencyMs,
      inputHash: initial?.inputHash,
      outputHash: initial?.outputHash,
    });
    expect(replay.revised.provenance).toMatchObject({
      latencyMs: revised?.latencyMs,
      inputHash: revised?.inputHash,
      outputHash: revised?.outputHash,
    });
  });
});

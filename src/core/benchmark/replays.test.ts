import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { replaySession } from "./replays";
import { sessionReplayFixtureSchema } from "./schemas";

describe("deterministic session replays", () => {
  const fixtures = readFileSync(path.join(process.cwd(), "evidence/replays/session-replays.v1.jsonl"), "utf8")
    .split(/\r?\n/u).filter(Boolean).map((line) => sessionReplayFixtureSchema.parse(JSON.parse(line) as unknown));

  it("rebuilds every expected phase and evidence provenance without phantom actions", () => {
    for (const fixture of fixtures) {
      const result = replaySession(fixture);
      expect(result.signalPhase).toBe(fixture.expected.signalPhase);
      expect(result.bloomState).toBe(fixture.expected.bloomState);
      expect(result.aiState).toBe(fixture.expected.aiState);
      expect(Object.values(result.checks)).not.toContain(false);
    }
  });

  it("is byte-stable for the same replay fixture", () => {
    expect(replaySession(fixtures[0]!)).toEqual(replaySession(fixtures[0]!));
  });
});

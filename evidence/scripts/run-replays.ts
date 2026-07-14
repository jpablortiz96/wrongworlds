import { sessionReplayFixtureSchema } from "../../src/core/benchmark/schemas";
import { replaySession } from "../../src/core/benchmark/replays";
import { isMain, readJsonLines, writeText } from "./lib";

export async function runReplays(write = true) {
  const fixtures = await readJsonLines("evidence/replays/session-replays.v1.jsonl", sessionReplayFixtureSchema);
  const results = fixtures.map(replaySession);
  for (const [index, result] of results.entries()) {
    const expected = fixtures[index]?.expected;
    if (!expected || result.signalPhase !== expected.signalPhase || result.bloomState !== expected.bloomState || result.aiState !== expected.aiState) {
      throw new Error(`Replay expectation failed: ${result.id}.`);
    }
    if (Object.values(result.checks).some((check) => !check)) throw new Error(`Replay traceability failed: ${result.id}.`);
  }
  const report = `${JSON.stringify({ schemaVersion: "session-replay-report.v1", fixtureCount: fixtures.length, results }, null, 2)}\n`;
  if (write) await writeText("evidence/reports/session-replays-v1.json", report);
  return report;
}

if (isMain(import.meta.url)) {
  runReplays().then(() => process.stdout.write("Verified 10 deterministic session replays.\n")).catch((error: unknown) => {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  });
}

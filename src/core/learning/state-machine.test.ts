import { describe, expect, it } from "vitest";
import { runSignalCityExperiment } from "../../scenarios/signal-city/experiments";
import { signalCityManifest } from "../../scenarios/signal-city/manifest";
import { canonicalJson } from "../simulation/canonical";
import { LearningError } from "./errors";
import { createLearningSession, transitionLearningSession } from "./state-machine";
import { createCompletedTestSession } from "./test-fixtures";
import { requiredReconstructionConcepts, type LearningSession } from "./types";

function startLab(): LearningSession {
  let session = createLearningSession({
    sessionId: "test-session",
    locale: "en",
    manifest: signalCityManifest,
  });
  session = transitionLearningSession(session, { type: "BEGIN_INVESTIGATION" });
  return transitionLearningSession(session, {
    type: "COMMIT_BELIEF",
    belief: "The campaign caused the increase.",
    confidence: "high",
  });
}

describe("learning state machine", () => {
  it("rejects a trivial revised explanation", () => {
    let session = createLearningSession({ sessionId: "trivial", locale: "en", manifest: signalCityManifest });
    session = transitionLearningSession(session, { type: "BEGIN_INVESTIGATION" });
    session = transitionLearningSession(session, { type: "COMMIT_BELIEF", belief: "The campaign caused it.", confidence: "high" });
    session = transitionLearningSession(session, { type: "RECORD_EXPERIMENT", comparison: runSignalCityExperiment("isolate-campaign") });
    session = transitionLearningSession(session, { type: "RECORD_EXPERIMENT", comparison: runSignalCityExperiment("isolate-festival") });
    session = transitionLearningSession(session, { type: "OPEN_FRACTURE" });
    session = transitionLearningSession(session, { type: "ACKNOWLEDGE_FRACTURE" });
    expect(() => transitionLearningSession(session, {
      type: "SUBMIT_REBUILD", reflection: "ok", concepts: requiredReconstructionConcepts,
    })).toThrowError(LearningError);
  });
  it("does not unlock fracture from a temporal comparison alone", () => {
    const session = transitionLearningSession(startLab(), {
      type: "RECORD_EXPERIMENT",
      comparison: runSignalCityExperiment("before-after"),
    });

    expect(session.fractureUnlocked).toBe(false);
    expect(() =>
      transitionLearningSession(session, { type: "OPEN_FRACTURE" }),
    ).toThrowError(LearningError);
  });

  it("uses a controlled comparison plus different relevant evidence to unlock fracture", () => {
    let session = startLab();
    session = transitionLearningSession(session, {
      type: "RECORD_EXPERIMENT",
      comparison: runSignalCityExperiment("isolate-campaign"),
    });
    expect(session.fractureUnlocked).toBe(false);

    session = transitionLearningSession(session, {
      type: "RECORD_EXPERIMENT",
      comparison: runSignalCityExperiment("isolate-festival"),
    });
    expect(session.fractureUnlocked).toBe(true);
    expect(transitionLearningSession(session, { type: "OPEN_FRACTURE" }).phase).toBe(
      "fracture",
    );
  });

  it("prevents skipping stages", () => {
    const session = createLearningSession({
      sessionId: "skip-test",
      locale: "en",
      manifest: signalCityManifest,
    });

    try {
      transitionLearningSession(session, {
        type: "COMMIT_BELIEF",
        belief: "Skip",
        confidence: "low",
      });
      throw new Error("Expected the transition to fail.");
    } catch (error) {
      expect(error).toBeInstanceOf(LearningError);
      expect((error as LearningError).code).toBe("INVALID_TRANSITION");
    }
  });

  it("changes locale without changing learning state or action history", () => {
    const before = startLab();
    const after = transitionLearningSession(before, { type: "SET_LOCALE", locale: "es" });

    expect(after).toEqual({ ...before, locale: "es" });
    expect(after.logicalClock).toBe(before.logicalClock);
    expect(after.actions).toEqual(before.actions);
  });

  it("replays the same ordered actions to an identical completed session", () => {
    expect(canonicalJson(createCompletedTestSession())).toBe(
      canonicalJson(createCompletedTestSession()),
    );
    expect(createCompletedTestSession().phase).toBe("evidence_card");
  });
});

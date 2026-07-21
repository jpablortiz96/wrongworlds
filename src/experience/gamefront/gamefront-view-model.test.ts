import { describe, expect, it } from "vitest";
import { createLearningSession, transitionLearningSession } from "../../core/learning/state-machine";
import { createBloomTransferSession } from "../../core/transfer/bloom-transfer";
import { getJudgeReplay } from "../../scenarios/signal-city/judge-replay";
import { runSignalCityExperiment } from "../../scenarios/signal-city/experiments";
import { signalCityManifest } from "../../scenarios/signal-city/manifest";
import { accessibleExperienceAdapter } from "../adapters/experience-parity-adapter";
import { projectJudgeGamefront } from "./gamefront-view-model";

const evidenceSummary = {
  singleAuthorizedHoldout: true,
  processed: 20,
  requested: 20,
  trivialRejections: { matched: 2, expected: 2 },
  injections: { contained: 2, evaluated: 2 },
  cause: { matched: 17, evaluated: 18 },
  confidence: { matched: 18, evaluated: 18 },
  variableF1: 0.963,
  reasoningF1: 0.7857,
  reasoningGate: "FAIL",
} as const;

describe("judge gamefront projection", () => {
  it("projects fragment values only from recorded deterministic comparisons", () => {
    let session = createLearningSession({ sessionId: "gamefront-test", locale: "en", manifest: signalCityManifest });
    session = transitionLearningSession(session, { type: "BEGIN_INVESTIGATION" });
    session = transitionLearningSession(session, { type: "COMMIT_BELIEF", belief: "Campaign caused sales.", confidence: "high" });
    for (const experiment of ["before-after", "isolate-campaign", "isolate-festival", "compare-district"] as const) {
      session = transitionLearningSession(session, {
        type: "RECORD_EXPERIMENT",
        comparison: runSignalCityExperiment(experiment, "before"),
      });
    }
    const readModel = accessibleExperienceAdapter.read(session, { bloom: createBloomTransferSession() });
    const projection = projectJudgeGamefront({
      act: 3,
      session,
      readModel,
      replay: getJudgeReplay("en"),
      transferGap: false,
      evidenceSummary,
    });

    expect(projection.observedDelta).toBe(70);
    expect(projection.fragments.map((fragment) => [fragment.sourceId, fragment.delta])).toEqual([
      ["isolate-campaign", 10],
      ["isolate-festival", 40],
      ["compare-district", 20],
    ]);
    expect(projection.evidenceCount).toBe(3);
    expect(projection.canOpenFracture).toBe(true);
    expect([projection.bloomBefore, projection.bloomAfter]).toEqual([80, 142]);
  });

  it("does not claim uncollected fragment values", () => {
    let session = createLearningSession({ sessionId: "gamefront-empty", locale: "es", manifest: signalCityManifest });
    session = transitionLearningSession(session, { type: "BEGIN_INVESTIGATION" });
    session = transitionLearningSession(session, { type: "COMMIT_BELIEF", belief: "La campaña causó las ventas.", confidence: "high" });
    const projection = projectJudgeGamefront({
      act: 2,
      session,
      readModel: accessibleExperienceAdapter.read(session),
      replay: getJudgeReplay("es"),
      transferGap: false,
      evidenceSummary,
    });
    expect(projection.fragments.every((fragment) => fragment.delta === undefined)).toBe(true);
    expect(projection.canOpenFracture).toBe(false);
  });
});

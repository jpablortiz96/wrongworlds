import { describe, expect, it } from "vitest";
import { canonicalJson } from "../../core/simulation/canonical";
import { createBeliefConstellation } from "../../core/ai/constellation";
import { createFixtureBeliefModel } from "../../core/ai/fixture-interpreter";
import { createLearningSession } from "../../core/learning/state-machine";
import { requiredReconstructionConcepts } from "../../core/learning/types";
import { signalCityManifest } from "../../scenarios/signal-city/manifest";
import {
  accessibleExperienceAdapter,
  immersiveExperienceAdapter,
  type ExperienceIntent,
} from "./experience-parity-adapter";

const sequence: readonly ExperienceIntent[] = [
  { type: "LEARNING_COMMAND", command: { type: "BEGIN_INVESTIGATION" } },
  {
    type: "LEARNING_COMMAND",
    command: {
      type: "COMMIT_BELIEF",
      belief: "The campaign explains the increase.",
      confidence: "high",
    },
  },
  { type: "RUN_EXPERIMENT", experimentId: "before-after" },
  { type: "RUN_EXPERIMENT", experimentId: "isolate-campaign" },
  { type: "RUN_EXPERIMENT", experimentId: "isolate-festival" },
  { type: "LEARNING_COMMAND", command: { type: "OPEN_FRACTURE" } },
  { type: "LEARNING_COMMAND", command: { type: "ACKNOWLEDGE_FRACTURE" } },
  {
    type: "LEARNING_COMMAND",
    command: {
      type: "SUBMIT_REBUILD",
      reflection: "Several causes require controlled comparisons.",
      concepts: requiredReconstructionConcepts,
    },
  },
  {
    type: "LEARNING_COMMAND",
    command: {
      type: "SUBMIT_TRANSFER",
      evidenceChoice: "isolate-irrigation",
      explanation: "Compare irrigation while holding rainfall and zone constant.",
    },
  },
];

function replay(adapter: typeof accessibleExperienceAdapter) {
  return sequence.reduce(
    (session, intent) => adapter.apply(session, intent),
    createLearningSession({
      sessionId: "parity-session",
      locale: "en",
      manifest: signalCityManifest,
    }),
  );
}

describe("immersive parity adapter", () => {
  it("delegates an experiment without deriving simulation truth", () => {
    let session = createLearningSession({
      sessionId: "adapter-unit",
      locale: "en",
      manifest: signalCityManifest,
    });
    session = immersiveExperienceAdapter.apply(session, sequence[0]!);
    session = immersiveExperienceAdapter.apply(session, sequence[1]!);
    session = immersiveExperienceAdapter.apply(session, {
      type: "RUN_EXPERIMENT",
      experimentId: "isolate-campaign",
    });

    const readModel = immersiveExperienceAdapter.read(session);
    expect(readModel.latestComparison).toBe(session.experiments[0]?.comparison);
    expect(readModel.worldObservation).toBe(session.experiments[0]?.comparison.right);
    expect(readModel.evidencePieces).toHaveLength(1);
  });

  it("produces identical domain state and evidence for both surfaces", () => {
    const accessible = replay(accessibleExperienceAdapter);
    const immersive = replay(immersiveExperienceAdapter);
    const accessibleRead = accessibleExperienceAdapter.read(accessible);
    const immersiveRead = immersiveExperienceAdapter.read(immersive);

    expect(canonicalJson(immersive)).toBe(canonicalJson(accessible));
    expect(canonicalJson(immersiveRead.evidenceCard)).toBe(
      canonicalJson(accessibleRead.evidenceCard),
    );
    expect(canonicalJson(immersiveRead.evidenceManifest)).toBe(
      canonicalJson(accessibleRead.evidenceManifest),
    );
    expect(immersive.fractureUnlocked).toBe(true);
    expect(immersive.phase).toBe("evidence_card");
  });

  it("projects the same constellation without mutating session state", () => {
    const session = replay(accessibleExperienceAdapter);
    const before = canonicalJson(session);
    const interpretation = {
      beliefModel: createFixtureBeliefModel(session.initialBelief!.text, "en", "initial"),
      provenance: {
        contractVersion: "2.0.0", promptVersion: "belief-model.v2.1", runtimeProfileVersion: "belief-runtime.v2",
        effectiveTimeoutMs: 15_000, effectiveRetryCount: 0, model: "fixture-belief-v2", mode: "fixture",
        latencyMs: 0, inputHash: "a".repeat(64), outputHash: "b".repeat(64),
      },
    } as const;
    const constellation = createBeliefConstellation(interpretation, undefined, session.experiments);
    const accessibleRead = accessibleExperienceAdapter.read(session, { constellation });
    const immersiveRead = immersiveExperienceAdapter.read(session, { constellation });
    expect(canonicalJson(accessibleRead.constellation)).toBe(canonicalJson(immersiveRead.constellation));
    expect(canonicalJson(session)).toBe(before);
  });
});

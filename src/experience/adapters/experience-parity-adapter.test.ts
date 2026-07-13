import { describe, expect, it } from "vitest";
import { canonicalJson } from "../../core/simulation/canonical";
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
      evidenceChoice: "controlled_tutor_access",
      explanation: "Compare tutoring access while holding other changes comparable.",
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
});

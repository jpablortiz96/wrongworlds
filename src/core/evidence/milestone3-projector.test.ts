import { describe, expect, it } from "vitest";
import { createFixtureBeliefModel } from "../ai/fixture-interpreter";
import { createBloomTransferSession, transitionBloomTransfer } from "../transfer/bloom-transfer";
import { createCompletedTestSession } from "../learning/test-fixtures";
import { createMilestone3EvidenceCard } from "./milestone3-projector";

const provenance = {
  contractVersion: "2.0.0", promptVersion: "belief-model.v2.1", runtimeProfileVersion: "belief-runtime.v2",
  effectiveTimeoutMs: 15_000, effectiveRetryCount: 0, model: "fixture-belief-v2", mode: "fixture",
  latencyMs: 0, inputHash: "a".repeat(64), outputHash: "b".repeat(64),
} as const;

describe("Milestone 3 evidence projection", () => {
  it("keeps original text separate from interpreted structure and explicit states", () => {
    const session = createCompletedTestSession();
    const interpretation = {
      beliefModel: createFixtureBeliefModel(session.initialBelief!.text, "en", "initial"),
      provenance,
    };
    const card = createMilestone3EvidenceCard({
      session, initial: interpretation, bloom: createBloomTransferSession(),
    });
    expect(card?.initialBelief.original).toBe(session.initialBelief?.text);
    expect(card?.initialBelief.interpretation?.beliefModel.primaryClaim).toBe(session.initialBelief?.text);
    expect(card?.bloomTransfer.state).toBe("not_started");
    expect(card?.aiState).toBe("fixture");
    expect(card?.claimStates.some((claim) => claim.state === "observed")).toBe(true);
  });

  it("records only actions actually produced in Bloom Station", () => {
    let bloom = transitionBloomTransfer(createBloomTransferSession(), {
      type: "COMMIT_HYPOTHESIS", hypothesis: "Irrigation probably produced the observed increase in plant growth.",
    });
    bloom = transitionBloomTransfer(bloom, { type: "RUN_COMPARISON", experimentId: "before-after" });
    const card = createMilestone3EvidenceCard({ session: createCompletedTestSession(), bloom });
    expect(card?.bloomTransfer.state).toBe("in_progress");
    expect(card?.bloomTransfer.actions.map((action) => action.type)).toEqual([
      "hypothesis_committed", "comparison_recorded",
    ]);
  });
});

import { describe, expect, it } from "vitest";
import {
  BloomTransferError,
  createBloomTransferSession,
  transitionBloomTransfer,
} from "./bloom-transfer";

function committed() {
  return transitionBloomTransfer(createBloomTransferSession(), {
    type: "COMMIT_HYPOTHESIS",
    hypothesis: "The new irrigation system appears to explain the higher plant growth.",
  });
}

describe("Bloom Station deterministic transfer", () => {
  it("rejects a temporal-comparison false positive", () => {
    const session = transitionBloomTransfer(committed(), { type: "RUN_COMPARISON", experimentId: "before-after" });
    expect(() => transitionBloomTransfer(session, { type: "BEGIN_CONCLUSION" })).toThrowError(BloomTransferError);
  });

  it("completes only after controlled evidence and a structured conclusion", () => {
    let session = transitionBloomTransfer(committed(), { type: "RUN_COMPARISON", experimentId: "isolate-irrigation" });
    session = transitionBloomTransfer(session, { type: "BEGIN_CONCLUSION" });
    session = transitionBloomTransfer(session, {
      type: "SUBMIT_CONCLUSION",
      conclusion: "Irrigation contributed, but the observed increase also combines rainfall and zone changes.",
      concepts: ["before_after_insufficient", "alternative_contributor"],
    });
    expect(session.phase).toBe("complete");
    expect(session.successful).toBe(true);
    expect(session.actions.map((action) => action.logicalTimestamp)).toEqual([
      "bloom-step-1", "bloom-step-2", "bloom-step-3",
    ]);
  });

  it("does not grant success from wording alone", () => {
    let session = transitionBloomTransfer(committed(), { type: "RUN_COMPARISON", experimentId: "isolate-irrigation" });
    session = transitionBloomTransfer(session, { type: "BEGIN_CONCLUSION" });
    session = transitionBloomTransfer(session, {
      type: "SUBMIT_CONCLUSION",
      conclusion: "This polished sentence claims that the transfer challenge is fully solved.",
      concepts: ["remaining_uncertainty"],
    });
    expect(session.successful).toBe(false);
  });
});

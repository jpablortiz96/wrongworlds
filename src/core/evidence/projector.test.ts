import { describe, expect, it } from "vitest";
import { createCompletedTestSession } from "../learning/test-fixtures";
import { createEvidenceCard, createEvidenceManifest } from "./projector";

describe("deterministic evidence projection", () => {
  it("contains only facts supported by recorded experiment actions", () => {
    const session = createCompletedTestSession();
    const card = createEvidenceCard(session);
    const actionIds = new Set(session.actions.map((action) => action.actionId));

    expect(card.facts).toHaveLength(3);
    expect(card.facts.map((fact) => fact.messageKey)).toEqual([
      "fact.temporal",
      "fact.controlled",
      "fact.confounder_isolation",
    ]);
    expect(card.facts.some((fact) => fact.messageKey === "fact.population")).toBe(false);
    for (const fact of card.facts) {
      expect(fact.sourceActionIds.every((id) => actionIds.has(id))).toBe(true);
      expect(fact.sourceObservationIds).toHaveLength(2);
    }
    expect(card.controlledComparisons).toEqual(["isolate-campaign"]);
    expect(card.confoundersIdentified).toEqual(["festival"]);
    expect(card.demonstratedBehaviors).toContain("transfer_supported");
    expect(card.demonstratedBehaviors).not.toContain("population_comparison");
    expect(card.unresolvedBehaviors).toContain("population_comparison");
  });

  it("creates a versioned manifest with sequential logical timestamps", () => {
    const session = createCompletedTestSession();
    const manifest = createEvidenceManifest(session);

    expect(manifest.schemaVersion).toBe("1.0.0");
    expect(manifest.scenarioVersion).toBe("1.1.0");
    expect(manifest.logicalClock).toBe(manifest.orderedActions.length);
    expect(manifest.orderedActions.map((action) => action.sequence)).toEqual(
      Array.from({ length: manifest.logicalClock }, (_, index) => index + 1),
    );
    expect(manifest.orderedActions.map((action) => action.logicalTimestamp)).toEqual(
      Array.from({ length: manifest.logicalClock }, (_, index) => `step-${index + 1}`),
    );
  });
});

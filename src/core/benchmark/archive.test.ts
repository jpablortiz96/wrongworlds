import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildEvidenceArchiveModel } from "./archive";

describe("evidence archive publication contract", () => {
  it("publishes the final development and single holdout records as verified without hiding the failed gate", () => {
    const raw: unknown = JSON.parse(readFileSync(path.join(process.cwd(), "evidence/archive-manifest.json"), "utf8"));
    const model = buildEvidenceArchiveModel(raw);
    expect(model.collections.every((item) => item.verificationStatus === "verified")).toBe(true);
    expect(model.collections.find((item) => item.id === "belief-live-development-final")?.runId).toBe("ai-live-20260720T192203945Z-33656");
    const holdout = model.collections.find((item) => item.id === "belief-live-holdout-final");
    expect(holdout?.runId).toBe("ai-live-20260720T195247731Z-11704");
    expect(holdout?.metrics?.some((metric) => metric.label.includes("FAIL"))).toBe(true);
    expect(holdout?.limitation).toMatch(/not promoted/u);
  });

  it("rejects metrics on a pending public collection", () => {
    const raw = JSON.parse(readFileSync(path.join(process.cwd(), "evidence/archive-manifest.json"), "utf8")) as { collections: Array<Record<string, unknown>> };
    raw.collections.push({
      id: "synthetic-pending", title: "Synthetic pending", verificationStatus: "pending", mode: "live",
      limitation: "Test-only pending record.", metrics: [{ label: "invented", value: 1, sourcePath: "none" }],
    });
    expect(() => buildEvidenceArchiveModel(raw)).toThrow(/Pending archive collection/u);
  });
});

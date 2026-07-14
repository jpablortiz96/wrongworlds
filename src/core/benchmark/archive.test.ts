import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildEvidenceArchiveModel } from "./archive";

describe("evidence archive publication contract", () => {
  it("contains both verified records and an honest pending live record", () => {
    const raw: unknown = JSON.parse(readFileSync(path.join(process.cwd(), "evidence/archive-manifest.json"), "utf8"));
    const model = buildEvidenceArchiveModel(raw);
    expect(model.collections.some((item) => item.verificationStatus === "verified")).toBe(true);
    const live = model.collections.find((item) => item.id === "belief-live");
    expect(live?.verificationStatus).toBe("pending");
    expect(live?.metrics).toBeUndefined();
  });

  it("rejects metrics on a pending public collection", () => {
    const raw = JSON.parse(readFileSync(path.join(process.cwd(), "evidence/archive-manifest.json"), "utf8")) as { collections: Array<Record<string, unknown>> };
    const live = raw.collections.find((item) => item.id === "belief-live");
    if (!live) throw new Error("Missing live collection fixture.");
    live.metrics = [{ label: "invented", value: 1, sourcePath: "none" }];
    expect(() => buildEvidenceArchiveModel(raw)).toThrow(/Pending archive collection/u);
  });
});

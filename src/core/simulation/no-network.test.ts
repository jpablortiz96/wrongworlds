import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const directory = dirname(fileURLToPath(import.meta.url));

describe("simulation purity boundary", () => {
  it("contains no network, clock, random, or React/Next imports", () => {
    const files = [
      "canonical.ts",
      "engine.ts",
      "errors.ts",
      "manifest-validator.ts",
      "types.ts",
    ];
    const source = files.map((file) => readFileSync(join(directory, file), "utf8")).join("\n");

    for (const forbidden of [
      "fetch(",
      "XMLHttpRequest",
      "WebSocket",
      "Date.now",
      "Math.random",
      'from "react"',
      'from "next',
    ]) {
      expect(source).not.toContain(forbidden);
    }
  });
});

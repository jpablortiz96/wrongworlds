import { describe, expect, it } from "vitest";
import { interactiveProviderAvailable } from "./interactive-policy";

describe("interactive provider policy", () => {
  it("does not silently substitute a fixture for an own-belief request", () => {
    expect(interactiveProviderAvailable({ mode: "fixture" }, false)).toBe(false);
    expect(interactiveProviderAvailable({ mode: "openai" }, false)).toBe(true);
  });

  it("permits the explicitly labeled deterministic E2E fixture", () => {
    expect(interactiveProviderAvailable({ mode: "fixture" }, true)).toBe(true);
  });

  it("honors the explicit offline guard even when credentials resolve", () => {
    expect(interactiveProviderAvailable({ mode: "openai" }, false, true)).toBe(false);
  });
});

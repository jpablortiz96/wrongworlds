import { describe, expect, it, vi } from "vitest";
import { detectWebGLSupport } from "./webgl-support";

describe("WebGL capability detection", () => {
  it("accepts either WebGL context", () => {
    const context = {} as WebGLRenderingContext;
    const getContext = vi.fn((kind: string) => (kind === "webgl" ? context : null));
    expect(detectWebGLSupport(() => ({ getContext }) as never)).toBe(true);
  });

  it("returns false when contexts are unavailable or creation throws", () => {
    expect(
      detectWebGLSupport(() => ({ getContext: () => null }) as never),
    ).toBe(false);
    expect(
      detectWebGLSupport(() => {
        throw new Error("blocked");
      }),
    ).toBe(false);
  });
});

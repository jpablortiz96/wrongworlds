import { describe, expect, it } from "vitest";
import {
  interpretBelief,
  resolveAiRuntimeConfig,
  type BeliefModelProvider,
} from "./belief-interpreter";

const request = {
  text: "The campaign probably caused sales to increase after launch.",
  locale: "en",
  stage: "initial",
} as const;

describe("AI belief interpreter boundary", () => {
  it("uses explicit deterministic fixture mode when configuration is missing", async () => {
    const config = resolveAiRuntimeConfig({} as NodeJS.ProcessEnv);
    const result = await interpretBelief(request, config);
    expect(config).toEqual({ mode: "fixture", model: "fixture-belief-v1" });
    expect(result.status).toBe("success");
    if (result.status === "success") {
      expect(result.interpretation.provenance.mode).toBe("fixture");
      expect(result.interpretation.provenance.latencyMs).toBe(0);
      expect(result.interpretation.provenance.inputHash).toHaveLength(64);
    }
  });

  it("does not silently fall back after provider failure", async () => {
    const provider: BeliefModelProvider = {
      parse: async () => {
        throw new Error("provider unavailable");
      },
    };
    const result = await interpretBelief(
      request,
      { mode: "openai", model: "gpt-5.6", apiKey: "test-key" },
      provider,
    );
    expect(result).toMatchObject({
      status: "error",
      code: "PROVIDER_ERROR",
      recoverable: true,
      mode: "openai",
    });
  });

  it("rejects invalid provider output", async () => {
    const provider: BeliefModelProvider = { parse: async () => ({ claimedCause: "campaign" }) };
    const result = await interpretBelief(
      request,
      { mode: "openai", model: "gpt-5.6", apiKey: "test-key" },
      provider,
    );
    expect(result).toMatchObject({ status: "error", code: "INVALID_OUTPUT", mode: "openai" });
  });
});

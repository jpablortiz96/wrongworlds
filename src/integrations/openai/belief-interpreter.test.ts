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

  it("keeps deterministic E2E mode in fixture when credentials are inherited", () => {
    const config = resolveAiRuntimeConfig({
      NODE_ENV: "test",
      WRONGWORLDS_E2E_MODE: "deterministic",
      OPENAI_API_KEY: "inherited-test-key",
      OPENAI_MODEL: "inherited-test-model",
    } as NodeJS.ProcessEnv);

    expect(config).toEqual({ mode: "fixture", model: "fixture-belief-v1" });
  });

  it("keeps manual credential-based mode selection when E2E mode is absent", () => {
    const config = resolveAiRuntimeConfig({
      NODE_ENV: "development",
      OPENAI_API_KEY: "manual-test-key",
      OPENAI_MODEL: "manual-test-model",
    } as NodeJS.ProcessEnv);

    expect(config).toEqual({
      mode: "openai",
      model: "manual-test-model",
      apiKey: "manual-test-key",
    });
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

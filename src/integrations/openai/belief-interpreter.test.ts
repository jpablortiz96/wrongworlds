import { describe, expect, it } from "vitest";
import { createFixtureBeliefModel } from "../../core/ai/fixture-interpreter";
import {
  interpretBelief,
  interpretBeliefDetailedVersioned,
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
    expect(config).toEqual({
      contractVersion: "2.0.0", runtimeProfileVersion: "belief-runtime.v2",
      timeoutMs: 15_000, automaticRetryCount: 0, mode: "fixture", model: "fixture-belief-v2",
    });
    expect(result.status).toBe("success");
    if (result.status === "success") {
      expect(result.interpretation.provenance.mode).toBe("fixture");
      expect(result.interpretation.provenance.promptVersion).toBe("belief-model.v2.1");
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

    expect(config).toMatchObject({
      contractVersion: "2.0.0", runtimeProfileVersion: "belief-runtime.v2",
      timeoutMs: 15_000, automaticRetryCount: 0, mode: "fixture", model: "fixture-belief-v2",
    });
  });

  it("keeps manual credential-based mode selection when E2E mode is absent", () => {
    const config = resolveAiRuntimeConfig({
      NODE_ENV: "development",
      OPENAI_API_KEY: "manual-test-key",
      OPENAI_MODEL: "manual-test-model",
    } as NodeJS.ProcessEnv);

    expect(config).toEqual({
      contractVersion: "2.0.0",
      runtimeProfileVersion: "belief-runtime.v2",
      timeoutMs: 15_000,
      automaticRetryCount: 0,
      mode: "openai",
      model: "manual-test-model",
      apiKey: "manual-test-key",
    });
  });

  it("does not silently fall back after provider failure", async () => {
    let attempts = 0;
    const provider: BeliefModelProvider = {
      parse: async () => {
        attempts += 1;
        throw new Error("provider unavailable");
      },
    };
    const result = await interpretBelief(
      request,
      resolveAiRuntimeConfig({ NODE_ENV: "test", OPENAI_API_KEY: "test-key", OPENAI_MODEL: "gpt-5.6" } as NodeJS.ProcessEnv),
      provider,
    );
    expect(result).toMatchObject({
      status: "error",
      code: "PROVIDER_ERROR",
      recoverable: true,
      mode: "openai",
    });
    expect(attempts).toBe(1);
  });

  it("uses the 15-second zero-retry profile and records controlled timeout overrides", () => {
    const standard = resolveAiRuntimeConfig({ NODE_ENV: "test" } as NodeJS.ProcessEnv);
    const overridden = resolveAiRuntimeConfig({
      NODE_ENV: "test",
      OPENAI_TIMEOUT_MS: "1234",
    } as NodeJS.ProcessEnv);
    expect(standard).toMatchObject({
      runtimeProfileVersion: "belief-runtime.v2",
      timeoutMs: 15_000,
      automaticRetryCount: 0,
    });
    expect(overridden.timeoutMs).toBe(1_234);
  });

  it("retains the historical v1 eight-second one-retry profile", async () => {
    const config = resolveAiRuntimeConfig({
      NODE_ENV: "test", OPENAI_API_KEY: "test-key", OPENAI_MODEL: "test-model",
    } as NodeJS.ProcessEnv, "1.0.0");
    let attempts = 0;
    const provider: BeliefModelProvider = {
      parse: async () => {
        attempts += 1;
        if (attempts === 1) throw new Error("first attempt failed");
        return {
          schemaVersion: "1.0.0", language: "en", primaryClaim: request.text,
          claimedCause: "campaign", claimedEffect: "sales", causalStrength: "probable",
          mentionedVariables: ["campaign", "sales", "time"], omittedRelevantVariables: ["festival", "district"],
          reasoningPatterns: ["before_after_causation"], uncertaintyLanguage: ["probably"], conciseMirror: "Historical v1 fixture.",
        };
      },
    };
    const detailed = await interpretBeliefDetailedVersioned(request, config, provider);
    expect(config).toMatchObject({ timeoutMs: 8_000, automaticRetryCount: 1, runtimeProfileVersion: "belief-runtime.v1" });
    expect(attempts).toBe(2);
    expect(detailed.diagnostics.retryCount).toBe(1);
    expect(detailed.result.status).toBe("success");
  });

  it("allows an explicit manual retry after a recoverable provider failure", async () => {
    let available = false;
    const provider: BeliefModelProvider = {
      parse: async () => {
        if (!available) throw new Error("provider unavailable");
        return createFixtureBeliefModel(request.text, request.locale, request.stage);
      },
    };
    const config = resolveAiRuntimeConfig({
      NODE_ENV: "test", OPENAI_API_KEY: "test-key", OPENAI_MODEL: "test-model",
    } as NodeJS.ProcessEnv);
    expect((await interpretBelief(request, config, provider)).status).toBe("error");
    available = true;
    expect((await interpretBelief(request, config, provider)).status).toBe("success");
  });

  it("rejects invalid provider output", async () => {
    const provider: BeliefModelProvider = { parse: async () => ({ claimedCause: "campaign" }) };
    const result = await interpretBelief(
      request,
      resolveAiRuntimeConfig({ NODE_ENV: "test", OPENAI_API_KEY: "test-key", OPENAI_MODEL: "gpt-5.6" } as NodeJS.ProcessEnv),
      provider,
    );
    expect(result).toMatchObject({ status: "error", code: "INVALID_OUTPUT", mode: "openai" });
  });
});

import { createHash } from "node:crypto";
import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { ZodError } from "zod";
import { canonicalJson } from "../../core/simulation/canonical";
import { createFixtureBeliefModel } from "../../core/ai/fixture-interpreter";
import {
  beliefInterpretationSchema,
  beliefModelSchema,
  interpretBeliefRequestSchema,
  type BeliefInterpretationResult,
  type BeliefModel,
  type InterpretBeliefRequest,
} from "../../core/ai/schemas";
import {
  beliefModelDeveloperPrompt,
  beliefModelPromptVersion,
} from "./prompts/belief-model.v1";
import { isDeterministicE2eMode } from "../testing/deterministic-e2e-mode";

export interface AiRuntimeConfig {
  readonly mode: "openai" | "fixture";
  readonly model: string;
  readonly apiKey?: string;
}

export interface BeliefModelProvider {
  parse: (request: InterpretBeliefRequest, config: AiRuntimeConfig) => Promise<unknown>;
}

export interface BeliefProviderEnvelope {
  readonly kind: "belief-provider-envelope.v1";
  readonly output: unknown;
  readonly model: string;
  readonly sanitizedRawOutput: unknown;
  readonly usage?: {
    readonly inputTokens: number;
    readonly outputTokens: number;
    readonly totalTokens: number;
  };
}

export interface BeliefInterpretationDiagnostics {
  readonly retryCount: number;
  readonly latencyMs: number;
  readonly providerModel?: string;
  readonly sanitizedRawOutput?: unknown;
  readonly usage?: BeliefProviderEnvelope["usage"];
}

export interface DetailedBeliefInterpretation {
  readonly result: BeliefInterpretationResult;
  readonly diagnostics: BeliefInterpretationDiagnostics;
}

function sha256(value: unknown): string {
  return createHash("sha256").update(canonicalJson(value)).digest("hex");
}

export function resolveAiRuntimeConfig(env: NodeJS.ProcessEnv): AiRuntimeConfig {
  if (isDeterministicE2eMode(env)) {
    return { mode: "fixture", model: "fixture-belief-v1" };
  }
  const apiKey = env.OPENAI_API_KEY?.trim();
  const model = env.OPENAI_MODEL?.trim();
  if (apiKey && model) return { mode: "openai", model, apiKey };
  return { mode: "fixture", model: "fixture-belief-v1" };
}

export const openAiBeliefModelProvider: BeliefModelProvider = {
  async parse(request, config) {
    if (!config.apiKey) throw new Error("OpenAI API key is unavailable.");
    const client = new OpenAI({
      apiKey: config.apiKey,
      timeout: 8_000,
      maxRetries: 0,
    });
    const response = await client.responses.parse({
      model: config.model,
      store: false,
      input: [
        { role: "developer", content: beliefModelDeveloperPrompt },
        {
          role: "user",
          content: JSON.stringify({
            language: request.locale,
            stage: request.stage,
            explanation: request.text,
          }),
        },
      ],
      text: {
        format: zodTextFormat(beliefModelSchema, "belief_model"),
      },
    });
    if (!response.output_parsed) throw new Error("Structured response did not contain parsed output.");
    const usage = response.usage;
    return {
      kind: "belief-provider-envelope.v1",
      output: response.output_parsed,
      model: response.model,
      sanitizedRawOutput: response.output_parsed,
      ...(usage ? {
        usage: {
          inputTokens: usage.input_tokens,
          outputTokens: usage.output_tokens,
          totalTokens: usage.total_tokens,
        },
      } : {}),
    } satisfies BeliefProviderEnvelope;
  },
};

function isProviderEnvelope(value: unknown): value is BeliefProviderEnvelope {
  return typeof value === "object" && value !== null &&
    "kind" in value && value.kind === "belief-provider-envelope.v1" && "output" in value;
}

function providerErrorCode(error: unknown): "TIMEOUT" | "PROVIDER_ERROR" {
  if (
    error instanceof OpenAI.APIConnectionTimeoutError ||
    (error instanceof Error && error.message.toLowerCase().includes("timeout"))
  ) {
    return "TIMEOUT";
  }
  return "PROVIDER_ERROR";
}

export async function interpretBelief(
  input: InterpretBeliefRequest,
  config: AiRuntimeConfig,
  provider: BeliefModelProvider = openAiBeliefModelProvider,
): Promise<BeliefInterpretationResult> {
  return (await interpretBeliefDetailed(input, config, provider)).result;
}

export async function interpretBeliefDetailed(
  input: InterpretBeliefRequest,
  config: AiRuntimeConfig,
  provider: BeliefModelProvider = openAiBeliefModelProvider,
): Promise<DetailedBeliefInterpretation> {
  const request = interpretBeliefRequestSchema.parse(input);
  const startedAt = performance.now();
  let retryCount = 0;
  try {
    let providerValue: unknown;
    if (config.mode === "fixture") {
      providerValue = createFixtureBeliefModel(request.text, request.locale, request.stage);
    } else {
      try {
        providerValue = await provider.parse(request, config);
      } catch {
        retryCount = 1;
        providerValue = await provider.parse(request, config);
      }
    }
    const envelope = isProviderEnvelope(providerValue) ? providerValue : undefined;
    const rawModel = envelope?.output ?? providerValue;
    const beliefModel: BeliefModel = beliefModelSchema.parse(rawModel);
    const interpretation = beliefInterpretationSchema.parse({
      beliefModel,
      provenance: {
        promptVersion: beliefModelPromptVersion,
        model: config.model,
        mode: config.mode,
        latencyMs: config.mode === "fixture" ? 0 : Math.max(0, Math.round(performance.now() - startedAt)),
        inputHash: sha256({ locale: request.locale, stage: request.stage, text: request.text }),
        outputHash: sha256(beliefModel),
      },
    });
    return {
      result: { status: "success", interpretation },
      diagnostics: {
        retryCount,
        latencyMs: interpretation.provenance.latencyMs,
        ...(envelope?.model ? { providerModel: envelope.model } : {}),
        sanitizedRawOutput: envelope?.sanitizedRawOutput ?? beliefModel,
        ...(envelope?.usage ? { usage: envelope.usage } : {}),
      },
    };
  } catch (error) {
    if (config.mode === "fixture") {
      return {
        result: {
          status: "error",
          code: "INVALID_OUTPUT",
          recoverable: true,
          mode: "fixture",
          messageKey: "ai.error.invalid",
        },
        diagnostics: { retryCount, latencyMs: 0 },
      };
    }
    return {
      result: {
        status: "error",
        code: error instanceof ZodError ? "INVALID_OUTPUT" : providerErrorCode(error),
        recoverable: true,
        mode: "openai",
        messageKey: error instanceof ZodError
          ? "ai.error.invalid"
          : providerErrorCode(error) === "TIMEOUT" ? "ai.error.timeout" : "ai.error.provider",
      },
      diagnostics: { retryCount, latencyMs: Math.max(0, Math.round(performance.now() - startedAt)) },
    };
  }
}

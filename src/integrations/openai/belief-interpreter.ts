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

export interface AiRuntimeConfig {
  readonly mode: "openai" | "fixture";
  readonly model: string;
  readonly apiKey?: string;
}

export interface BeliefModelProvider {
  parse: (request: InterpretBeliefRequest, config: AiRuntimeConfig) => Promise<unknown>;
}

function sha256(value: unknown): string {
  return createHash("sha256").update(canonicalJson(value)).digest("hex");
}

export function resolveAiRuntimeConfig(env: NodeJS.ProcessEnv): AiRuntimeConfig {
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
      maxRetries: 1,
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
    return response.output_parsed;
  },
};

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
  const request = interpretBeliefRequestSchema.parse(input);
  const startedAt = performance.now();
  try {
    const rawModel = config.mode === "fixture"
      ? createFixtureBeliefModel(request.text, request.locale, request.stage)
      : await provider.parse(request, config);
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
    return { status: "success", interpretation };
  } catch (error) {
    if (config.mode === "fixture") {
      return {
        status: "error",
        code: "INVALID_OUTPUT",
        recoverable: true,
        mode: "fixture",
        messageKey: "ai.error.invalid",
      };
    }
    return {
      status: "error",
      code: error instanceof ZodError ? "INVALID_OUTPUT" : providerErrorCode(error),
      recoverable: true,
      mode: "openai",
      messageKey: error instanceof ZodError
        ? "ai.error.invalid"
        : providerErrorCode(error) === "TIMEOUT" ? "ai.error.timeout" : "ai.error.provider",
    };
  }
}

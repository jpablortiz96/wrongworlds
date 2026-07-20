"use server";

import "server-only";
import type { BeliefInterpretationResult, InterpretBeliefRequest } from "../../core/ai/schemas";
import {
  interpretBelief,
  resolveAiRuntimeConfig,
} from "../../integrations/openai/belief-interpreter";
import { interactiveProviderAvailable } from "../../integrations/openai/interactive-policy";
import { isDeterministicE2eMode } from "../../integrations/testing/deterministic-e2e-mode";

export async function interpretBeliefAction(
  request: InterpretBeliefRequest,
): Promise<BeliefInterpretationResult> {
  const config = resolveAiRuntimeConfig(process.env);
  if (!interactiveProviderAvailable(
    config,
    isDeterministicE2eMode(process.env),
    process.env.WRONGWORLDS_DISABLE_LIVE === "1",
  )) {
    return {
      status: "error",
      code: "PROVIDER_UNAVAILABLE",
      recoverable: true,
      mode: config.mode,
      messageKey: "ai.error.provider",
    };
  }
  return interpretBelief(request, config);
}

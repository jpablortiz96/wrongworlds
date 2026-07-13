"use server";

import "server-only";
import type { BeliefInterpretationResult, InterpretBeliefRequest } from "../../core/ai/schemas";
import {
  interpretBelief,
  resolveAiRuntimeConfig,
} from "../../integrations/openai/belief-interpreter";

export async function interpretBeliefAction(
  request: InterpretBeliefRequest,
): Promise<BeliefInterpretationResult> {
  return interpretBelief(request, resolveAiRuntimeConfig(process.env));
}

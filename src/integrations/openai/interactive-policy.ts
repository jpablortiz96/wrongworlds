import type { AiRuntimeConfig } from "./belief-interpreter";

export function interactiveProviderAvailable(
  config: Pick<AiRuntimeConfig, "mode">,
  deterministicE2e: boolean,
  liveDisabled = false,
): boolean {
  if (liveDisabled) return false;
  return config.mode === "openai" || deterministicE2e;
}

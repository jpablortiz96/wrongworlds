import type { AiRuntimeConfig } from "./belief-interpreter";

export type InteractiveModeStatus = "enabled" | "disabled" | "unavailable";

export function resolveInteractiveModeStatus(
  config: Pick<AiRuntimeConfig, "mode">,
  liveDisabled = false,
): InteractiveModeStatus {
  if (liveDisabled) return "disabled";
  if (config.mode === "openai") return "enabled";
  return "unavailable";
}

export function interactiveProviderAvailable(
  config: Pick<AiRuntimeConfig, "mode">,
  deterministicE2e: boolean,
  liveDisabled = false,
): boolean {
  if (liveDisabled) return false;
  return config.mode === "openai" || deterministicE2e;
}

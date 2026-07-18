export const deterministicE2eModeValue = "deterministic";

export function isDeterministicE2eMode(env: NodeJS.ProcessEnv): boolean {
  return env.WRONGWORLDS_E2E_MODE === deterministicE2eModeValue;
}

export type BeliefContractVersion = "1.0.0" | "2.0.0";

export interface BeliefRuntimeProfile {
  readonly contractVersion: BeliefContractVersion;
  readonly runtimeProfileVersion: "belief-runtime.v1" | "belief-runtime.v2";
  readonly timeoutMs: number;
  readonly automaticRetryCount: 0 | 1;
}

const profiles: Record<BeliefContractVersion, BeliefRuntimeProfile> = {
  "1.0.0": {
    contractVersion: "1.0.0",
    runtimeProfileVersion: "belief-runtime.v1",
    timeoutMs: 8_000,
    automaticRetryCount: 1,
  },
  "2.0.0": {
    contractVersion: "2.0.0",
    runtimeProfileVersion: "belief-runtime.v2",
    timeoutMs: 15_000,
    automaticRetryCount: 0,
  },
};

export function resolveBeliefRuntimeProfile(
  contractVersion: BeliefContractVersion,
  env: Readonly<Record<string, string | undefined>>,
): BeliefRuntimeProfile {
  const base = profiles[contractVersion];
  const override = env.OPENAI_TIMEOUT_MS?.trim();
  if (!override) return base;
  const timeoutMs = Number.parseInt(override, 10);
  if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 1) {
    throw new Error("OPENAI_TIMEOUT_MS must be a positive integer.");
  }
  return { ...base, timeoutMs };
}

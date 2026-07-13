export type SimulationErrorCode =
  | "MANIFEST_INVALID"
  | "STATE_INVALID"
  | "FRAME_NOT_FOUND"
  | "INTERVENTION_NOT_ALLOWED"
  | "LEVEL_NOT_FOUND"
  | "NO_CHANGE";

export class SimulationError extends Error {
  constructor(
    public readonly code: SimulationErrorCode,
    message: string,
    public readonly details: Readonly<Record<string, unknown>> = {},
  ) {
    super(message);
    this.name = "SimulationError";
  }
}

export class ManifestValidationError extends SimulationError {
  constructor(public readonly issues: readonly string[]) {
    super("MANIFEST_INVALID", "Scenario manifest validation failed.", { issues });
    this.name = "ManifestValidationError";
  }
}

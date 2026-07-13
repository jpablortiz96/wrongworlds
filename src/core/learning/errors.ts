export type LearningErrorCode =
  | "INVALID_TRANSITION"
  | "INVALID_INPUT"
  | "EVIDENCE_INSUFFICIENT";

export class LearningError extends Error {
  constructor(
    public readonly code: LearningErrorCode,
    message: string,
    public readonly details: Readonly<Record<string, unknown>> = {},
  ) {
    super(message);
    this.name = "LearningError";
  }
}

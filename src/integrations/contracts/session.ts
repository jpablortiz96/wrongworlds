import type { EvidenceCard, EvidenceManifest } from "../../core/evidence/types";
import type { LearningCommand, LearningSession } from "../../core/learning/types";

export interface IntegrationCommandEnvelope {
  readonly contractVersion: "1.0.0";
  readonly sessionId: string;
  readonly expectedLogicalClock: number;
  readonly command: LearningCommand;
}

export interface SessionReadModel {
  readonly contractVersion: "1.0.0";
  readonly session: LearningSession;
  readonly evidenceCard?: EvidenceCard;
  readonly evidenceManifest?: EvidenceManifest;
}

// Milestone 1 defines protocol-neutral contracts only. No public transport or endpoint exists.

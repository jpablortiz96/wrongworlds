import type { ScenarioComparison, ScenarioManifest } from "../simulation/types";
import type { TransferEvidenceChoice } from "../../scenarios/bloom-station/transfer-fixture";

export type Locale = "en" | "es";
export type Confidence = "low" | "medium" | "high";
export type LearningPhase =
  | "intro"
  | "commit_belief"
  | "world_lab"
  | "fracture"
  | "rebuild"
  | "transfer"
  | "evidence_card";

export type ReconstructionConcept =
  | "multiple_causes"
  | "controlled_comparison_needed"
  | "primary_cause_not_established"
  | "campaign_may_contribute";

export const requiredReconstructionConcepts = [
  "multiple_causes",
  "controlled_comparison_needed",
  "primary_cause_not_established",
  "campaign_may_contribute",
] as const satisfies readonly ReconstructionConcept[];

export interface InitialBelief {
  readonly text: string;
  readonly confidence: Confidence;
}

export interface ExperimentRecord {
  readonly actionId: string;
  readonly comparison: ScenarioComparison;
}

export type LearningActionType =
  | "investigation_started"
  | "belief_committed"
  | "experiment_recorded"
  | "fracture_opened"
  | "fracture_reviewed"
  | "rebuild_submitted"
  | "transfer_submitted";

export interface LearningAction {
  readonly actionId: string;
  readonly sequence: number;
  readonly logicalTimestamp: `step-${number}`;
  readonly type: LearningActionType;
  readonly payload: Readonly<Record<string, unknown>>;
}

export interface FinalReflection {
  readonly text: string;
  readonly concepts: readonly ReconstructionConcept[];
  readonly supported: boolean;
}

export interface TransferResponse {
  readonly fixtureId: string;
  readonly evidenceChoice: TransferEvidenceChoice;
  readonly explanation: string;
  readonly supported: boolean;
}

export interface LearningSession {
  readonly sessionId: string;
  readonly scenarioId: string;
  readonly scenarioVersion: string;
  readonly seed: string;
  readonly locale: Locale;
  readonly phase: LearningPhase;
  readonly logicalClock: number;
  readonly actions: readonly LearningAction[];
  readonly experiments: readonly ExperimentRecord[];
  readonly fractureUnlocked: boolean;
  readonly initialBelief?: InitialBelief;
  readonly finalReflection?: FinalReflection;
  readonly transferResponse?: TransferResponse;
}

export type LearningCommand =
  | { readonly type: "SET_LOCALE"; readonly locale: Locale }
  | { readonly type: "BEGIN_INVESTIGATION" }
  | {
      readonly type: "COMMIT_BELIEF";
      readonly belief: string;
      readonly confidence: Confidence;
    }
  | { readonly type: "RECORD_EXPERIMENT"; readonly comparison: ScenarioComparison }
  | { readonly type: "OPEN_FRACTURE" }
  | { readonly type: "ACKNOWLEDGE_FRACTURE" }
  | {
      readonly type: "SUBMIT_REBUILD";
      readonly reflection: string;
      readonly concepts: readonly ReconstructionConcept[];
    }
  | {
      readonly type: "SUBMIT_TRANSFER";
      readonly evidenceChoice: TransferEvidenceChoice;
      readonly explanation: string;
    };

export interface CreateSessionInput {
  readonly sessionId: string;
  readonly locale: Locale;
  readonly manifest: Pick<ScenarioManifest, "id" | "version" | "seed">;
}

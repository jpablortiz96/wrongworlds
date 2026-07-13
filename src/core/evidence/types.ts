import type {
  Confidence,
  LearningAction,
  ReconstructionConcept,
  TransferResponse,
} from "../learning/types";
import type { ScenarioObservation } from "../simulation/types";

export type BehaviorId =
  | "temporal_comparison"
  | "controlled_comparison"
  | "population_comparison"
  | "confounder_isolation"
  | "multiple_causes_recognized"
  | "controlled_evidence_requested"
  | "transfer_supported";

export interface EvidenceFact {
  readonly factId: string;
  readonly messageKey: string;
  readonly value?: number;
  readonly sourceActionIds: readonly string[];
  readonly sourceObservationIds: readonly string[];
}

export interface EvidenceCard {
  readonly schemaVersion: "1.0.0";
  readonly sessionId: string;
  readonly scenarioId: string;
  readonly scenarioVersion: string;
  readonly initialBelief: string;
  readonly initialConfidence: Confidence;
  readonly experimentCount: number;
  readonly controlledComparisons: readonly string[];
  readonly confoundersIdentified: readonly string[];
  readonly finalReflection: string;
  readonly reconstructionConcepts: readonly ReconstructionConcept[];
  readonly transferResponse: TransferResponse;
  readonly facts: readonly EvidenceFact[];
  readonly demonstratedBehaviors: readonly BehaviorId[];
  readonly unresolvedBehaviors: readonly BehaviorId[];
  readonly limitations: readonly string[];
}

export interface EvidenceManifest {
  readonly schemaVersion: "1.0.0";
  readonly sessionId: string;
  readonly scenarioId: string;
  readonly scenarioVersion: string;
  readonly seed: string;
  readonly initialBelief: string;
  readonly initialConfidence: Confidence;
  readonly orderedActions: readonly LearningAction[];
  readonly observations: readonly ScenarioObservation[];
  readonly evidenceUnlocked: boolean;
  readonly finalReflection: string;
  readonly transferResponse: TransferResponse;
  readonly demonstratedBehaviors: readonly BehaviorId[];
  readonly unresolvedBehaviors: readonly BehaviorId[];
  readonly logicalClock: number;
}

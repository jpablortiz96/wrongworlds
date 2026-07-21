import { createEvidenceCard, createEvidenceManifest } from "../../core/evidence/projector";
import type { BeliefConstellationModel } from "../../core/ai/constellation";
import type { Milestone3EvidenceCard } from "../../core/evidence/milestone3-projector";
import type { BloomTransferSession } from "../../core/transfer/bloom-transfer";
import type { EvidenceCard, EvidenceManifest } from "../../core/evidence/types";
import { transitionLearningSession } from "../../core/learning/state-machine";
import type {
  Confidence,
  LearningCommand,
  LearningPhase,
  LearningSession,
  Locale,
} from "../../core/learning/types";
import type {
  ComparisonClassification,
  ScenarioComparison,
  ScenarioObservation,
  ScenarioState,
} from "../../core/simulation/types";
import {
  runSignalCityExperiment,
  type SignalCityExperimentId,
} from "../../scenarios/signal-city/experiments";
import { runBloomExperiment } from "../../scenarios/bloom-station/experiments";

export type ExperienceSurface = "accessible" | "immersive";

export type ExperienceIntent =
  | { readonly type: "LEARNING_COMMAND"; readonly command: LearningCommand }
  | { readonly type: "RUN_EXPERIMENT"; readonly experimentId: SignalCityExperimentId };

export interface EvidencePieceReadModel {
  readonly actionId: string;
  readonly sourceId: string;
  readonly classification: ComparisonClassification;
  readonly outcomeDelta: number;
  readonly changedFactors: readonly string[];
}

export interface ExperienceReadModel {
  readonly surface: ExperienceSurface;
  readonly locale: Locale;
  readonly phase: LearningPhase;
  readonly logicalClock: number;
  readonly initialBelief?: {
    readonly text: string;
    readonly confidence: Confidence;
  };
  readonly caseComparison: ScenarioComparison;
  readonly bloomCaseComparison: ScenarioComparison;
  readonly latestComparison?: ScenarioComparison;
  readonly worldObservation: ScenarioObservation;
  readonly worldState: ScenarioState;
  readonly activityRatio: number;
  readonly evidencePieces: readonly EvidencePieceReadModel[];
  readonly fractureUnlocked: boolean;
  readonly evidenceCard?: EvidenceCard;
  readonly evidenceManifest?: EvidenceManifest;
  readonly constellation?: BeliefConstellationModel;
  readonly bloom?: BloomTransferSession;
  readonly milestone3Evidence?: Milestone3EvidenceCard;
}

export interface ExperienceAugmentations {
  readonly constellation?: BeliefConstellationModel;
  readonly bloom?: BloomTransferSession;
  readonly milestone3Evidence?: Milestone3EvidenceCard;
}

export interface ExperienceParityAdapter {
  readonly surface: ExperienceSurface;
  apply: (session: LearningSession, intent: ExperienceIntent) => LearningSession;
  read: (session: LearningSession, augmentations?: ExperienceAugmentations) => ExperienceReadModel;
}

function applyIntent(session: LearningSession, intent: ExperienceIntent): LearningSession {
  if (intent.type === "RUN_EXPERIMENT") {
    return transitionLearningSession(session, {
      type: "RECORD_EXPERIMENT",
      comparison: runSignalCityExperiment(intent.experimentId),
    });
  }
  return transitionLearningSession(session, intent.command);
}

function getActivityRatio(
  observation: ScenarioObservation,
  reference: ScenarioComparison,
): number {
  const lower = Math.min(reference.left.outcome.value, reference.right.outcome.value);
  const upper = Math.max(reference.left.outcome.value, reference.right.outcome.value);
  if (lower === upper) return 0;
  return Math.max(0, Math.min(1, (observation.outcome.value - lower) / (upper - lower)));
}

function readSession(
  session: LearningSession,
  surface: ExperienceSurface,
  augmentations: ExperienceAugmentations = {},
): ExperienceReadModel {
  const caseComparison = runSignalCityExperiment("before-after");
  const bloomCaseComparison = runBloomExperiment("before-after");
  const latestComparison = session.experiments.at(-1)?.comparison;
  const worldObservation = latestComparison?.right ?? caseComparison.left;
  const completed =
    session.phase === "evidence_card"
      ? {
          evidenceCard: createEvidenceCard(session),
          evidenceManifest: createEvidenceManifest(session),
        }
      : {};

  return {
    surface,
    locale: session.locale,
    phase: session.phase,
    logicalClock: session.logicalClock,
    ...(session.initialBelief ? { initialBelief: session.initialBelief } : {}),
    caseComparison,
    bloomCaseComparison,
    ...(latestComparison ? { latestComparison } : {}),
    worldObservation,
    worldState: worldObservation.state,
    activityRatio: getActivityRatio(worldObservation, caseComparison),
    evidencePieces: session.experiments.map((experiment) => ({
      actionId: experiment.actionId,
      sourceId: experiment.comparison.sourceId,
      classification: experiment.comparison.classification,
      outcomeDelta: experiment.comparison.outcomeDelta,
      changedFactors: experiment.comparison.changedFactors,
    })),
    fractureUnlocked: session.fractureUnlocked,
    ...completed,
    ...augmentations,
  };
}

export function createExperienceParityAdapter(
  surface: ExperienceSurface,
): ExperienceParityAdapter {
  return {
    surface,
    apply: applyIntent,
    read: (session, augmentations) => readSession(session, surface, augmentations),
  };
}

export const accessibleExperienceAdapter = createExperienceParityAdapter("accessible");
export const immersiveExperienceAdapter = createExperienceParityAdapter("immersive");

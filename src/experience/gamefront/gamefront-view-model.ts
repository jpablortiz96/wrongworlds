import type { ReasoningChangeMap } from "../../core/ai/schemas";
import type { LearningSession, Locale } from "../../core/learning/types";
import type { JudgeEvidenceSummary } from "../../integrations/evidence/load-final-evaluation-summary";
import type { JudgeReplay } from "../../scenarios/signal-city/judge-replay";
import type { ExperienceReadModel } from "../adapters/experience-parity-adapter";

export type JudgeAct = 1 | 2 | 3 | 4 | 5;
export type TransferChoice = "temporal" | "controlled" | "opinion";
export type GamefrontFragmentId = "campaign" | "festival" | "district";
export type ConstellationNodeId =
  | "campaign_may_contribute"
  | "multiple_causes"
  | "primary_cause_not_established";
export type EchoPose = "arrival" | "investigation" | "fracture" | "rebuild" | "escape";

const fragmentDefinitions = [
  { id: "campaign", sourceId: "isolate-campaign", target: "campaign_may_contribute" },
  { id: "festival", sourceId: "isolate-festival", target: "multiple_causes" },
  { id: "district", sourceId: "compare-district", target: "primary_cause_not_established" },
] as const;

export interface GamefrontFragment {
  readonly id: GamefrontFragmentId;
  readonly sourceId: string;
  readonly target: ConstellationNodeId;
  readonly collected: boolean;
  readonly delta?: number;
  readonly actionId?: string;
}

export interface JudgeGamefrontViewModel {
  readonly locale: Locale;
  readonly act: JudgeAct;
  readonly complete: boolean;
  readonly echoPose: EchoPose;
  readonly replay: JudgeReplay;
  readonly fragments: readonly GamefrontFragment[];
  readonly evidenceCount: number;
  readonly canOpenFracture: boolean;
  readonly observedDelta: number;
  readonly signalValue: number;
  readonly bloomBefore: number;
  readonly bloomAfter: number;
  readonly reasoningChangeMap?: ReasoningChangeMap;
  readonly transferChoice?: TransferChoice;
  readonly transferGap: boolean;
  readonly bloomSuccessful: boolean;
  readonly evidenceSummary: JudgeEvidenceSummary;
}

function echoPoseFor(act: JudgeAct, complete: boolean): EchoPose {
  if (complete) return "escape";
  if (act === 1) return "arrival";
  if (act === 2 || act === 5) return "investigation";
  if (act === 3) return "fracture";
  return "rebuild";
}

export function projectJudgeGamefront(input: {
  readonly act: JudgeAct;
  readonly session: LearningSession;
  readonly readModel: ExperienceReadModel;
  readonly replay: JudgeReplay;
  readonly reasoningChangeMap?: ReasoningChangeMap;
  readonly transferChoice?: TransferChoice;
  readonly transferGap: boolean;
  readonly evidenceSummary: JudgeEvidenceSummary;
}): JudgeGamefrontViewModel {
  const complete = input.session.phase === "evidence_card";
  const fragments = fragmentDefinitions.map((definition): GamefrontFragment => {
    const piece = input.readModel.evidencePieces.find((candidate) => candidate.sourceId === definition.sourceId);
    return {
      ...definition,
      collected: piece !== undefined,
      ...(piece ? { delta: piece.outcomeDelta, actionId: piece.actionId } : {}),
    };
  });

  return {
    locale: input.session.locale,
    act: input.act,
    complete,
    echoPose: echoPoseFor(input.act, complete),
    replay: input.replay,
    fragments,
    evidenceCount: fragments.filter((fragment) => fragment.collected).length,
    canOpenFracture: fragments.every((fragment) => fragment.collected) && input.session.fractureUnlocked,
    observedDelta: input.readModel.caseComparison.outcomeDelta,
    signalValue: input.readModel.worldObservation.outcome.value,
    bloomBefore: input.readModel.bloomCaseComparison.left.outcome.value,
    bloomAfter: input.readModel.bloomCaseComparison.right.outcome.value,
    ...(input.reasoningChangeMap ? { reasoningChangeMap: input.reasoningChangeMap } : {}),
    ...(input.transferChoice ? { transferChoice: input.transferChoice } : {}),
    transferGap: input.transferGap,
    bloomSuccessful: input.readModel.bloom?.successful ?? false,
    evidenceSummary: input.evidenceSummary,
  };
}

export function getFragmentTarget(id: GamefrontFragmentId): ConstellationNodeId {
  return fragmentDefinitions.find((definition) => definition.id === id)?.target
    ?? "campaign_may_contribute";
}

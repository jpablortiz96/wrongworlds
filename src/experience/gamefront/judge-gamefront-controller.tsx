"use client";

import { useMemo, useState } from "react";
import type { ReasoningChangeMap } from "../../core/ai/schemas";
import type { LearningSession, Locale } from "../../core/learning/types";
import type { JudgeEvidenceSummary } from "../../integrations/evidence/load-final-evaluation-summary";
import type { InteractiveModeStatus } from "../../integrations/openai/interactive-policy";
import type { JudgeReplay } from "../../scenarios/signal-city/judge-replay";
import type { ExperienceReadModel, ExperienceSurface } from "../adapters/experience-parity-adapter";
import { gamefrontCopy } from "./gamefront-copy";
import type { GamefrontAssetId } from "./gamefront-assets";
import {
  getFragmentTarget,
  projectJudgeGamefront,
  type ConstellationNodeId,
  type GamefrontFragmentId,
  type JudgeAct,
  type TransferChoice,
} from "./gamefront-view-model";
import { JudgeGamefront } from "./judge-gamefront";

export interface JudgeGamefrontControllerProps {
  readonly started: boolean;
  readonly locale: Locale;
  readonly act: JudgeAct;
  readonly session: LearningSession;
  readonly replay: JudgeReplay;
  readonly reasoningChangeMap?: ReasoningChangeMap;
  readonly readModel: ExperienceReadModel;
  readonly viewMode: ExperienceSurface;
  readonly reduceMotion: boolean;
  readonly liveModeStatus: InteractiveModeStatus;
  readonly availableAssets: readonly GamefrontAssetId[];
  readonly evidenceSummary: JudgeEvidenceSummary;
  readonly transferChoice?: TransferChoice;
  readonly transferGap: boolean;
  readonly onStart: () => void;
  readonly onTryOwn: () => void;
  readonly onEnterWorld: () => void;
  readonly onCollectFragment: (id: GamefrontFragmentId) => void;
  readonly onAcknowledgeFracture: () => void;
  readonly onSubmitRebuild: () => void;
  readonly onTransferChoice: (choice: TransferChoice) => void;
  readonly onSubmitTransfer: () => void;
  readonly onRestart: () => void;
  readonly onSetViewMode: (mode: ExperienceSurface) => void;
  readonly onToggleMotion: () => void;
  readonly onSetLocale: (locale: Locale) => void;
}

export function JudgeGamefrontController(props: JudgeGamefrontControllerProps) {
  const [selectedFragment, setSelectedFragment] = useState<GamefrontFragmentId>();
  const [placements, setPlacements] = useState<Partial<Record<ConstellationNodeId, GamefrontFragmentId>>>({});
  const [puzzleMessage, setPuzzleMessage] = useState("");
  const copy = gamefrontCopy[props.locale];
  const availableAssets = useMemo(() => new Set(props.availableAssets), [props.availableAssets]);
  const model = projectJudgeGamefront({
    act: props.act,
    session: props.session,
    readModel: props.readModel,
    replay: props.replay,
    ...(props.reasoningChangeMap ? { reasoningChangeMap: props.reasoningChangeMap } : {}),
    ...(props.transferChoice ? { transferChoice: props.transferChoice } : {}),
    transferGap: props.transferGap,
    evidenceSummary: props.evidenceSummary,
  });

  const resetPuzzle = () => {
    setSelectedFragment(undefined);
    setPlacements({});
    setPuzzleMessage("");
  };

  const placeFragment = (node: ConstellationNodeId) => {
    if (!selectedFragment) {
      setPuzzleMessage(copy.selectFirst);
      return;
    }
    if (getFragmentTarget(selectedFragment) !== node) {
      setPuzzleMessage(copy.wrongNode);
      return;
    }
    setPlacements((current) => ({ ...current, [node]: selectedFragment }));
    setSelectedFragment(undefined);
    setPuzzleMessage(copy.rightNode);
  };

  return (
    <JudgeGamefront
      started={props.started}
      model={model}
      copy={copy}
      viewMode={props.viewMode}
      reduceMotion={props.reduceMotion}
      liveModeStatus={props.liveModeStatus}
      availableAssets={availableAssets}
      {...(selectedFragment ? { selectedFragment } : {})}
      placements={placements}
      puzzleMessage={puzzleMessage}
      onStart={() => { resetPuzzle(); props.onStart(); }}
      onTryOwn={props.onTryOwn}
      onEnterWorld={props.onEnterWorld}
      onCollectFragment={props.onCollectFragment}
      onSelectFragment={(id) => { setSelectedFragment(id); setPuzzleMessage(`${copy.selected}: ${id}`); }}
      onPlaceFragment={placeFragment}
      onAcknowledgeFracture={props.onAcknowledgeFracture}
      onSubmitRebuild={props.onSubmitRebuild}
      onTransferChoice={props.onTransferChoice}
      onSubmitTransfer={props.onSubmitTransfer}
      onRestart={() => { resetPuzzle(); props.onRestart(); }}
      onSetViewMode={props.onSetViewMode}
      onToggleMotion={props.onToggleMotion}
      onLanguage={() => props.onSetLocale(props.locale === "en" ? "es" : "en")}
    />
  );
}

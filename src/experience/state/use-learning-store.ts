"use client";

import { create } from "zustand";
import type { BeliefInterpretation, BeliefInterpretationResult, ReasoningChangeMap } from "../../core/ai/schemas";
import { reconcileReasoningChange } from "../../core/ai/reconcile-reasoning";
import { LearningError } from "../../core/learning/errors";
import { createLearningSession } from "../../core/learning/state-machine";
import type {
  LearningCommand,
  LearningSession,
  Locale,
} from "../../core/learning/types";
import type { SignalCityExperimentId } from "../../scenarios/signal-city/experiments";
import {
  createBloomTransferSession,
  transitionBloomTransfer,
  BloomTransferError,
  type BloomTransferCommand,
  type BloomTransferSession,
} from "../../core/transfer/bloom-transfer";
import { signalCityManifest } from "../../scenarios/signal-city/manifest";
import {
  accessibleExperienceAdapter,
  immersiveExperienceAdapter,
  type ExperienceSurface,
} from "../adapters/experience-parity-adapter";

export type WebGLStatus = "checking" | "supported" | "unavailable";

interface LearningStore {
  readonly session: LearningSession;
  readonly lastExperimentId: SignalCityExperimentId | undefined;
  readonly errorCode: string | undefined;
  readonly viewMode: ExperienceSurface;
  readonly webglStatus: WebGLStatus;
  readonly initialInterpretation: BeliefInterpretation | undefined;
  readonly revisedInterpretation: BeliefInterpretation | undefined;
  readonly interpretationStatus: "idle" | "loading" | "success" | "error";
  readonly interpretationError: BeliefInterpretationResult | undefined;
  readonly reasoningChangeMap: ReasoningChangeMap | undefined;
  readonly bloom: BloomTransferSession;
  dispatch: (command: LearningCommand) => boolean;
  runExperiment: (id: SignalCityExperimentId) => boolean;
  setLocale: (locale: Locale) => void;
  setViewMode: (viewMode: ExperienceSurface) => void;
  setWebGLStatus: (status: WebGLStatus) => void;
  clearError: () => void;
  beginInterpretation: () => void;
  receiveInterpretation: (stage: "initial" | "revised", result: BeliefInterpretationResult) => void;
  dispatchBloom: (command: BloomTransferCommand) => boolean;
  reset: (locale?: Locale) => void;
}

function initialSession(locale: Locale = "en"): LearningSession {
  return createLearningSession({
    sessionId: "local-signal-city-m1",
    locale,
    manifest: signalCityManifest,
  });
}

export const useLearningStore = create<LearningStore>((set, get) => ({
  session: initialSession(),
  lastExperimentId: undefined,
  errorCode: undefined,
  viewMode: "immersive",
  webglStatus: "checking",
  initialInterpretation: undefined,
  revisedInterpretation: undefined,
  interpretationStatus: "idle",
  interpretationError: undefined,
  reasoningChangeMap: undefined,
  bloom: createBloomTransferSession(),
  dispatch: (command) => {
    try {
      set((state) => ({
        session: (state.viewMode === "immersive"
          ? immersiveExperienceAdapter
          : accessibleExperienceAdapter
        ).apply(state.session, {
          type: "LEARNING_COMMAND",
          command,
        }),
        errorCode: undefined,
      }));
      return true;
    } catch (error) {
      set({ errorCode: error instanceof LearningError ? error.code : "UNKNOWN" });
      return false;
    }
  },
  runExperiment: (id) => {
    try {
      set((state) => ({
        session: (state.viewMode === "immersive"
          ? immersiveExperienceAdapter
          : accessibleExperienceAdapter
        ).apply(state.session, {
          type: "RUN_EXPERIMENT",
          experimentId: id,
        }),
        lastExperimentId: id,
        errorCode: undefined,
      }));
      return true;
    } catch (error) {
      set({ errorCode: error instanceof LearningError ? error.code : "UNKNOWN" });
      return false;
    }
  },
  setLocale: (locale) => {
    get().dispatch({ type: "SET_LOCALE", locale });
  },
  setViewMode: (viewMode) => set({ viewMode }),
  setWebGLStatus: (webglStatus) => set({ webglStatus }),
  clearError: () => set({ errorCode: undefined }),
  beginInterpretation: () => set({ interpretationStatus: "loading", interpretationError: undefined }),
  receiveInterpretation: (stage, result) => {
    if (result.status === "error") {
      set({ interpretationStatus: "error", interpretationError: result });
      return;
    }
    if (stage === "initial") {
      set({ initialInterpretation: result.interpretation, interpretationStatus: "success", interpretationError: undefined });
      return;
    }
    const state = get();
    set({
      revisedInterpretation: result.interpretation,
      interpretationStatus: "success",
      interpretationError: undefined,
      ...(state.initialInterpretation ? {
        reasoningChangeMap: reconcileReasoningChange(
          state.initialInterpretation.beliefModel,
          result.interpretation.beliefModel,
          state.session.experiments.map((record) => record.comparison),
          state.session.locale,
        ),
      } : {}),
    });
  },
  dispatchBloom: (command) => {
    try {
      set((state) => ({ bloom: transitionBloomTransfer(state.bloom, command), errorCode: undefined }));
      return true;
    } catch (error) {
      set({ errorCode: error instanceof BloomTransferError ? error.code : "UNKNOWN" });
      return false;
    }
  },
  reset: (locale) => set((state) => ({
    session: initialSession(locale ?? state.session.locale),
    lastExperimentId: undefined,
    errorCode: undefined,
    initialInterpretation: undefined,
    revisedInterpretation: undefined,
    interpretationStatus: "idle",
    interpretationError: undefined,
    reasoningChangeMap: undefined,
    bloom: createBloomTransferSession(),
  })),
}));

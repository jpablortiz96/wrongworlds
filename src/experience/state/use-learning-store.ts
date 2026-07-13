"use client";

import { create } from "zustand";
import { LearningError } from "../../core/learning/errors";
import { createLearningSession } from "../../core/learning/state-machine";
import type {
  LearningCommand,
  LearningSession,
  Locale,
} from "../../core/learning/types";
import type { SignalCityExperimentId } from "../../scenarios/signal-city/experiments";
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
  dispatch: (command: LearningCommand) => boolean;
  runExperiment: (id: SignalCityExperimentId) => boolean;
  setLocale: (locale: Locale) => void;
  setViewMode: (viewMode: ExperienceSurface) => void;
  setWebGLStatus: (status: WebGLStatus) => void;
  clearError: () => void;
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
}));

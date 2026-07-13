"use client";

import { create } from "zustand";
import { createEvidenceCard, createEvidenceManifest } from "../../core/evidence/projector";
import type { EvidenceCard, EvidenceManifest } from "../../core/evidence/types";
import { LearningError } from "../../core/learning/errors";
import {
  createLearningSession,
  transitionLearningSession,
} from "../../core/learning/state-machine";
import type {
  LearningCommand,
  LearningSession,
  Locale,
} from "../../core/learning/types";
import {
  runSignalCityExperiment,
  type SignalCityExperimentId,
} from "../../scenarios/signal-city/experiments";
import { signalCityManifest } from "../../scenarios/signal-city/manifest";

interface LearningStore {
  readonly session: LearningSession;
  readonly lastExperimentId: SignalCityExperimentId | undefined;
  readonly errorCode: string | undefined;
  dispatch: (command: LearningCommand) => boolean;
  runExperiment: (id: SignalCityExperimentId) => boolean;
  setLocale: (locale: Locale) => void;
  clearError: () => void;
  getEvidence: () => { card: EvidenceCard; manifest: EvidenceManifest };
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
  dispatch: (command) => {
    try {
      set((state) => ({
        session: transitionLearningSession(state.session, command),
        errorCode: undefined,
      }));
      return true;
    } catch (error) {
      set({ errorCode: error instanceof LearningError ? error.code : "UNKNOWN" });
      return false;
    }
  },
  runExperiment: (id) => {
    const comparison = runSignalCityExperiment(id);
    const succeeded = get().dispatch({ type: "RECORD_EXPERIMENT", comparison });
    if (succeeded) set({ lastExperimentId: id });
    return succeeded;
  },
  setLocale: (locale) => {
    get().dispatch({ type: "SET_LOCALE", locale });
  },
  clearError: () => set({ errorCode: undefined }),
  getEvidence: () => {
    const session = get().session;
    return {
      card: createEvidenceCard(session),
      manifest: createEvidenceManifest(session),
    };
  },
}));

import { createFixtureBeliefModel } from "../ai/fixture-interpreter";
import { reconcileReasoningChange } from "../ai/reconcile-reasoning";
import type { BeliefInterpretation } from "../ai/schemas";
import { createMilestone3EvidenceCard } from "../evidence/milestone3-projector";
import { createLearningSession, transitionLearningSession } from "../learning/state-machine";
import { createBloomTransferSession, transitionBloomTransfer } from "../transfer/bloom-transfer";
import { runSignalCityExperiment } from "../../scenarios/signal-city/experiments";
import { signalCityManifest } from "../../scenarios/signal-city/manifest";
import type { SessionReplayFixture } from "./schemas";

function fixtureInterpretation(text: string, locale: "en" | "es", stage: "initial" | "revised"): BeliefInterpretation {
  const beliefModel = createFixtureBeliefModel(text, locale, stage);
  const suffix = (text.length + beliefModel.reasoningPatterns.length).toString(16).padStart(64, "0").slice(-64);
  return {
    beliefModel,
    provenance: {
      contractVersion: "2.0.0",
      promptVersion: "belief-model.v2.1",
      runtimeProfileVersion: "belief-runtime.v2",
      effectiveTimeoutMs: 15_000,
      effectiveRetryCount: 0,
      model: "fixture-belief-v2",
      mode: "fixture",
      latencyMs: 0,
      inputHash: suffix,
      outputHash: suffix.split("").reverse().join(""),
    },
  };
}

export interface ReplayResult {
  readonly id: string;
  readonly signalPhase: string;
  readonly bloomState: string;
  readonly aiState: string;
  readonly signalActionIds: readonly string[];
  readonly bloomActionIds: readonly string[];
  readonly evidenceCardCreated: boolean;
  readonly recoveryAttempts: number;
  readonly checks: {
    readonly uniqueActions: boolean;
    readonly noPhantomComparisons: boolean;
    readonly provenanceVisible: boolean;
    readonly presentationStateExcluded: boolean;
    readonly versionsVisible: boolean;
  };
}

export function replaySession(fixture: SessionReplayFixture): ReplayResult {
  let session = createLearningSession({ sessionId: fixture.id, locale: fixture.locale, manifest: signalCityManifest });
  session = transitionLearningSession(session, { type: "BEGIN_INVESTIGATION" });
  session = transitionLearningSession(session, { type: "COMMIT_BELIEF", belief: fixture.initialBelief, confidence: "medium" });
  const initial = fixtureInterpretation(fixture.initialBelief, fixture.locale, "initial");
  for (const experimentId of fixture.signalExperiments) {
    session = transitionLearningSession(session, { type: "RECORD_EXPERIMENT", comparison: runSignalCityExperiment(experimentId) });
  }
  let bloom = createBloomTransferSession();
  let revised: BeliefInterpretation | undefined;
  let changeMap: ReturnType<typeof reconcileReasoningChange> | undefined;
  if (session.fractureUnlocked) {
    session = transitionLearningSession(session, { type: "OPEN_FRACTURE" });
    session = transitionLearningSession(session, { type: "ACKNOWLEDGE_FRACTURE" });
    try {
      session = transitionLearningSession(session, {
        type: "SUBMIT_REBUILD",
        reflection: fixture.revisedReflection,
        concepts: fixture.reconstructionConcepts,
      });
      revised = fixtureInterpretation(fixture.revisedReflection, fixture.locale, "revised");
      changeMap = reconcileReasoningChange(initial.beliefModel, revised.beliefModel, session.experiments.map((item) => item.comparison), fixture.locale);
    } catch {
      // Rejected rebuilds intentionally leave the last valid session untouched.
    }
  }
  if (session.phase === "transfer" && fixture.bloom) {
    try {
      bloom = transitionBloomTransfer(bloom, { type: "COMMIT_HYPOTHESIS", hypothesis: fixture.bloom.hypothesis });
      for (const experimentId of fixture.bloom.experiments) bloom = transitionBloomTransfer(bloom, { type: "RUN_COMPARISON", experimentId });
      bloom = transitionBloomTransfer(bloom, { type: "BEGIN_CONCLUSION" });
      bloom = transitionBloomTransfer(bloom, { type: "SUBMIT_CONCLUSION", conclusion: fixture.bloom.conclusion, concepts: fixture.bloom.concepts });
      session = transitionLearningSession(session, {
        type: "SUBMIT_TRANSFER", evidenceChoice: fixture.bloom.transferChoice, explanation: fixture.bloom.conclusion,
      });
    } catch {
      // The resulting phase and action trace are the replay result under test.
    }
  }
  const card = createMilestone3EvidenceCard({ session, initial, ...(revised ? { revised } : {}), ...(changeMap ? { changeMap } : {}), bloom });
  const bloomState = bloom.phase === "hypothesis" ? "not_started" : bloom.phase === "complete"
    ? bloom.successful ? "complete_supported" : "complete_unsupported" : "in_progress";
  const signalIds = session.actions.map((action) => action.actionId);
  const bloomIds = bloom.actions.map((action) => action.actionId);
  const observedClaims = card?.claimStates.filter((claim) => claim.claim.startsWith("comparison:")) ?? [];
  const experimentSources = new Set(session.experiments.map((item) => item.comparison.sourceId));
  return {
    id: fixture.id,
    signalPhase: session.phase,
    bloomState,
    aiState: card?.aiState ?? "not_requested",
    signalActionIds: signalIds,
    bloomActionIds: bloomIds,
    evidenceCardCreated: card !== undefined,
    recoveryAttempts: fixture.aiBehavior === "failure_recovery" ? 2 : 1,
    checks: {
      uniqueActions: new Set([...signalIds, ...bloomIds]).size === signalIds.length + bloomIds.length,
      noPhantomComparisons: observedClaims.every((claim) => experimentSources.has(claim.claim.split(":")[1] ?? "")),
      provenanceVisible: !revised || card?.aiState === "fixture",
      presentationStateExcluded: fixture.presentationActions.every((action) => !JSON.stringify(session).includes(action)),
      versionsVisible: Boolean(card?.versions.signalScenario && card.versions.bloomScenario && card.versions.simulationEngine && card.versions.learningPolicy),
    },
  };
}

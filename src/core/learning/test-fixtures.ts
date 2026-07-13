import { runSignalCityExperiment } from "../../scenarios/signal-city/experiments";
import { signalCityManifest } from "../../scenarios/signal-city/manifest";
import { createLearningSession, transitionLearningSession } from "./state-machine";
import { requiredReconstructionConcepts, type LearningSession } from "./types";

export function createCompletedTestSession(): LearningSession {
  let session = createLearningSession({
    sessionId: "completed-test-session",
    locale: "en",
    manifest: signalCityManifest,
  });
  session = transitionLearningSession(session, { type: "BEGIN_INVESTIGATION" });
  session = transitionLearningSession(session, {
    type: "COMMIT_BELIEF",
    belief: "The campaign caused the increase.",
    confidence: "high",
  });
  for (const id of ["before-after", "isolate-campaign", "isolate-festival"] as const) {
    session = transitionLearningSession(session, {
      type: "RECORD_EXPERIMENT",
      comparison: runSignalCityExperiment(id),
    });
  }
  session = transitionLearningSession(session, { type: "OPEN_FRACTURE" });
  session = transitionLearningSession(session, { type: "ACKNOWLEDGE_FRACTURE" });
  session = transitionLearningSession(session, {
    type: "SUBMIT_REBUILD",
    reflection: "Several changes contributed, so I need controlled comparisons.",
    concepts: requiredReconstructionConcepts,
  });
  return transitionLearningSession(session, {
    type: "SUBMIT_TRANSFER",
    evidenceChoice: "controlled_tutor_access",
    explanation: "Compare similar students while changing only tutoring access.",
  });
}

export const submissionManifestVersion = "wrongworlds-submission.v1" as const;

export const submissionImageSpecs = [
  { filename: "wrongworlds-hero-fracture.webp", width: 1600, height: 900, format: "webp", sourceAct: "act-3-fracture", intendedUse: "Primary README and Devpost hero" },
  { filename: "01-portal-of-belief.webp", width: 1600, height: 900, format: "webp", sourceAct: "act-1-belief", intendedUse: "Portal of Belief gallery scene" },
  { filename: "02-signal-city-investigation.webp", width: 1600, height: 900, format: "webp", sourceAct: "act-2-investigation", intendedUse: "Signal City exploration scene" },
  { filename: "03-evidence-collected.webp", width: 1600, height: 900, format: "webp", sourceAct: "act-2-investigation", intendedUse: "Evidence collection scene" },
  { filename: "04-reality-fracture.webp", width: 1600, height: 900, format: "webp", sourceAct: "act-3-fracture", intendedUse: "Causal revelation scene" },
  { filename: "05-rebuild-constellation.webp", width: 1600, height: 900, format: "webp", sourceAct: "act-4-rebuild", intendedUse: "ReasoningChangeMap puzzle scene" },
  { filename: "06-bloom-station-transfer.webp", width: 1600, height: 900, format: "webp", sourceAct: "act-5-transfer", intendedUse: "Bloom Station transfer scene" },
  { filename: "07-world-escaped.webp", width: 1600, height: 900, format: "webp", sourceAct: "act-5-escaped", intendedUse: "Victory scene" },
  { filename: "08-mobile-gamefront.webp", width: 390, height: 844, format: "webp", sourceAct: "act-3-fracture", intendedUse: "Mobile presentation and responsive proof" },
  { filename: "wrongworlds-journey.webp", width: 2400, height: 800, format: "webp", sourceAct: "acts-2-3-5", intendedUse: "Three-panel visual journey" },
] as const;

export type SubmissionImageSpec = (typeof submissionImageSpecs)[number];

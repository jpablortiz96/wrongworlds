export const signalCityTransferFixture = {
  id: "school-ai-tutor",
  version: "1.0.0",
  promptKey: "transfer.prompt",
  evidenceChoices: [
    "compare_previous_year",
    "controlled_tutor_access",
    "ask_for_testimonials",
  ],
  supportedChoice: "controlled_tutor_access",
} as const;

export type TransferEvidenceChoice =
  (typeof signalCityTransferFixture.evidenceChoices)[number];

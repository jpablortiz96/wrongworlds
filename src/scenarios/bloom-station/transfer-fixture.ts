export const bloomStationTransferFixture = {
  id: "bloom-station-transfer",
  version: "1.0.0",
  promptKey: "transfer.prompt",
  evidenceChoices: ["before-after", "isolate-irrigation", "isolate-rainfall", "compare-zone"],
  supportedChoice: "isolate-irrigation",
} as const;

export type TransferEvidenceChoice =
  (typeof bloomStationTransferFixture.evidenceChoices)[number];

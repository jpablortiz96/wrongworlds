import type { ExperimentRecord } from "../learning/types";
import type { BeliefInterpretation, ReasoningChangeMap, RelevantBeliefVariable } from "./schemas";

export type ConstellationNodeStatus = "claimed" | "considered" | "evidence" | "unexamined";
export interface ConstellationNode {
  readonly id: RelevantBeliefVariable | "sales";
  readonly status: ConstellationNodeStatus;
  readonly initial: boolean;
  readonly revised: boolean;
}
export interface BeliefConstellationModel {
  readonly nodes: readonly ConstellationNode[];
  readonly initialCause: string | undefined;
  readonly revisedCause: string | undefined;
  readonly evidenceFactors: readonly string[];
  readonly changeSummary: string | undefined;
}

const variables = ["campaign", "festival", "district", "time"] as const;

export function createBeliefConstellation(
  initial: BeliefInterpretation | undefined,
  revised: BeliefInterpretation | undefined,
  experiments: readonly ExperimentRecord[],
  changeMap?: ReasoningChangeMap,
): BeliefConstellationModel {
  const initialMentioned = new Set(initial?.beliefModel.mentionedExplanatoryVariables ?? []);
  const revisedMentioned = new Set(revised?.beliefModel.mentionedExplanatoryVariables ?? []);
  const evidenceFactors = [...new Set(experiments.flatMap((record) =>
    record.comparison.classification === "temporal" ? [] : record.comparison.changedFactors,
  ))];
  return {
    nodes: [...variables, "sales" as const].map((id) => {
      const initiallyPresent = id === "sales" ? initial !== undefined : initialMentioned.has(id);
      const revisedPresent = id === "sales" ? revised !== undefined : revisedMentioned.has(id);
      return {
        id,
        initial: initiallyPresent,
        revised: revisedPresent,
        status: evidenceFactors.includes(id) ? "evidence"
          : initiallyPresent ? "claimed"
            : revisedPresent ? "considered" : "unexamined",
      };
    }),
    initialCause: initial?.beliefModel.claimedCause,
    revisedCause: revised?.beliefModel.claimedCause,
    evidenceFactors,
    changeSummary: changeMap?.humanReadableSummary,
  };
}

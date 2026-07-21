import type { ReasoningChangeMap } from "../../../core/ai/schemas";
import type { GamefrontCopy } from "../gamefront-copy";
import type {
  ConstellationNodeId,
  GamefrontFragment,
  GamefrontFragmentId,
} from "../gamefront-view-model";
import { EvidenceInventory } from "./evidence-inventory";
import styles from "../judge-gamefront.module.css";

export function RebuildPuzzle({
  fragments,
  copy,
  reasoningChangeMap,
  selected,
  placements,
  message,
  onSelect,
  onPlace,
  onComplete,
}: {
  readonly fragments: readonly GamefrontFragment[];
  readonly copy: GamefrontCopy;
  readonly reasoningChangeMap?: ReasoningChangeMap | undefined;
  readonly selected?: GamefrontFragmentId | undefined;
  readonly placements: Readonly<Partial<Record<ConstellationNodeId, GamefrontFragmentId>>>;
  readonly message: string;
  readonly onSelect: (id: GamefrontFragmentId) => void;
  readonly onPlace: (node: ConstellationNodeId) => void;
  readonly onComplete: () => void;
}) {
  const nodes: readonly { id: ConstellationNodeId; label: string }[] = [
    { id: "campaign_may_contribute", label: copy.campaignNode },
    { id: "multiple_causes", label: copy.multipleNode },
    { id: "primary_cause_not_established", label: copy.primaryNode },
  ];
  const placedIds = Object.values(placements).filter((value): value is GamefrontFragmentId => value !== undefined);
  const complete = nodes.every((node) => placements[node.id] !== undefined) && reasoningChangeMap !== undefined;

  return (
    <div className={styles.puzzle}>
      <p className={styles.puzzleInstruction}>{copy.puzzleInstruction}</p>
      <EvidenceInventory fragments={fragments} copy={copy} {...(selected ? { selected } : {})} placedIds={placedIds} interactive onSelect={onSelect} />
      <div className={styles.constellation} aria-label={copy.act4Heading}>
        <div className={styles.keystone} data-constellation-keystone>
          <span aria-hidden="true">◇</span><strong>{copy.keystone}</strong><small>{copy.keystoneBody}</small>
        </div>
        {nodes.map((node) => (
          <button
            type="button"
            key={node.id}
            data-constellation-node={node.id}
            className={placements[node.id] ? styles.occupiedNode : ""}
            aria-label={`${node.label}. ${placements[node.id] ? copy.placed : copy.puzzleInstruction}`}
            onClick={() => onPlace(node.id)}
          >
            <span aria-hidden="true">{placements[node.id] ? "◆" : "○"}</span>
            <strong>{node.label}</strong>
            {placements[node.id] && <small>{copy.placed}: {placements[node.id]}</small>}
          </button>
        ))}
        <svg className={styles.energyPaths} viewBox="0 0 100 100" aria-hidden="true">
          <path d="M50 40 L15 20 M50 40 L85 20 M50 40 L50 82" />
        </svg>
      </div>
      <p className={styles.puzzleStatus} role="status" aria-live="polite">{complete ? copy.puzzleReady : message}</p>
      {complete && <button className={styles.primaryAction} type="button" onClick={onComplete}>{copy.enterBloom}</button>}
    </div>
  );
}

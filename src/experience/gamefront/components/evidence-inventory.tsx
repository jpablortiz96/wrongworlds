import type { GamefrontCopy } from "../gamefront-copy";
import type { GamefrontFragment, GamefrontFragmentId } from "../gamefront-view-model";
import styles from "../judge-gamefront.module.css";

function signed(value: number): string {
  return value > 0 ? `+${value}` : String(value);
}

export function EvidenceInventory({
  fragments,
  copy,
  selected,
  placedIds = [],
  interactive = false,
  onSelect,
}: {
  readonly fragments: readonly GamefrontFragment[];
  readonly copy: GamefrontCopy;
  readonly selected?: GamefrontFragmentId | undefined;
  readonly placedIds?: readonly GamefrontFragmentId[];
  readonly interactive?: boolean;
  readonly onSelect?: (id: GamefrontFragmentId) => void;
}) {
  const labels: Record<GamefrontFragmentId, string> = {
    campaign: copy.campaign,
    festival: copy.festival,
    district: copy.district,
  };
  return (
    <section className={styles.inventory} aria-label={copy.evidence}>
      {fragments.map((fragment) => {
        const placed = placedIds.includes(fragment.id);
        const content = <><span aria-hidden="true">◇</span><strong>{labels[fragment.id]}</strong><small>{fragment.delta === undefined ? "—" : signed(fragment.delta)}</small></>;
        return interactive ? (
          <button
            type="button"
            key={fragment.id}
            className={selected === fragment.id ? styles.selectedFragment : placed ? styles.placedFragment : ""}
            disabled={!fragment.collected || placed}
            aria-pressed={selected === fragment.id}
            onClick={() => onSelect?.(fragment.id)}
          >{content}</button>
        ) : (
          <div key={fragment.id} className={fragment.collected ? styles.collectedFragment : ""}>{content}</div>
        );
      })}
    </section>
  );
}

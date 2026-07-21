import type { ExperienceSurface } from "../../adapters/experience-parity-adapter";
import type { Locale } from "../../../core/learning/types";
import type { GamefrontCopy } from "../gamefront-copy";
import type { JudgeAct } from "../gamefront-view-model";
import styles from "../judge-gamefront.module.css";

export function GameHud({
  copy,
  locale,
  act,
  worldName,
  evidenceCount,
  viewMode,
  reduceMotion,
  showRestart,
  onSetViewMode,
  onToggleMotion,
  onLanguage,
  onRestart,
}: {
  readonly copy: GamefrontCopy;
  readonly locale: Locale;
  readonly act: JudgeAct;
  readonly worldName: string;
  readonly evidenceCount: number;
  readonly viewMode: ExperienceSurface;
  readonly reduceMotion: boolean;
  readonly showRestart: boolean;
  readonly onSetViewMode: (mode: ExperienceSurface) => void;
  readonly onToggleMotion: () => void;
  readonly onLanguage: () => void;
  readonly onRestart: () => void;
}) {
  return (
    <header className={styles.hud}>
      <div className={styles.hudIdentity}>
        <p>{copy.museum}</p>
        <h1>WrongWorlds</h1>
        <strong>{worldName}</strong>
      </div>
      <nav className={styles.actNodes} aria-label={`${copy.act} ${act} / 5`}>
        <ol>{copy.acts.map((label, index) => (
          <li key={label} className={index + 1 < act ? styles.complete : index + 1 === act ? styles.current : ""} aria-current={index + 1 === act ? "step" : undefined}>
            <span aria-hidden="true">{index + 1}</span><small>{label}</small>
          </li>
        ))}</ol>
      </nav>
      <div className={styles.hudEvidence} aria-label={`${copy.evidence}: ${evidenceCount} / 3`}>
        <span aria-hidden="true">◇</span><strong>{evidenceCount}/3</strong><small>{copy.evidence}</small>
      </div>
      <div className={styles.hudTools}>
        <span className={styles.replayBadge}>{copy.replay}</span>
        <button type="button" disabled title={copy.soundHint}>{copy.soundUnavailable}</button>
        <button type="button" aria-pressed={viewMode === "accessible"} onClick={() => onSetViewMode(viewMode === "accessible" ? "immersive" : "accessible")}>
          {viewMode === "accessible" ? copy.illustrated : copy.accessible}
        </button>
        <button type="button" aria-pressed={reduceMotion} onClick={onToggleMotion}>{copy.reduceMotion}</button>
        <button type="button" onClick={onLanguage}>{locale === "en" ? "ES" : "EN"}</button>
        {showRestart && <button type="button" onClick={onRestart}>{copy.restart}</button>}
      </div>
    </header>
  );
}

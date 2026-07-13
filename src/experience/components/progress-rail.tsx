import type { LearningPhase } from "../../core/learning/types";
import { translate, type Locale, type TranslationKey } from "../../i18n/translations";

const phases = [
  "intro",
  "commit_belief",
  "world_lab",
  "fracture",
  "rebuild",
  "transfer",
  "evidence_card",
] as const satisfies readonly LearningPhase[];

export function ProgressRail({ phase, locale }: { phase: LearningPhase; locale: Locale }) {
  const currentIndex = phases.indexOf(phase);
  return (
    <nav className="progressRail" aria-label={translate(locale, "progress.label")}>
      <ol>
        {phases.map((item, index) => (
          <li
            key={item}
            className={index < currentIndex ? "complete" : index === currentIndex ? "current" : ""}
            aria-current={index === currentIndex ? "step" : undefined}
          >
            <span className="progressDot" aria-hidden="true" />
            <span>{translate(locale, `phase.${item}` as TranslationKey)}</span>
          </li>
        ))}
      </ol>
    </nav>
  );
}

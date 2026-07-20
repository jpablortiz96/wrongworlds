import type { LearningPhase } from "../../core/learning/types";
import { translate, type Locale } from "../../i18n/translations";

const acts = {
  en: ["Belief", "World", "Fracture", "Rebuild", "Transfer"],
  es: ["Creencia", "Mundo", "Fractura", "Reconstrucción", "Transferencia"],
} as const;

const phaseAct: Record<LearningPhase, number> = {
  intro: 0,
  commit_belief: 0,
  world_lab: 1,
  fracture: 2,
  rebuild: 3,
  transfer: 4,
  evidence_card: 4,
};

export function ProgressRail({
  phase,
  locale,
  act,
}: {
  phase: LearningPhase;
  locale: Locale;
  act?: number;
}) {
  const currentIndex = act === undefined ? phaseAct[phase] : Math.max(0, Math.min(4, act - 1));
  const labels = acts[locale];
  return (
    <nav className="progressRail" aria-label={translate(locale, "progress.label")}>
      <ol>
        {labels.map((label, index) => (
          <li
            key={label}
            className={index < currentIndex ? "complete" : index === currentIndex ? "current" : ""}
            aria-current={index === currentIndex ? "step" : undefined}
          >
            <span className="progressDot" aria-hidden="true" />
            <span>{index + 1}. {label}</span>
          </li>
        ))}
      </ol>
      <p className="srStatus" aria-live="polite">
        {locale === "es" ? `Acto ${currentIndex + 1} de 5: ${labels[currentIndex]}` : `Act ${currentIndex + 1} of 5: ${labels[currentIndex]}`}
      </p>
    </nav>
  );
}

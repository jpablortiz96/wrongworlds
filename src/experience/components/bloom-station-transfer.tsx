import { useEffect, useRef, useState, type FormEvent } from "react";
import type {
  BloomConclusionConcept,
  BloomTransferSession,
} from "../../core/transfer/bloom-transfer";
import { bloomExperimentIds, type BloomExperimentId } from "../../scenarios/bloom-station/experiments";
import type { Locale } from "../../core/learning/types";

const copy = {
  en: {
    kicker: "Stage 05 / Transfer Exhibit 02", heading: "Bloom Station",
    case: "Plant growth rose from 80 to 142 units after irrigation was activated. Rainfall and growing zone changed at the same time.",
    hypothesis: "What do you think produced the increase?", commit: "Commit transfer hypothesis",
    investigate: "Test the greenhouse record", run: "Run comparison", conclude: "Build conclusion",
    conclusion: "What does your evidence support?", submit: "Complete transfer and build Evidence Card",
    beforeAfter: "Before vs. after (+62)", irrigation: "Irrigation off vs. on", rainfall: "Normal vs. wet rainfall", zone: "Outer beds vs. glasshouse",
    c1: "Before-and-after alone is insufficient", c2: "Another factor may contribute", c3: "Some uncertainty remains",
    recorded: "recorded", changed: "changed", held: "held constant", units: "growth units",
  },
  es: {
    kicker: "Etapa 05 / Exhibici\u00f3n de Transferencia 02", heading: "Bloom Station",
    case: "El crecimiento vegetal subi\u00f3 de 80 a 142 unidades despu\u00e9s de activar el riego. La lluvia y la zona de cultivo cambiaron al mismo tiempo.",
    hypothesis: "\u00bfQu\u00e9 crees que produjo el aumento?", commit: "Confirmar hip\u00f3tesis de transferencia",
    investigate: "Pon a prueba el registro del invernadero", run: "Ejecutar comparaci\u00f3n", conclude: "Construir conclusi\u00f3n",
    conclusion: "\u00bfQu\u00e9 respalda tu evidencia?", submit: "Completar transferencia y crear Tarjeta de Evidencia",
    beforeAfter: "Antes frente a despu\u00e9s (+62)", irrigation: "Riego apagado frente a activo", rainfall: "Lluvia normal frente a intensa", zone: "Cultivo exterior frente a invernadero",
    c1: "Antes/despu\u00e9s por s\u00ed solo es insuficiente", c2: "Otro factor puede contribuir", c3: "Permanece cierta incertidumbre",
    recorded: "registrada", changed: "cambi\u00f3", held: "constante", units: "unidades de crecimiento",
  },
} as const;

const experimentLabels: Record<BloomExperimentId, keyof typeof copy.en> = {
  "before-after": "beforeAfter", "isolate-irrigation": "irrigation",
  "isolate-rainfall": "rainfall", "compare-zone": "zone",
};
const conceptLabels: Record<BloomConclusionConcept, keyof typeof copy.en> = {
  before_after_insufficient: "c1", alternative_contributor: "c2", remaining_uncertainty: "c3",
};

interface BloomStationTransferProps {
  locale: Locale;
  session: BloomTransferSession;
  commitHypothesis: (text: string) => boolean;
  runComparison: (id: BloomExperimentId) => boolean;
  beginConclusion: () => boolean;
  complete: (text: string, concepts: readonly BloomConclusionConcept[]) => boolean;
}

export function BloomStationTransfer(props: BloomStationTransferProps) {
  const { locale, session } = props;
  const t = copy[locale];
  const [hypothesis, setHypothesis] = useState("");
  const [experiment, setExperiment] = useState<BloomExperimentId>("before-after");
  const [conclusion, setConclusion] = useState("");
  const [concepts, setConcepts] = useState<BloomConclusionConcept[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus({ preventScroll: true }), []);
  const submitHypothesis = (event: FormEvent) => { event.preventDefault(); props.commitHypothesis(hypothesis); };
  const submitExperiment = (event: FormEvent) => { event.preventDefault(); props.runComparison(experiment); };
  const submitConclusion = (event: FormEvent) => { event.preventDefault(); props.complete(conclusion, concepts); };
  const toggle = (concept: BloomConclusionConcept) => setConcepts((current) =>
    current.includes(concept) ? current.filter((item) => item !== concept) : [...current, concept],
  );

  return (
    <section className="phasePanel bloomTransfer" aria-labelledby="phase-heading">
      <p className="kicker">{t.kicker}</p>
      <h2 id="phase-heading" ref={headingRef} tabIndex={-1}>{t.heading}</h2>
      <div className="bloomWorld" role="img" aria-label={t.case}>
        <div className="bloomRain" aria-hidden="true" />
        <div className="bloomGlasshouse" aria-hidden="true"><i /><i /><i /><i /><i /></div>
        <div className="bloomReadout"><strong>80 → 142</strong><span>{t.units}</span></div>
      </div>
      <p className="lede">{t.case}</p>

      {session.phase === "hypothesis" && <form onSubmit={submitHypothesis}>
        <label htmlFor="bloom-hypothesis">{t.hypothesis}</label>
        <textarea id="bloom-hypothesis" rows={4} required value={hypothesis} onChange={(event) => setHypothesis(event.target.value)} />
        <button className="primaryButton" type="submit">{t.commit}</button>
      </form>}

      {session.phase === "investigate" && <>
        <h3>{t.investigate}</h3>
        <form onSubmit={submitExperiment}>
          <fieldset className="choiceGrid"><legend>{t.investigate}</legend>
            {bloomExperimentIds.map((id) => <label key={id}>
              <input type="radio" name="bloom-experiment" checked={experiment === id} onChange={() => setExperiment(id)} />
              <span>{t[experimentLabels[id]]}</span>
            </label>)}
          </fieldset>
          <button className="secondaryButton" type="submit">{t.run}</button>
        </form>
        <ol className="experimentHistory">
          {session.comparisons.map((comparison) => <li key={comparison.comparisonId}>
            <strong>{t[experimentLabels[(comparison.sourceId === "before-to-after" ? "before-after" : comparison.sourceId) as BloomExperimentId]]}</strong>
            <span>{comparison.outcomeDelta > 0 ? "+" : ""}{comparison.outcomeDelta} · {t.changed}: {comparison.changedFactors.join(", ")} · {t.held}: {comparison.heldConstantFactors.join(", ")}</span>
          </li>)}
        </ol>
        <button className="primaryButton" type="button" onClick={props.beginConclusion}>{t.conclude}</button>
      </>}

      {session.phase === "conclude" && <form onSubmit={submitConclusion}>
        <label htmlFor="bloom-conclusion">{t.conclusion}</label>
        <textarea id="bloom-conclusion" rows={5} required value={conclusion} onChange={(event) => setConclusion(event.target.value)} />
        <fieldset className="conceptChecklist"><legend>{t.conclusion}</legend>
          {(Object.keys(conceptLabels) as BloomConclusionConcept[]).map((concept) => <label key={concept}>
            <input type="checkbox" checked={concepts.includes(concept)} onChange={() => toggle(concept)} />
            <span>{t[conceptLabels[concept]]}</span>
          </label>)}
        </fieldset>
        <button className="primaryButton" type="submit">{t.submit}</button>
      </form>}
    </section>
  );
}

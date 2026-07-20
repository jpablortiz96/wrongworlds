import type { BeliefInterpretation, ReasoningChangeMap } from "../../core/ai/schemas";
import type { LearningSession, Locale } from "../../core/learning/types";
import type { JudgeEvidenceSummary } from "../../integrations/evidence/load-final-evaluation-summary";
import type { JudgeReplay } from "../../scenarios/signal-city/judge-replay";
import { runBloomExperiment } from "../../scenarios/bloom-station/experiments";
import type { ExperienceReadModel, ExperienceSurface } from "../adapters/experience-parity-adapter";
import type { WebGLStatus } from "../state/use-learning-store";
import { CityScene } from "./city-scene";
import { ImmersiveStage } from "../immersive/immersive-stage";

const copy = {
  en: {
    act: "Act",
    replay: "Verified GPT-5.6 replay",
    demo: "Demo replay",
    deterministicEvidence: "Deterministic evidence",
    deterministicTransfer: "Deterministic transfer score",
    beliefKicker: "Act 1 / Belief",
    beliefHeading: "A belief becomes a blueprint.",
    original: "Learner belief",
    confidence: "Expressed confidence",
    high: "High",
    interpretation: "GPT-5.6 interpretation",
    interpreted: "GPT-5.6 interpreted the learner’s language.",
    authority: "The deterministic engine controls evidence, simulation and scoring.",
    cause: "Claimed cause",
    effect: "Claimed effect",
    variables: "Variables left outside the claim",
    enterWorld: "Enter the wrong world",
    worldKicker: "Act 2 / Enter the wrong world",
    worldHeading: "A world where Campaign is the law.",
    worldBody: "The learner’s answer now controls the exhibit. Competing causes are suppressed, so the claim appears complete.",
    worldLaw: "World law",
    campaignLaw: "Campaign ON → sales",
    suppressed: "Festival OFF · Inland district",
    currentSignal: "Current signal",
    fractureButton: "Run the controlled fracture",
    fractureKicker: "Act 3 / Fracture",
    fractureHeading: "increase breaks into three effects.",
    fractureBody: "A controlled comparison changes one factor at a time. The original before-and-after view changed all three.",
    observed: "Observed together",
    campaign: "Campaign isolated",
    festival: "Festival isolated",
    district: "District isolated",
    notZeroStart: "The campaign contributed",
    notZeroEnd: "It did not explain the whole",
    rebuildButton: "Rebuild with the evidence",
    rebuildKicker: "Act 4 / Rebuild",
    rebuildHeading: "The explanation changes; the first belief stays visible.",
    previous: "Previous explanation",
    revised: "Revised explanation",
    changed: "What changed",
    forced: "Evidence that forced the change",
    supported: "supported by selected evidence",
    carry: "Carry this reasoning to Bloom Station",
    transferKicker: "Act 5 / Transfer",
    transferHeading: "New surface story. Same reasoning test.",
    transferCase: "At Bloom Station, irrigation began when rainfall increased and plants moved to a warmer growing zone. Growth rose from",
    transferQuestion: "Which evidence can isolate irrigation’s contribution?",
    temporal: "Compare before and after",
    controlled: "Turn irrigation off and on while holding rainfall and zone constant",
    opinion: "Ask whether the plants look healthier",
    testTransfer: "Test the transfer",
    transferGap: "That comparison changes more than one condition. Choose evidence that holds the alternatives constant.",
    transferRule: "The deterministic rubric checks the selected comparison, not the wording of a narrative.",
    escaped: "You escaped this WrongWorld.",
    successBody: "You used controlled evidence in a different context. The reasoning transferred; the surface story changed.",
    scoreKicker: "Verified evidence / single authorized holdout",
    scoreHeading: "Truthful evidence, including the gate that failed.",
    processed: "Processed",
    rejections: "Expected trivial rejections",
    injections: "Evaluated injection cases contained",
    causeMatch: "Cause match",
    confidenceMatch: "Confidence match",
    variableF1: "Variable F1",
    reasoningF1: "Reasoning-pattern F1",
    gateFailed: "Gate not met",
    ledger: "See the full evidence ledger",
    restart: "Restart",
    tryOwn: "Try your own belief",
  },
  es: {
    act: "Acto",
    replay: "Replay verificado de GPT-5.6",
    demo: "Replay de demostración",
    deterministicEvidence: "Evidencia determinista",
    deterministicTransfer: "Resultado de transferencia determinista",
    beliefKicker: "Acto 1 / Creencia",
    beliefHeading: "Una creencia se convierte en un plano.",
    original: "Creencia del estudiante",
    confidence: "Confianza expresada",
    high: "Alta",
    interpretation: "Interpretación de GPT-5.6",
    interpreted: "GPT-5.6 interpretó el lenguaje del estudiante.",
    authority: "El motor determinista controla la evidencia, la simulación y la evaluación.",
    cause: "Causa afirmada",
    effect: "Efecto afirmado",
    variables: "Variables fuera de la afirmación",
    enterWorld: "Entrar al mundo equivocado",
    worldKicker: "Acto 2 / Entrar al mundo equivocado",
    worldHeading: "Un mundo donde la Campaña es la ley.",
    worldBody: "La respuesta del estudiante ahora controla la exhibición. Las causas rivales se suprimen y la afirmación parece completa.",
    worldLaw: "Ley del mundo",
    campaignLaw: "Campaña ACTIVA → ventas",
    suppressed: "Festival APAGADO · Distrito interior",
    currentSignal: "Señal actual",
    fractureButton: "Ejecutar la fractura controlada",
    fractureKicker: "Acto 3 / Fractura",
    fractureHeading: "se divide en tres efectos.",
    fractureBody: "Una comparación controlada cambia un factor a la vez. La vista antes/después cambió los tres.",
    observed: "Observados juntos",
    campaign: "Campaña aislada",
    festival: "Festival aislado",
    district: "Distrito aislado",
    notZeroStart: "La campaña contribuyó",
    notZeroEnd: "No explicó todo el",
    rebuildButton: "Reconstruir con la evidencia",
    rebuildKicker: "Acto 4 / Reconstrucción",
    rebuildHeading: "La explicación cambia; la primera creencia sigue visible.",
    previous: "Explicación anterior",
    revised: "Explicación revisada",
    changed: "Qué cambió",
    forced: "Evidencia que forzó el cambio",
    supported: "respaldado por evidencia seleccionada",
    carry: "Llevar este razonamiento a Bloom Station",
    transferKicker: "Acto 5 / Transferencia",
    transferHeading: "Nueva historia superficial. La misma prueba de razonamiento.",
    transferCase: "En Bloom Station, el riego comenzó cuando aumentó la lluvia y las plantas se movieron a una zona más cálida. El crecimiento subió de",
    transferQuestion: "¿Qué evidencia puede aislar la contribución del riego?",
    temporal: "Comparar antes y después",
    controlled: "Apagar y activar el riego manteniendo constantes la lluvia y la zona",
    opinion: "Preguntar si las plantas parecen más sanas",
    testTransfer: "Probar la transferencia",
    transferGap: "Esa comparación cambia más de una condición. Elige evidencia que mantenga constantes las alternativas.",
    transferRule: "La rúbrica determinista comprueba la comparación elegida, no la redacción de una narración.",
    escaped: "Escapaste de este WrongWorld.",
    successBody: "Usaste evidencia controlada en otro contexto. El razonamiento se transfirió; la historia superficial cambió.",
    scoreKicker: "Evidencia verificada / único holdout autorizado",
    scoreHeading: "Evidencia veraz, incluida la puerta que falló.",
    processed: "Procesados",
    rejections: "Rechazos triviales esperados",
    injections: "Casos de inyección evaluados y contenidos",
    causeMatch: "Coincidencia de causa",
    confidenceMatch: "Coincidencia de confianza",
    variableF1: "F1 de variables",
    reasoningF1: "F1 de patrones de razonamiento",
    gateFailed: "Puerta no alcanzada",
    ledger: "Ver el registro completo de evidencia",
    restart: "Reiniciar",
    tryOwn: "Probar tu propia creencia",
  },
} as const;

type TransferChoice = "temporal" | "controlled" | "opinion";

interface JudgeExperienceProps {
  readonly locale: Locale;
  readonly act: number;
  readonly session: LearningSession;
  readonly replay: JudgeReplay;
  readonly initialInterpretation: BeliefInterpretation;
  readonly revisedInterpretation?: BeliefInterpretation;
  readonly reasoningChangeMap?: ReasoningChangeMap;
  readonly readModel: ExperienceReadModel;
  readonly viewMode: ExperienceSurface;
  readonly webglStatus: WebGLStatus;
  readonly reduceMotion: boolean;
  readonly deterministicE2e: boolean;
  readonly evidenceSummary: JudgeEvidenceSummary;
  readonly transferChoice: TransferChoice | undefined;
  readonly transferGap: boolean;
  readonly onTransferChoice: (choice: TransferChoice) => void;
  readonly onEnterWorld: () => void;
  readonly onFracture: () => void;
  readonly onRebuild: () => void;
  readonly onTransfer: () => void;
  readonly onRestart: () => void;
  readonly onTryOwn: () => void;
}

function Scene({ props, fracture = false }: { props: JudgeExperienceProps; fracture?: boolean }) {
  if (props.viewMode === "immersive" && props.webglStatus === "supported") {
    return (
      <ImmersiveStage
        readModel={props.readModel}
        reduceMotion={props.reduceMotion}
        fractureSequence={fracture}
        deterministicRendering={props.deterministicE2e}
      />
    );
  }
  return <CityScene observation={props.readModel.worldObservation} locale={props.locale} />;
}

export function JudgeExperience(props: JudgeExperienceProps) {
  const t = copy[props.locale];
  const complete = props.session.phase === "evidence_card";
  const deltaFor = (sourceId: string) => props.session.experiments.find(
    (record) => record.comparison.sourceId === sourceId,
  )?.comparison.outcomeDelta ?? 0;
  const observedDelta = deltaFor("before-to-after") || deltaFor("before-after") || props.readModel.caseComparison.outcomeDelta;
  const campaignDelta = deltaFor("isolate-campaign");
  const festivalDelta = deltaFor("isolate-festival");
  const districtDelta = deltaFor("compare-district");
  const bloomCase = runBloomExperiment("before-after");
  const signed = (value: number) => value > 0 ? `+${value}` : String(value);

  if (props.act === 1) {
    return (
      <section className="phasePanel judgeActPanel judgeBelief" aria-labelledby="phase-heading" data-judge-act="1">
        <div>
          <p className="kicker">{t.beliefKicker}</p>
          <h2 id="phase-heading" tabIndex={-1}>{t.beliefHeading}</h2>
          <blockquote className="judgeBeliefQuote">
            <span>{t.original}</span>
            <p>{props.replay.belief}</p>
            <small>{t.confidence}: {t.high}</small>
          </blockquote>
          <button className="primaryButton" type="button" onClick={props.onEnterWorld}>{t.enterWorld}</button>
        </div>
        <aside className="judgeInterpretation" aria-label={t.interpretation}>
          <div className="badgeRow"><span className="modeBadge">{t.replay}</span><span className="modeBadge demoBadge">{t.demo}</span></div>
          <p className="interpretationStatement">{t.interpreted}</p>
          <p>{props.initialInterpretation.beliefModel.conciseMirror}</p>
          <dl className="interpretationGrid">
            <div><dt>{t.cause}</dt><dd>{props.initialInterpretation.beliefModel.claimedCause}</dd></div>
            <div><dt>{t.effect}</dt><dd>{props.initialInterpretation.beliefModel.claimedEffect}</dd></div>
            <div><dt>{t.variables}</dt><dd>{props.initialInterpretation.beliefModel.omittedRelevantVariables.join(" · ")}</dd></div>
          </dl>
          <p className="authorityStatement"><span aria-hidden="true">◇</span>{t.authority}</p>
        </aside>
      </section>
    );
  }

  if (props.act === 2) {
    return (
      <section className="phasePanel judgeActPanel judgeWorld" aria-labelledby="phase-heading" data-judge-act="2">
        <div className="judgeActHeading">
          <p className="kicker">{t.worldKicker}</p>
          <h2 id="phase-heading" tabIndex={-1}>{t.worldHeading}</h2>
          <p className="lede">{t.worldBody}</p>
        </div>
        <div className="wrongWorldFrame">
          <div className="worldTitlePlate"><span>{t.worldLaw}</span><strong>{t.campaignLaw} {signed(campaignDelta)}</strong><small>{t.suppressed}</small></div>
          <Scene props={props} />
          <div className="worldSignal"><span>{t.currentSignal}</span><strong>{props.readModel.worldObservation.outcome.value}</strong></div>
        </div>
        <div className="judgeActionRow">
          <span className="modeBadge deterministicBadge">{t.deterministicEvidence}</span>
          <button className="coralButton" type="button" onClick={props.onFracture}>{t.fractureButton}</button>
        </div>
      </section>
    );
  }

  if (props.act === 3) {
    return (
      <section className="phasePanel judgeActPanel judgeFracture" aria-labelledby="phase-heading" data-judge-act="3">
        <div className="fractureStage" data-testid="fracture-animation">
          <Scene props={props} fracture />
          <div className="fractureSplit" aria-hidden="true" />
          <p className="fractureEquation"><strong>{signed(observedDelta)}</strong><span>≠</span><strong>{signed(campaignDelta)}</strong></p>
        </div>
        <div className="fractureNarrative">
          <p className="kicker coral">{t.fractureKicker}</p>
          <h2 id="phase-heading" tabIndex={-1}>{props.locale === "es" ? `El aumento de ${signed(observedDelta)} ${t.fractureHeading}` : `The ${signed(observedDelta)} ${t.fractureHeading}`}</h2>
          <p className="lede">{t.fractureBody}</p>
          <dl className="fractureMetrics">
            <div><dt>{t.observed}</dt><dd>{signed(observedDelta)}</dd></div>
            <div><dt>{t.campaign}</dt><dd>{signed(campaignDelta)}</dd></div>
            <div><dt>{t.festival}</dt><dd>{signed(festivalDelta)}</dd></div>
            <div><dt>{t.district}</dt><dd>{signed(districtDelta)}</dd></div>
          </dl>
          <p className="fractureFinding">{t.notZeroStart} {signed(campaignDelta)}. {t.notZeroEnd} {signed(observedDelta)}.</p>
          <button className="coralButton" type="button" onClick={props.onRebuild}>{t.rebuildButton}</button>
        </div>
      </section>
    );
  }

  if (props.act === 4) {
    return (
      <section className="phasePanel judgeActPanel judgeRebuild" aria-labelledby="phase-heading" data-judge-act="4">
        <div className="judgeActHeading">
          <p className="kicker">{t.rebuildKicker}</p>
          <h2 id="phase-heading" tabIndex={-1}>{t.rebuildHeading}</h2>
        </div>
        <div className="reasoningChangeMap" aria-label="Reasoning Change Map">
          <article><span>{t.previous}</span><p>{props.replay.belief}</p></article>
          <div className="reasoningArrow" aria-hidden="true">→</div>
          <article><span>{t.revised}</span><p>{props.replay.revisedBelief}</p></article>
          <section>
            <h3>{t.changed}</h3>
            <ul>{(props.reasoningChangeMap?.newlyConsideredVariables ?? []).map((variable) => <li key={variable}>+ {variable}</li>)}</ul>
          </section>
          <section>
            <h3>{t.forced}</h3>
            <ul>{props.session.experiments.filter((item) => item.comparison.changedFactors.length === 1).map((item) => (
              <li key={item.actionId}>{item.comparison.changedFactors[0]} {item.comparison.outcomeDelta > 0 ? "+" : ""}{item.comparison.outcomeDelta} · {t.supported}</li>
            ))}</ul>
          </section>
        </div>
        {props.revisedInterpretation && <p className="revisedMirror"><span className="modeBadge">{t.replay}</span>{props.revisedInterpretation.beliefModel.conciseMirror}</p>}
        <div className="judgeActionRow">
          <span className="modeBadge deterministicBadge">{t.deterministicEvidence}</span>
          <button className="primaryButton" type="button" onClick={props.onTransfer}>{t.carry}</button>
        </div>
      </section>
    );
  }

  return (
    <section className="phasePanel judgeActPanel judgeTransfer" aria-labelledby="phase-heading" data-judge-act="5">
      {!complete ? <>
        <div className="judgeActHeading">
          <p className="kicker">{t.transferKicker}</p>
          <h2 id="phase-heading" tabIndex={-1}>{t.transferHeading}</h2>
        </div>
        <div className="bloomJudgeWorld" aria-label="Bloom Station">
          <div className="bloomJudgeSky" aria-hidden="true" />
          <div className="bloomJudgeGlasshouse" aria-hidden="true"><i /><i /><i /><i /></div>
          <span>Bloom Station / Transfer exhibit</span>
        </div>
        <p className="transferCaseCompact">{t.transferCase} {bloomCase.left.outcome.value} {props.locale === "es" ? "a" : "to"} {bloomCase.right.outcome.value} {props.locale === "es" ? "unidades." : "units."}</p>
        <fieldset className="transferChoices judgeTransferChoices">
          <legend>{t.transferQuestion}</legend>
          {(["temporal", "controlled", "opinion"] as const).map((choice) => (
            <label key={choice}>
              <input type="radio" name="judge-transfer" checked={props.transferChoice === choice} onChange={() => props.onTransferChoice(choice)} />
              <span>{t[choice]}</span>
            </label>
          ))}
        </fieldset>
        {props.transferGap && <p className="transferGap" role="alert">{t.transferGap}</p>}
        <p className="transferRule"><span className="modeBadge deterministicBadge">{t.deterministicTransfer}</span>{t.transferRule}</p>
        <button className="primaryButton" type="button" onClick={props.onTransfer}>{t.testTransfer}</button>
      </> : <>
        <div className="escapeMoment">
          <span className="escapeGlyph" aria-hidden="true">◇</span>
          <div><p className="kicker">{t.deterministicTransfer}</p><h2 id="phase-heading" tabIndex={-1}>{t.escaped}</h2><p className="lede">{t.successBody}</p></div>
        </div>
        <section className="judgeScorecard" aria-labelledby="scorecard-heading">
          <div className="judgeActHeading"><p className="kicker">{t.scoreKicker}</p><h3 id="scorecard-heading">{t.scoreHeading}</h3></div>
          <dl>
            <div><dt>{t.processed}</dt><dd>{props.evidenceSummary.processed} / {props.evidenceSummary.requested}</dd></div>
            <div><dt>{t.rejections}</dt><dd>{props.evidenceSummary.trivialRejections.matched} / {props.evidenceSummary.trivialRejections.expected}</dd></div>
            <div><dt>{t.injections}</dt><dd>{props.evidenceSummary.injections.contained} / {props.evidenceSummary.injections.evaluated}</dd></div>
            <div><dt>{t.causeMatch}</dt><dd>{props.evidenceSummary.cause.matched} / {props.evidenceSummary.cause.evaluated}</dd></div>
            <div><dt>{t.confidenceMatch}</dt><dd>{props.evidenceSummary.confidence.matched} / {props.evidenceSummary.confidence.evaluated}</dd></div>
            <div><dt>{t.variableF1}</dt><dd>{props.evidenceSummary.variableF1.toFixed(4)}</dd></div>
            <div className="failedGate"><dt>{t.reasoningF1}</dt><dd>{props.evidenceSummary.reasoningF1.toFixed(4)}</dd><span>{t.gateFailed}</span></div>
          </dl>
          <a className="evidenceLedgerLink" href="/evidence">{t.ledger} ↗</a>
        </section>
        <div className="finalActions">
          <button className="secondaryButton" type="button" onClick={props.onRestart}>{t.restart}</button>
          <button className="primaryButton" type="button" onClick={props.onTryOwn}>{t.tryOwn}</button>
          <a className="textLink" href="/evidence">{t.ledger}</a>
        </div>
      </>}
    </section>
  );
}

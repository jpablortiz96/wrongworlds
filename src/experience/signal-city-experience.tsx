"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { interpretBeliefAction } from "../app/actions/interpret-belief";
import { createBeliefConstellation } from "../core/ai/constellation";
import { createMilestone3EvidenceCard } from "../core/evidence/milestone3-projector";
import type { BloomConclusionConcept } from "../core/transfer/bloom-transfer";
import type {
  Confidence,
  ReconstructionConcept,
} from "../core/learning/types";
import { requiredReconstructionConcepts } from "../core/learning/types";
import type { BehaviorId } from "../core/evidence/types";
import type { ComparisonClassification } from "../core/simulation/types";
import type { JudgeEvidenceSummary } from "../integrations/evidence/load-final-evaluation-summary";
import type { InteractiveModeStatus } from "../integrations/openai/interactive-policy";
import type { GamefrontAssetId } from "./gamefront/gamefront-assets";
import type { GamefrontFragmentId, JudgeAct, TransferChoice } from "./gamefront/gamefront-view-model";
import { JudgeGamefrontController } from "./gamefront/judge-gamefront-controller";
import {
  runSignalCityExperiment,
  signalCityExperimentIds,
  type SignalCityExperimentId,
} from "../scenarios/signal-city/experiments";
import { getJudgeReplay } from "../scenarios/signal-city/judge-replay";
import {
  translate,
  translateDynamic,
  type Locale,
  type TranslationKey,
} from "../i18n/translations";
import { CityScene } from "./components/city-scene";
import { BeliefConstellation } from "./components/belief-constellation";
import { BloomStationTransfer } from "./components/bloom-station-transfer";
import { ProgressRail } from "./components/progress-rail";
import {
  accessibleExperienceAdapter,
  immersiveExperienceAdapter,
} from "./adapters/experience-parity-adapter";
import { ImmersiveStage } from "./immersive/immersive-stage";
import { detectWebGLSupport } from "./immersive/webgl-support";
import { useLearningStore } from "./state/use-learning-store";

const confidenceOptions = ["low", "medium", "high"] as const satisfies readonly Confidence[];

const notebookKeys: Record<ComparisonClassification, TranslationKey> = {
  temporal: "lab.notebook.temporal",
  controlled: "lab.notebook.controlled",
  confounder_isolation: "lab.notebook.confounder_isolation",
  population: "lab.notebook.population",
};

const behaviorKeys: Record<BehaviorId, TranslationKey> = {
  temporal_comparison: "behavior.temporal_comparison",
  controlled_comparison: "behavior.controlled_comparison",
  population_comparison: "behavior.population_comparison",
  confounder_isolation: "behavior.confounder_isolation",
  multiple_causes_recognized: "behavior.multiple_causes_recognized",
  controlled_evidence_requested: "behavior.controlled_evidence_requested",
  transfer_supported: "behavior.transfer_supported",
};

function formatSigned(value: number): string {
  return value > 0 ? `+${value}` : String(value);
}

interface SignalCityExperienceProps {
  readonly deterministicE2e?: boolean;
  readonly initialJudgeMode?: boolean;
  readonly evidenceSummary: JudgeEvidenceSummary;
  readonly liveModeStatus: InteractiveModeStatus;
  readonly availableGamefrontAssets: readonly GamefrontAssetId[];
}

type JourneyMode = "entrance" | "judge" | "live";

export function SignalCityExperience({
  deterministicE2e = false,
  initialJudgeMode = false,
  evidenceSummary,
  liveModeStatus,
  availableGamefrontAssets,
}: SignalCityExperienceProps) {
  const session = useLearningStore((state) => state.session);
  const errorCode = useLearningStore((state) => state.errorCode);
  const lastExperimentId = useLearningStore((state) => state.lastExperimentId);
  const dispatch = useLearningStore((state) => state.dispatch);
  const setLocale = useLearningStore((state) => state.setLocale);
  const runExperiment = useLearningStore((state) => state.runExperiment);
  const viewMode = useLearningStore((state) => state.viewMode);
  const webglStatus = useLearningStore((state) => state.webglStatus);
  const setViewMode = useLearningStore((state) => state.setViewMode);
  const setWebGLStatus = useLearningStore((state) => state.setWebGLStatus);
  const initialInterpretation = useLearningStore((state) => state.initialInterpretation);
  const revisedInterpretation = useLearningStore((state) => state.revisedInterpretation);
  const interpretationStatus = useLearningStore((state) => state.interpretationStatus);
  const interpretationError = useLearningStore((state) => state.interpretationError);
  const reasoningChangeMap = useLearningStore((state) => state.reasoningChangeMap);
  const beginInterpretation = useLearningStore((state) => state.beginInterpretation);
  const receiveInterpretation = useLearningStore((state) => state.receiveInterpretation);
  const bloom = useLearningStore((state) => state.bloom);
  const dispatchBloom = useLearningStore((state) => state.dispatchBloom);
  const reset = useLearningStore((state) => state.reset);
  const locale = session.locale as Locale;
  const phaseHeadingRef = useRef<HTMLHeadingElement>(null);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [belief, setBelief] = useState("");
  const [confidence, setConfidence] = useState<Confidence>("medium");
  const [selectedExperiment, setSelectedExperiment] =
    useState<SignalCityExperimentId>("before-after");
  const [reflection, setReflection] = useState("");
  const [concepts, setConcepts] = useState<ReconstructionConcept[]>([]);
  const [statusMessage, setStatusMessage] = useState("");
  const [fractureSequence, setFractureSequence] = useState(true);
  const [journeyMode, setJourneyMode] = useState<JourneyMode>("entrance");
  const [judgeAct, setJudgeAct] = useState<JudgeAct>(1);
  const [judgeTransferChoice, setJudgeTransferChoice] = useState<TransferChoice>();
  const [judgeTransferGap, setJudgeTransferGap] = useState(false);
  const judgeReplay = getJudgeReplay(locale);
  const constellation = createBeliefConstellation(
    initialInterpretation, revisedInterpretation, session.experiments, reasoningChangeMap,
  );
  const milestone3Evidence = createMilestone3EvidenceCard({
    session,
    ...(initialInterpretation ? { initial: initialInterpretation } : {}),
    ...(revisedInterpretation ? { revised: revisedInterpretation } : {}),
    ...(reasoningChangeMap ? { changeMap: reasoningChangeMap } : {}),
    bloom,
    aiError: interpretationStatus === "error",
  });
  const readModel = (viewMode === "immersive"
    ? immersiveExperienceAdapter
    : accessibleExperienceAdapter
  ).read(session, {
    constellation,
    bloom,
    ...(milestone3Evidence ? { milestone3Evidence } : {}),
  });

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = translate(locale, "meta.title");
  }, [locale]);

  useEffect(() => {
    phaseHeadingRef.current?.focus({ preventScroll: true });
  }, [session.phase]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const detection = window.setTimeout(() => {
      const supported = detectWebGLSupport();
      setWebGLStatus(supported ? "supported" : "unavailable");
      if (!supported) {
        setViewMode("accessible");
        setStatusMessage(translate(locale, "view.fallback"));
      }
    }, 0);
    return () => window.clearTimeout(detection);
  }, [locale, setViewMode, setWebGLStatus]);

  const latestComparison = session.experiments.at(-1)?.comparison;
  const latestObservation = latestComparison?.right;
  const evidence =
    readModel.evidenceCard && readModel.evidenceManifest
      ? { card: readModel.evidenceCard, manifest: readModel.evidenceManifest }
      : undefined;

  const changeLanguage = (nextLocale: Locale) => {
    setLocale(nextLocale);
    setStatusMessage(
      translate(nextLocale, "status.language", {
        language: translate(nextLocale, `language.${nextLocale}`),
      }),
    );
  };

  const requestInterpretation = async (stage: "initial" | "revised", text: string) => {
    beginInterpretation();
    try {
      const result = await interpretBeliefAction({ text, locale, stage });
      receiveInterpretation(stage, result);
      setStatusMessage(result.status === "success"
        ? (result.interpretation.provenance.mode === "fixture"
          ? (locale === "es" ? "Interpretaci\u00f3n fixture determinista activa." : "Deterministic fixture interpretation is active.")
          : (locale === "es" ? "Interpretaci\u00f3n estructurada recibida." : "Structured interpretation received."))
        : (locale === "es" ? "La interpretaci\u00f3n fall\u00f3; tu trabajo determinista se conserv\u00f3." : "Interpretation failed; your deterministic work was preserved."));
    } catch {
      receiveInterpretation(stage, {
        status: "error", code: "PROVIDER_UNAVAILABLE", recoverable: true,
        mode: "openai", messageKey: "ai.error.provider",
      });
      setStatusMessage(locale === "es" ? "La interpretaci\u00f3n fall\u00f3; tu trabajo se conserv\u00f3." : "Interpretation failed; your work was preserved.");
    }
  };

  const submitBelief = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (dispatch({ type: "COMMIT_BELIEF", belief, confidence })) void requestInterpretation("initial", belief);
  };

  const submitRebuild = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (dispatch({ type: "SUBMIT_REBUILD", reflection, concepts })) {
      void requestInterpretation("revised", reflection);
    }
  };

  const submitExperiment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (runExperiment(selectedExperiment)) {
      const comparison = useLearningStore.getState().session.experiments.at(-1)?.comparison;
      if (comparison) {
        setStatusMessage(
          translate(locale, "status.experiment", {
            name: translate(locale, `experiment.${selectedExperiment}` as TranslationKey),
            value: formatSigned(comparison.outcomeDelta),
          }),
        );
      }
    }
  };

  const toggleConcept = (concept: ReconstructionConcept) => {
    setConcepts((current) =>
      current.includes(concept)
        ? current.filter((candidate) => candidate !== concept)
        : [...current, concept],
    );
  };

  const replaceDemoUrl = (judge: boolean) => {
    window.history.replaceState(null, "", judge ? "/?mode=judge" : "/");
  };

  const startJudgeDemo = () => {
    reset(locale);
    const store = useLearningStore.getState();
    store.dispatch({ type: "BEGIN_INVESTIGATION" });
    store.dispatch({
      type: "COMMIT_BELIEF",
      belief: judgeReplay.belief,
      confidence: judgeReplay.confidence,
    });
    store.receiveInterpretation("initial", { status: "success", interpretation: judgeReplay.initial });
    setJourneyMode("judge");
    setJudgeAct(1);
    setJudgeTransferChoice(undefined);
    setJudgeTransferGap(false);
    setStatusMessage(locale === "es" ? "Replay verificado iniciado. Acto 1 de 5: Creencia." : "Verified replay started. Act 1 of 5: Belief.");
    replaceDemoUrl(true);
  };

  const startLiveBelief = () => {
    reset(locale);
    useLearningStore.getState().dispatch({ type: "BEGIN_INVESTIGATION" });
    setJourneyMode("live");
    setBelief("");
    setStatusMessage(locale === "es" ? "Modo de creencia propia. La procedencia se mostrará antes de usar la interpretación." : "Own-belief mode. Provenance will be shown before an interpretation is used.");
    replaceDemoUrl(false);
  };

  const restartExperience = () => {
    reset(locale);
    setJourneyMode("entrance");
    setJudgeAct(1);
    setJudgeTransferChoice(undefined);
    setJudgeTransferGap(false);
    setBelief("");
    setReflection("");
    setConcepts([]);
    setStatusMessage(locale === "es" ? "Experiencia reiniciada." : "Experience restarted.");
    replaceDemoUrl(initialJudgeMode || window.location.search.includes("mode=judge"));
  };

  const enterWrongWorld = () => {
    if (!dispatch({
      type: "RECORD_EXPERIMENT",
      comparison: runSignalCityExperiment("before-after"),
    })) return;
    setJudgeAct(2);
    setStatusMessage(locale === "es" ? "Acto 2 de 5: Mundo." : "Act 2 of 5: World.");
  };

  const collectJudgeFragment = (id: GamefrontFragmentId) => {
    const experiments = {
      campaign: "isolate-campaign",
      festival: "isolate-festival",
      district: "compare-district",
    } as const;
    const store = useLearningStore.getState();
    const experimentId = experiments[id];
    if (store.session.experiments.some((record) => record.comparison.sourceId === experimentId)) return;
    if (!store.dispatch({
      type: "RECORD_EXPERIMENT",
      comparison: runSignalCityExperiment(experimentId, "before"),
    })) return;
    const recordedSources = new Set(useLearningStore.getState().session.experiments.map((record) => record.comparison.sourceId));
    const collectedAll = Object.values(experiments).every((sourceId) => recordedSources.has(sourceId));
    if (!collectedAll) {
      setStatusMessage(locale === "es" ? "Fragmento de evidencia recogido." : "Evidence fragment collected.");
      return;
    }
    if (!store.dispatch({ type: "OPEN_FRACTURE" })) return;
    setFractureSequence(true);
    setJudgeAct(3);
    setStatusMessage(locale === "es" ? "Acto 3 de 5: Fractura." : "Act 3 of 5: Fracture.");
  };

  const openJudgeRebuild = () => {
    const store = useLearningStore.getState();
    if (!store.dispatch({ type: "ACKNOWLEDGE_FRACTURE" })) return;
    store.receiveInterpretation("revised", { status: "success", interpretation: judgeReplay.revised });
    setJudgeAct(4);
    setStatusMessage(locale === "es" ? "Acto 4 de 5: Reconstrucción." : "Act 4 of 5: Rebuild.");
  };

  const enterJudgeTransfer = () => {
    if (!dispatch({
      type: "SUBMIT_REBUILD",
      reflection: judgeReplay.revisedBelief,
      concepts: requiredReconstructionConcepts,
    })) return;
    setJudgeAct(5);
    setStatusMessage(locale === "es" ? "Acto 5 de 5: Transferencia." : "Act 5 of 5: Transfer.");
  };

  const completeJudgeTransfer = () => {
    const store = useLearningStore.getState();
    if (!judgeTransferChoice) {
      setJudgeTransferGap(true);
      setStatusMessage(locale === "es" ? "Elige una comparación antes de probar la transferencia." : "Choose a comparison before testing transfer.");
      return;
    }
    if (store.bloom.phase === "hypothesis") {
      store.dispatchBloom({
        type: "COMMIT_HYPOTHESIS",
        hypothesis: locale === "es" ? "El riego causó el aumento del crecimiento." : "Irrigation caused the growth increase.",
      });
    }
    if (judgeTransferChoice !== "controlled") {
      const current = useLearningStore.getState().bloom;
      if (current.phase === "investigate" && !current.comparisons.some((item) => item.sourceId === "before-after")) {
        store.dispatchBloom({ type: "RUN_COMPARISON", experimentId: "before-after" });
      }
      setJudgeTransferGap(true);
      setStatusMessage(locale === "es" ? "La rúbrica determinista requiere una comparación controlada." : "The deterministic rubric requires a controlled comparison.");
      return;
    }
    const current = useLearningStore.getState().bloom;
    if (current.phase === "investigate" && !current.comparisons.some((item) => item.sourceId === "isolate-irrigation")) {
      store.dispatchBloom({ type: "RUN_COMPARISON", experimentId: "isolate-irrigation" });
    }
    if (useLearningStore.getState().bloom.phase === "investigate") {
      store.dispatchBloom({ type: "BEGIN_CONCLUSION" });
    }
    if (useLearningStore.getState().bloom.phase === "conclude") {
      store.dispatchBloom({
        type: "SUBMIT_CONCLUSION",
        conclusion: locale === "es"
          ? "El riego contribuyó, pero antes/después no aísla la lluvia ni la zona de cultivo."
          : "Irrigation contributed, but before-and-after does not isolate rainfall or growing zone.",
        concepts: ["before_after_insufficient", "alternative_contributor", "remaining_uncertainty"],
      });
    }
    const completedBloom = useLearningStore.getState().bloom;
    if (!completedBloom.successful) return;
    if (!store.dispatch({
      type: "SUBMIT_TRANSFER",
      evidenceChoice: "isolate-irrigation",
      explanation: completedBloom.conclusion ?? judgeReplay.revisedBelief,
    })) return;
    setJudgeTransferGap(false);
    setStatusMessage(locale === "es" ? "Transferencia respaldada. Escapaste de este WrongWorld." : "Transfer supported. You escaped this WrongWorld.");
  };

  if (journeyMode === "judge" || (initialJudgeMode && journeyMode === "entrance")) {
    return (
      <JudgeGamefrontController
        started={journeyMode === "judge"}
        locale={locale}
        act={judgeAct}
        session={session}
        replay={judgeReplay}
        {...(reasoningChangeMap ? { reasoningChangeMap } : {})}
        readModel={readModel}
        viewMode={viewMode}
        reduceMotion={reduceMotion}
        liveModeStatus={liveModeStatus}
        availableAssets={availableGamefrontAssets}
        evidenceSummary={evidenceSummary}
        {...(judgeTransferChoice ? { transferChoice: judgeTransferChoice } : {})}
        transferGap={judgeTransferGap}
        onStart={startJudgeDemo}
        onTryOwn={startLiveBelief}
        onEnterWorld={enterWrongWorld}
        onCollectFragment={collectJudgeFragment}
        onAcknowledgeFracture={openJudgeRebuild}
        onSubmitRebuild={enterJudgeTransfer}
        onTransferChoice={(choice) => { setJudgeTransferChoice(choice); setJudgeTransferGap(false); }}
        onSubmitTransfer={completeJudgeTransfer}
        onRestart={restartExperience}
        onSetViewMode={setViewMode}
        onToggleMotion={() => setReduceMotion((current) => !current)}
        onSetLocale={changeLanguage}
      />
    );
  }

  return (
    <div className={reduceMotion ? "appShell reduceMotion" : "appShell"} data-live-mode={liveModeStatus}>
      <a className="skipLink" href="#main-content">
        {translate(locale, "skip.main")}
      </a>
      <header className="siteHeader">
        <div className="brandLockup">
          <p>{locale === "es" ? "Museo de Realidades Posibles" : "Museum of Possible Realities"}</p>
          <h1>WrongWorlds</h1>
          <span>{session.phase === "intro" ? (locale === "es" ? "Entrada" : "Entrance") : "Signal City · Exhibit 01"}</span>
        </div>
        <div className="accessControls">
          <fieldset className="viewSwitch">
            <legend>{translate(locale, "view.label")}</legend>
            <button
              type="button"
              className={viewMode === "immersive" ? "active" : ""}
              aria-pressed={viewMode === "immersive"}
              disabled={webglStatus === "unavailable"}
              onClick={() => setViewMode("immersive")}
            >
              {translate(locale, "view.immersive")}
            </button>
            <button
              type="button"
              className={viewMode === "accessible" ? "active" : ""}
              aria-pressed={viewMode === "accessible"}
              onClick={() => setViewMode("accessible")}
            >
              {translate(locale, "view.accessible")}
            </button>
          </fieldset>
          <fieldset className="languageSwitch">
            <legend>{translate(locale, "language.label")}</legend>
            {(["en", "es"] as const).map((language) => (
              <button
                key={language}
                type="button"
                className={locale === language ? "active" : ""}
                aria-pressed={locale === language}
                onClick={() => changeLanguage(language)}
              >
                {language.toUpperCase()}
              </button>
            ))}
          </fieldset>
          <label className="motionToggle">
            <input
              type="checkbox"
              checked={reduceMotion}
              onChange={(event) => setReduceMotion(event.target.checked)}
            />
            <span>{translate(locale, "motion.reduce")}</span>
          </label>
          {session.phase !== "intro" && (
            <button className="headerRestart" type="button" onClick={restartExperience}>
              {locale === "es" ? "Reiniciar" : "Restart"}
            </button>
          )}
        </div>
      </header>

      {session.phase !== "intro" && <ProgressRail phase={session.phase} locale={locale} />}

      <main id="main-content" className="mainStage">
        <div className="ambientOrb ambientOrbOne" aria-hidden="true" />
        <div className="ambientOrb ambientOrbTwo" aria-hidden="true" />

        {session.phase === "intro" && (
          <section className="heroPanel museumEntrance phasePanel" aria-labelledby="phase-heading" data-judge-entry={initialJudgeMode ? "ready" : "available"}>
            <div className="heroCopy">
              <p className="kicker">Signal City / Exhibit 01</p>
              <h2 id="phase-heading" ref={phaseHeadingRef} tabIndex={-1}>
                {locale === "es" ? "Tu respuesta equivocada se convierte en un mundo del que debes escapar." : "Your wrong answer becomes a world you must escape."}
              </h2>
              <p className="lede">{locale === "es" ? "Entra en una realidad donde tu creencia parece correcta; usa evidencia para romper sus leyes y reconstruir tu explicación." : "Enter a reality where your belief appears correct; use evidence to break its laws and rebuild your explanation."}</p>
              <div className="entranceActions">
                <button className="primaryButton museumPrimary" type="button" onClick={startJudgeDemo}>
                  {locale === "es" ? "Entrar a Signal City" : "Enter Signal City"}
                </button>
                <button className="secondaryButton" type="button" onClick={startLiveBelief} aria-describedby="live-mode-status">
                  {locale === "es" ? "Probar tu propia creencia" : "Try your own belief"}
                </button>
              </div>
              <p className={`liveModeNotice liveModeNotice--${liveModeStatus}`} id="live-mode-status">
                {liveModeStatus === "disabled"
                  ? (locale === "es"
                    ? "La interpretación live está deshabilitada en este despliegue. Tu respuesta se conservará, pero no se enviará a GPT-5.6."
                    : "Live interpretation is disabled on this deployment. Your response will be preserved, but it will not be sent to GPT-5.6.")
                  : liveModeStatus === "unavailable"
                    ? (locale === "es"
                      ? "La interpretación live no está configurada. El replay curado sigue disponible sin GPT."
                      : "Live interpretation is not configured. The curated replay remains available without GPT.")
                  : (locale === "es"
                      ? "La interpretación live está disponible solo en la ruta opcional de creencia propia."
                      : "Live interpretation is available only in the optional own-belief path.")}
              </p>
              <a className="entranceEvidenceLink" href="/evidence">{locale === "es" ? "Ver evidencia verificada" : "View verified evidence"} ↗</a>
              <p className="syntheticNote">{locale === "es" ? "Demo curado · replay verificado · sin llamada live" : "Curated demo · verified replay · no live call"}</p>
            </div>
            <div className="museumArtifact" aria-hidden="true">
              <div className="artifactRing ringOne" />
              <div className="artifactRing ringTwo" />
              <div className="artifactCore">WW</div>
              <div className="artifactPlinth" />
            </div>
            <p className="entranceThesis">{locale === "es" ? "No le digas al estudiante por qué se equivoca. Deja que entre en un mundo donde su respuesta es correcta." : "Don’t tell learners why they’re wrong. Let them enter a world where their wrong answer is right."}</p>
          </section>
        )}

        <>

        {session.phase === "commit_belief" && (
          <section className="phasePanel formPanel" aria-labelledby="phase-heading">
            <p className="kicker">{translate(locale, "commit.kicker")}</p>
            <h2 id="phase-heading" ref={phaseHeadingRef} tabIndex={-1}>
              {translate(locale, "commit.heading")}
            </h2>
            {journeyMode === "live" && liveModeStatus !== "enabled" && (
              <aside className="aiStatus error" role="status">
                <strong>{locale === "es" ? "Interpretación live no disponible" : "Live interpretation unavailable"}</strong>
                <p>{liveModeStatus === "disabled"
                  ? (locale === "es"
                    ? "WRONGWORLDS_DISABLE_LIVE=1 bloquea cualquier solicitud a GPT-5.6. Puedes volver al replay curado con Reiniciar."
                    : "WRONGWORLDS_DISABLE_LIVE=1 blocks every GPT-5.6 request. You can return to the curated replay with Restart.")
                  : (locale === "es"
                    ? "Este despliegue no tiene la configuración live requerida. Puedes volver al replay curado con Reiniciar."
                    : "This deployment does not have the required live configuration. You can return to the curated replay with Restart.")}</p>
              </aside>
            )}
            <div className="caseFile">
              <span className="caseBefore">{readModel.caseComparison.left.outcome.value}</span>
              <span className="caseArrow" aria-hidden="true">→</span>
              <span className="caseAfter">{readModel.caseComparison.right.outcome.value}</span>
              <p>{translate(locale, "commit.case")}</p>
            </div>
            {viewMode === "immersive" && webglStatus === "supported" && (
              <div className="commitImmersivePreview">
                <ImmersiveStage
                  readModel={readModel}
                  reduceMotion={reduceMotion}
                  confidence={confidence}
                  deterministicRendering={deterministicE2e}
                />
                <p>
                  {translate(locale, "commit.core.caption", {
                    confidence: translate(locale, `confidence.${confidence}`),
                  })}
                </p>
              </div>
            )}
            <form onSubmit={submitBelief} noValidate>
              <label htmlFor="belief">{translate(locale, "commit.belief.label")}</label>
              <p id="belief-hint" className="fieldHint">{translate(locale, "commit.belief.hint")}</p>
              <textarea
                id="belief"
                value={belief}
                onChange={(event) => setBelief(event.target.value)}
                aria-describedby="belief-hint"
                required
                rows={5}
              />
              <fieldset className="choiceGrid">
                <legend>{translate(locale, "commit.confidence.legend")}</legend>
                {confidenceOptions.map((option) => (
                  <label key={option}>
                    <input
                      type="radio"
                      name="confidence"
                      value={option}
                      checked={confidence === option}
                      onChange={() => setConfidence(option)}
                    />
                    <span>{translate(locale, `confidence.${option}`)}</span>
                  </label>
                ))}
              </fieldset>
              <button className="primaryButton" type="submit">
                {translate(locale, "commit.submit")}
              </button>
            </form>
          </section>
        )}

        {session.phase === "world_lab" && (
          <section className="phasePanel labPanel" aria-labelledby="phase-heading">
            <div className="sectionIntro">
              <p className="kicker">{translate(locale, "lab.kicker")}</p>
              <h2 id="phase-heading" ref={phaseHeadingRef} tabIndex={-1}>
                {translate(locale, "lab.heading")}
              </h2>
              <p>{translate(locale, "lab.body")}</p>
            </div>

            <aside className={`aiStatus ${interpretationStatus}`} aria-live="polite">
              <strong>{locale === "es" ? "Espejo de creencia" : "Belief mirror"}</strong>
              {interpretationStatus === "loading" && <p>{locale === "es" ? "Interpretando la estructura de tu explicaci\u00f3n…" : "Interpreting the structure of your explanation…"}</p>}
              {initialInterpretation && <>
                <p>{initialInterpretation.beliefModel.conciseMirror}</p>
                <span className="modeBadge">{initialInterpretation.provenance.mode === "fixture" ? "DETERMINISTIC E2E FIXTURE" : "LIVE GPT-5.6 INTERPRETATION"}</span>
              </>}
              {interpretationStatus === "error" && <>
                <p>{liveModeStatus === "disabled"
                  ? (locale === "es" ? "La interpretación live está deshabilitada. Ninguna solicitud GPT fue enviada y tu trabajo se conservó." : "Live interpretation is disabled. No GPT request was sent, and your work was preserved.")
                  : (locale === "es" ? "El servicio no respondi\u00f3. Ninguna acci\u00f3n ni evidencia se perdi\u00f3." : "The service did not respond. No action or evidence was lost.")}</p>
                {(liveModeStatus === "enabled" || deterministicE2e) && <button type="button" className="secondaryButton" onClick={() => session.initialBelief && void requestInterpretation("initial", session.initialBelief.text)}>
                  {locale === "es" ? "Reintentar interpretaci\u00f3n" : "Retry interpretation"}
                </button>}
                <small>{interpretationError?.status === "error" ? interpretationError.code : ""}</small>
              </>}
            </aside>

            <BeliefConstellation model={constellation} locale={locale} />

            {viewMode === "immersive" && webglStatus === "supported" ? (
              <>
                <ImmersiveStage
                  readModel={readModel}
                  reduceMotion={reduceMotion}
                  deterministicRendering={deterministicE2e}
                />
                <dl className="immersiveStateStrip" aria-label={translate(locale, "lab.scene.label")}>
                  <div><dt>{translate(locale, "factor.campaign")}</dt><dd>{translateDynamic(locale, `level.${readModel.worldState.campaign}`)}</dd></div>
                  <div><dt>{translate(locale, "factor.festival")}</dt><dd>{translateDynamic(locale, `level.${readModel.worldState.festival}`)}</dd></div>
                  <div><dt>{translate(locale, "factor.district")}</dt><dd>{translateDynamic(locale, `level.${readModel.worldState.district}`)}</dd></div>
                  <div><dt>{translate(locale, "lab.scene.signal")}</dt><dd>{readModel.worldObservation.outcome.value}</dd></div>
                </dl>
              </>
            ) : latestObservation ? (
              <CityScene observation={latestObservation} locale={locale} />
            ) : (
              <div className="cityScene emptyScene" aria-label={translate(locale, "lab.scene.label")}>
                <div className="emptySkyline" aria-hidden="true" />
                <p>{translate(locale, "lab.current.empty")}</p>
              </div>
            )}

            <section className="evidenceTray" aria-labelledby="evidence-tray-heading">
              <div className="trayHeading">
                <div>
                  <p className="kicker">{translate(locale, "tray.kicker")}</p>
                  <h3 id="evidence-tray-heading">{translate(locale, "tray.heading")}</h3>
                </div>
                <span>{translate(locale, "tray.count", { count: readModel.evidencePieces.length })}</span>
              </div>
              {readModel.evidencePieces.length === 0 ? (
                <p className="trayEmpty">{translate(locale, "tray.empty")}</p>
              ) : (
                <ol>
                  {readModel.evidencePieces.map((piece, index) => (
                    <li key={piece.actionId}>
                      <span className="evidenceIndex">{String(index + 1).padStart(2, "0")}</span>
                      <div>
                        <strong>{piece.changedFactors.map((factor) => translateDynamic(locale, `factor.${factor}`)).join(" + ")}</strong>
                        <small>{translateDynamic(locale, `experiment.${piece.sourceId}`)} · {formatSigned(piece.outcomeDelta)}</small>
                      </div>
                      <span className="verifiedMark">{translate(locale, "tray.verified")}</span>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            <div className="labGrid">
              <form className="consoleCard" onSubmit={submitExperiment}>
                <h3>{translate(locale, "lab.controls.heading")}</h3>
                <fieldset className="experimentChoices">
                  <legend>{translate(locale, "lab.comparison.legend")}</legend>
                  {signalCityExperimentIds.map((id) => (
                    <label key={id}>
                      <input
                        type="radio"
                        name="experiment"
                        value={id}
                        checked={selectedExperiment === id}
                        onChange={() => setSelectedExperiment(id)}
                      />
                      <span>
                        <strong>{translate(locale, `experiment.${id}` as TranslationKey)}</strong>
                        <small>{translate(locale, `experiment.${id}.detail` as TranslationKey)}</small>
                      </span>
                    </label>
                  ))}
                </fieldset>
                <button className="toolButton" type="submit">{translate(locale, "lab.run")}</button>
              </form>

              <section className="resultCard" aria-labelledby="latest-result-heading">
                <h3 id="latest-result-heading">{translate(locale, "lab.current.heading")}</h3>
                {latestComparison ? (
                  <>
                    <div className="resultDelta">{formatSigned(latestComparison.outcomeDelta)}</div>
                    <p>{translate(locale, "lab.result")}</p>
                    <p>
                      {translate(locale, "lab.from.to", {
                        left: latestComparison.left.outcome.value,
                        right: latestComparison.right.outcome.value,
                      })}
                    </p>
                    <dl className="comparisonDetails">
                      <div>
                        <dt>{translate(locale, "lab.changed")}</dt>
                        <dd>
                          {latestComparison.changedFactors
                            .map((factor) => translateDynamic(locale, `factor.${factor}`))
                            .join(", ") || translate(locale, "lab.none")}
                        </dd>
                      </div>
                      <div>
                        <dt>{translate(locale, "lab.held")}</dt>
                        <dd>
                          {latestComparison.heldConstantFactors
                            .map((factor) => translateDynamic(locale, `factor.${factor}`))
                            .join(", ") || translate(locale, "lab.none")}
                        </dd>
                      </div>
                    </dl>
                  </>
                ) : (
                  <p>{translate(locale, "lab.current.empty")}</p>
                )}
              </section>

              <section className="historyCard" aria-labelledby="history-heading">
                <h3 id="history-heading">{translate(locale, "lab.history.heading")}</h3>
                {session.experiments.length === 0 ? (
                  <p>{translate(locale, "lab.history.empty")}</p>
                ) : (
                  <ol>
                    {session.experiments.map((experiment, index) => (
                      <li key={`${experiment.actionId}-${index}`}>
                        <span>{String(index + 1).padStart(2, "0")}</span>
                        <div>
                          <strong>{translateDynamic(locale, `experiment.${experiment.comparison.sourceId}`)}</strong>
                          <small>{formatSigned(experiment.comparison.outcomeDelta)} · {experiment.comparison.classification.replaceAll("_", " ")}</small>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </section>

              <aside className="notebookCard" aria-labelledby="notebook-heading">
                <h3 id="notebook-heading">{translate(locale, "lab.notebook.heading")}</h3>
                <ul>
                  {session.experiments.map((experiment, index) => (
                    <li key={`${experiment.actionId}-note-${index}`}>
                      {translate(locale, notebookKeys[experiment.comparison.classification])}
                    </li>
                  ))}
                </ul>
                <p className={session.fractureUnlocked ? "unlockNotice unlocked" : "unlockNotice"}>
                  <span aria-hidden="true">{session.fractureUnlocked ? "◇" : "○"}</span>
                  {translate(locale, session.fractureUnlocked ? "lab.unlocked" : "lab.locked")}
                </p>
                {session.fractureUnlocked && (
                  <button
                    className="coralButton"
                    type="button"
                    onClick={() => {
                      setFractureSequence(true);
                      dispatch({ type: "OPEN_FRACTURE" });
                    }}
                  >
                    {translate(locale, "lab.openFracture")}
                  </button>
                )}
              </aside>
            </div>
          </section>
        )}

        {session.phase === "fracture" && (
          <section
            className={viewMode === "immersive" ? "phasePanel fracturePanel immersiveFracture" : "phasePanel fracturePanel"}
            aria-labelledby="phase-heading"
          >
            {viewMode === "immersive" && webglStatus === "supported" ? (
              <div className="fractureCanvas" data-testid="fracture-animation">
                <ImmersiveStage
                  readModel={readModel}
                  reduceMotion={reduceMotion}
                  fractureSequence={fractureSequence}
                  deterministicRendering={deterministicE2e}
                />
                <p className="fractureClaim">{translate(locale, "fracture.claim")}</p>
                {fractureSequence && !reduceMotion && (
                  <button className="skipFracture" type="button" onClick={() => setFractureSequence(false)}>
                    {translate(locale, "fracture.skip")}
                  </button>
                )}
              </div>
            ) : (
              <div className="fractureVisual" data-testid="fracture-animation" aria-hidden="true">
                <span className="shard shardOne" /><span className="shard shardTwo" />
                <span className="shard shardThree" /><span className="fractureNumber">{formatSigned(readModel.caseComparison.outcomeDelta)}</span>
              </div>
            )}
            <div>
              <p className="kicker coral">{translate(locale, "fracture.kicker")}</p>
              <h2 id="phase-heading" ref={phaseHeadingRef} tabIndex={-1}>
                {translate(locale, "fracture.heading")}
              </h2>
              <p className="lede">{translate(locale, "fracture.body")}</p>
              <p className="fracturePrompt">{translate(locale, "fracture.prompt")}</p>
              <button
                className="coralButton"
                type="button"
                onClick={() => dispatch({ type: "ACKNOWLEDGE_FRACTURE" })}
              >
                {translate(locale, "fracture.continue")}
              </button>
            </div>
          </section>
        )}

        {session.phase === "rebuild" && session.initialBelief && (
          <section className="phasePanel formPanel" aria-labelledby="phase-heading">
            <p className="kicker">{translate(locale, "rebuild.kicker")}</p>
            <h2 id="phase-heading" ref={phaseHeadingRef} tabIndex={-1}>
              {translate(locale, "rebuild.heading")}
            </h2>
            <blockquote className="originalBelief">
              <span>{translate(locale, "rebuild.original")}</span>
              <p>{session.initialBelief.text}</p>
            </blockquote>
            <BeliefConstellation model={constellation} locale={locale} />
            <form
              onSubmit={submitRebuild}
            >
              <label htmlFor="reflection">{translate(locale, "rebuild.reflection.label")}</label>
              <p id="reflection-hint" className="fieldHint">{translate(locale, "rebuild.reflection.hint")}</p>
              <textarea
                id="reflection"
                value={reflection}
                onChange={(event) => setReflection(event.target.value)}
                aria-describedby="reflection-hint"
                required
                rows={5}
              />
              <fieldset className="conceptChoices reconstructionFragments">
                <legend>{translate(locale, "rebuild.concepts.legend")}</legend>
                {requiredReconstructionConcepts.map((concept) => (
                  <label key={concept}>
                    <input
                      type="checkbox"
                      checked={concepts.includes(concept)}
                      onChange={() => toggleConcept(concept)}
                    />
                    <span>{translate(locale, `concept.${concept}`)}</span>
                  </label>
                ))}
              </fieldset>
              <button className="primaryButton" type="submit">{translate(locale, "rebuild.submit")}</button>
            </form>
          </section>
        )}

        {session.phase === "transfer" && (
          <BloomStationTransfer
            locale={locale}
            session={bloom}
            commitHypothesis={(text) => dispatchBloom({ type: "COMMIT_HYPOTHESIS", hypothesis: text })}
            runComparison={(experimentId) => dispatchBloom({ type: "RUN_COMPARISON", experimentId })}
            beginConclusion={() => dispatchBloom({ type: "BEGIN_CONCLUSION" })}
            complete={(text, selectedConcepts: readonly BloomConclusionConcept[]) => {
              if (!dispatchBloom({ type: "SUBMIT_CONCLUSION", conclusion: text, concepts: selectedConcepts })) return false;
              const completedBloom = useLearningStore.getState().bloom;
              return dispatch({
                type: "SUBMIT_TRANSFER",
                evidenceChoice: completedBloom.successful ? "isolate-irrigation" : "before-after",
                explanation: text,
              });
            }}
          />
        )}

        {session.phase === "evidence_card" && evidence && (
          <section className="phasePanel evidencePanel" aria-labelledby="phase-heading">
            <p className="kicker">{translate(locale, "evidence.kicker")}</p>
            <h2 id="phase-heading" ref={phaseHeadingRef} tabIndex={-1}>
              {translate(locale, "evidence.heading")}
            </h2>
            <p className="evidenceDisclaimer">{translate(locale, "evidence.disclaimer")}</p>
            <BeliefConstellation model={constellation} locale={locale} />
            {revisedInterpretation && <article className="aiEvidenceBlock">
              <span>{locale === "es" ? "Interpretaci\u00f3n revisada" : "Revised interpretation"}</span>
              <p>{revisedInterpretation.beliefModel.conciseMirror}</p>
              <small>{revisedInterpretation.provenance.mode} · {revisedInterpretation.provenance.model} · prompt {revisedInterpretation.provenance.promptVersion}</small>
            </article>}
            {initialInterpretation && <article className="aiEvidenceBlock">
              <span>{locale === "es" ? "Procedencia del modelo inicial" : "Initial model provenance"}</span>
              <p>{initialInterpretation.provenance.mode} · {initialInterpretation.provenance.model} · prompt {initialInterpretation.provenance.promptVersion}</p>
              <small>input {initialInterpretation.provenance.inputHash.slice(0, 12)}… · output {initialInterpretation.provenance.outputHash.slice(0, 12)}… · {initialInterpretation.provenance.latencyMs} ms</small>
            </article>}
            {reasoningChangeMap && <article className="aiEvidenceBlock">
              <span>{locale === "es" ? "Mapa de cambio de razonamiento" : "Reasoning Change Map"}</span>
              <p>{reasoningChangeMap.humanReadableSummary}</p>
              <small>{locale === "es" ? "Afirmaciones a\u00fan no respaldadas" : "Claims not yet supported"}: {reasoningChangeMap.claimsNotYetSupported.join(", ") || "—"}</small>
            </article>}
            {readModel.milestone3Evidence && <section className="claimStateLedger">
              <h3>{locale === "es" ? "Estados expl\u00edcitos de afirmaciones" : "Explicit claim states"}</h3>
              <ul>{readModel.milestone3Evidence.claimStates.map((entry, index) => <li key={`${entry.claim}-${index}`}>
                <strong>{entry.state.replaceAll("_", " ")}</strong>: {entry.claim}
              </li>)}</ul>
            </section>}
            <div className="evidenceSummary">
              <article>
                <span>{translate(locale, "evidence.initial")}</span>
                <p>{evidence.card.initialBelief}</p>
                <small>{translate(locale, "evidence.confidence")}: {translate(locale, `confidence.${evidence.card.initialConfidence}`)}</small>
              </article>
              <article>
                <span>{translate(locale, "evidence.experiments")}</span>
                <strong>{evidence.card.experimentCount}</strong>
                <small>{translate(locale, "evidence.controlled")}: {evidence.card.controlledComparisons.length}</small>
              </article>
              <article>
                <span>{translate(locale, "evidence.confounders")}</span>
                <p>{evidence.card.confoundersIdentified.map((item) => translateDynamic(locale, `factor.${item}`)).join(", ") || translate(locale, "lab.none")}</p>
              </article>
              <article>
                <span>{translate(locale, "evidence.transfer")}</span>
                <p>{translate(locale, evidence.card.transferResponse.supported ? "evidence.supported" : "evidence.unresolved")}</p>
              </article>
            </div>
            <article className="reflectionCard">
              <span>{translate(locale, "evidence.final")}</span>
              <p>{evidence.card.finalReflection}</p>
            </article>
            <div className="evidenceColumns">
              <section>
                <h3>{translate(locale, "evidence.facts")}</h3>
                <ul>
                  {evidence.card.facts.map((fact) => (
                    <li key={fact.factId}>{translateDynamic(locale, fact.messageKey, { value: formatSigned(fact.value ?? 0) })}</li>
                  ))}
                </ul>
              </section>
              <section>
                <h3>{translate(locale, "evidence.behaviors")}</h3>
                <ul>{evidence.card.demonstratedBehaviors.map((behavior) => <li key={behavior}>{translate(locale, behaviorKeys[behavior])}</li>)}</ul>
              </section>
              <section>
                <h3>{translate(locale, "evidence.open")}</h3>
                <ul>{evidence.card.unresolvedBehaviors.map((behavior) => <li key={behavior}>{translate(locale, behaviorKeys[behavior])}</li>)}</ul>
              </section>
            </div>
            <aside className="limitationsCard">
              <h3>{translate(locale, "evidence.limitations")}</h3>
              <ul>{evidence.card.limitations.map((limitation) => <li key={limitation}>{translateDynamic(locale, limitation)}</li>)}</ul>
            </aside>
            <section className="bloomEvidence" aria-labelledby="bloom-evidence-heading">
              <h3 id="bloom-evidence-heading">Bloom Station · {locale === "es" ? "rastro de transferencia" : "transfer trace"}</h3>
              <p>{locale === "es" ? "Estado" : "State"}: <strong>{readModel.milestone3Evidence?.bloomTransfer.state ?? "not_started"}</strong></p>
              <p>{locale === "es" ? "Hip\u00f3tesis" : "Hypothesis"}: {bloom.hypothesis}</p>
              <p>{locale === "es" ? "Comparaciones" : "Comparisons"}: {bloom.comparisons.map((item) => `${item.sourceId} (${formatSigned(item.outcomeDelta)})`).join(", ")}</p>
              <p>{locale === "es" ? "Conclusi\u00f3n" : "Conclusion"}: {bloom.conclusion}</p>
              <small>Bloom Station {bloom.scenarioVersion} · {bloom.seed} · {bloom.actions.map((action) => action.logicalTimestamp).join(", ")}</small>
              <p><small>Simulation engine {readModel.milestone3Evidence?.versions.simulationEngine} · learning policy {readModel.milestone3Evidence?.versions.learningPolicy}</small></p>
            </section>
            <p className="provenance">
              {translate(locale, "provenance.label")}: {evidence.manifest.scenarioId}@{evidence.manifest.scenarioVersion} · {evidence.manifest.seed} · step {evidence.manifest.logicalClock}
            </p>
          </section>
        )}
        </>

        {deterministicE2e && (
          <span
            data-testid="deterministic-app-ready"
            data-phase={session.phase}
            data-state={interpretationStatus === "loading" ? "pending" : "ready"}
            hidden
          />
        )}
        <div className="srStatus" role="status" aria-live="polite" aria-atomic="true">
          {statusMessage || (lastExperimentId ? "" : "")}
        </div>
        {errorCode && (
          <p className="errorMessage" role="alert">
            {errorCode === "INVALID_INPUT" && session.phase === "rebuild"
              ? (locale === "es"
                ? "Desarrolla tu explicaci\u00f3n con una afirmaci\u00f3n significativa y al menos una idea estructurada; no necesitas usar palabras exactas."
                : "Elaborate with a meaningful claim and at least one structured idea; no exact wording is required.")
              : translate(locale, errorCode === "INVALID_INPUT" ? "error.required" : "error.generic")}
          </p>
        )}
      </main>
      <footer className="siteFooter">
        <span>WrongWorlds / Build Week 2026</span>
        <span>signal-city@1.1.0 · deterministic foundation</span>
      </footer>
    </div>
  );
}

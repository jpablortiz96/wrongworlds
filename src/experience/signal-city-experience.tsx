"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type {
  Confidence,
  ReconstructionConcept,
} from "../core/learning/types";
import { requiredReconstructionConcepts } from "../core/learning/types";
import type { BehaviorId } from "../core/evidence/types";
import type { ComparisonClassification } from "../core/simulation/types";
import {
  signalCityExperimentIds,
  type SignalCityExperimentId,
} from "../scenarios/signal-city/experiments";
import {
  signalCityTransferFixture,
  type TransferEvidenceChoice,
} from "../scenarios/signal-city/transfer-fixture";
import {
  translate,
  translateDynamic,
  type Locale,
  type TranslationKey,
} from "../i18n/translations";
import { CityScene } from "./components/city-scene";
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

export function SignalCityExperience() {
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
  const locale = session.locale as Locale;
  const phaseHeadingRef = useRef<HTMLHeadingElement>(null);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [belief, setBelief] = useState("");
  const [confidence, setConfidence] = useState<Confidence>("medium");
  const [selectedExperiment, setSelectedExperiment] =
    useState<SignalCityExperimentId>("before-after");
  const [reflection, setReflection] = useState("");
  const [concepts, setConcepts] = useState<ReconstructionConcept[]>([]);
  const [transferChoice, setTransferChoice] =
    useState<TransferEvidenceChoice>("compare_previous_year");
  const [transferExplanation, setTransferExplanation] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [fractureSequence, setFractureSequence] = useState(true);
  const readModel = (viewMode === "immersive"
    ? immersiveExperienceAdapter
    : accessibleExperienceAdapter
  ).read(session);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = translate(locale, "meta.title");
  }, [locale]);

  useEffect(() => {
    phaseHeadingRef.current?.focus();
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

  const submitBelief = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    dispatch({ type: "COMMIT_BELIEF", belief, confidence });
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

  return (
    <div className={reduceMotion ? "appShell reduceMotion" : "appShell"}>
      <a className="skipLink" href="#main-content">
        {translate(locale, "skip.main")}
      </a>
      <header className="siteHeader">
        <div className="brandLockup">
          <p>{translate(locale, "brand.eyebrow")}</p>
          <h1>{translate(locale, "brand.title")}</h1>
          <span>{translate(locale, "brand.subtitle")}</span>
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
        </div>
      </header>

      <ProgressRail phase={session.phase} locale={locale} />

      <main id="main-content" className="mainStage">
        <div className="ambientOrb ambientOrbOne" aria-hidden="true" />
        <div className="ambientOrb ambientOrbTwo" aria-hidden="true" />

        {session.phase === "intro" && (
          <section className="heroPanel phasePanel" aria-labelledby="phase-heading">
            <div className="heroCopy">
              <p className="kicker">{translate(locale, "intro.kicker")}</p>
              <h2 id="phase-heading" ref={phaseHeadingRef} tabIndex={-1}>
                {translate(locale, "intro.heading")}
              </h2>
              <p className="lede">{translate(locale, "intro.body")}</p>
              <p className="syntheticNote">{translate(locale, "intro.synthetic")}</p>
              <button
                className="primaryButton"
                type="button"
                onClick={() => dispatch({ type: "BEGIN_INVESTIGATION" })}
              >
                {translate(locale, "intro.begin")}
              </button>
            </div>
            <div className="museumArtifact" aria-hidden="true">
              <div className="artifactRing ringOne" />
              <div className="artifactRing ringTwo" />
              <div className="artifactCore">{formatSigned(readModel.caseComparison.outcomeDelta)}</div>
              <div className="artifactPlinth" />
            </div>
            <ul className="valueRow">
              <li><span>01</span>{translate(locale, "intro.value.commit")}</li>
              <li><span>02</span>{translate(locale, "intro.value.compare")}</li>
              <li><span>03</span>{translate(locale, "intro.value.trace")}</li>
            </ul>
          </section>
        )}

        {session.phase === "commit_belief" && (
          <section className="phasePanel formPanel" aria-labelledby="phase-heading">
            <p className="kicker">{translate(locale, "commit.kicker")}</p>
            <h2 id="phase-heading" ref={phaseHeadingRef} tabIndex={-1}>
              {translate(locale, "commit.heading")}
            </h2>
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

            {viewMode === "immersive" && webglStatus === "supported" ? (
              <>
                <ImmersiveStage readModel={readModel} reduceMotion={reduceMotion} />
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
            <form
              onSubmit={(event) => {
                event.preventDefault();
                dispatch({ type: "SUBMIT_REBUILD", reflection, concepts });
              }}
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
          <section className="phasePanel formPanel transferPanel" aria-labelledby="phase-heading">
            <p className="kicker">{translate(locale, "transfer.kicker")}</p>
            <h2 id="phase-heading" ref={phaseHeadingRef} tabIndex={-1}>
              {translate(locale, "transfer.heading")}
            </h2>
            <p className="transferCase">{translate(locale, "transfer.prompt")}</p>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                dispatch({
                  type: "SUBMIT_TRANSFER",
                  evidenceChoice: transferChoice,
                  explanation: transferExplanation,
                });
              }}
            >
              <fieldset className="transferChoices">
                <legend>{translate(locale, "transfer.question")}</legend>
                {signalCityTransferFixture.evidenceChoices.map((choice) => (
                  <label key={choice}>
                    <input
                      type="radio"
                      name="transfer-choice"
                      value={choice}
                      checked={transferChoice === choice}
                      onChange={() => setTransferChoice(choice)}
                    />
                    <span>{translate(locale, `transfer.choice.${choice}`)}</span>
                  </label>
                ))}
              </fieldset>
              <label htmlFor="transfer-explanation">{translate(locale, "transfer.explanation.label")}</label>
              <textarea
                id="transfer-explanation"
                value={transferExplanation}
                onChange={(event) => setTransferExplanation(event.target.value)}
                required
                rows={4}
              />
              <button className="primaryButton" type="submit">{translate(locale, "transfer.submit")}</button>
            </form>
          </section>
        )}

        {session.phase === "evidence_card" && evidence && (
          <section className="phasePanel evidencePanel" aria-labelledby="phase-heading">
            <p className="kicker">{translate(locale, "evidence.kicker")}</p>
            <h2 id="phase-heading" ref={phaseHeadingRef} tabIndex={-1}>
              {translate(locale, "evidence.heading")}
            </h2>
            <p className="evidenceDisclaimer">{translate(locale, "evidence.disclaimer")}</p>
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
            <p className="provenance">
              {translate(locale, "provenance.label")}: {evidence.manifest.scenarioId}@{evidence.manifest.scenarioVersion} · {evidence.manifest.seed} · step {evidence.manifest.logicalClock}
            </p>
          </section>
        )}

        <div className="srStatus" role="status" aria-live="polite" aria-atomic="true">
          {statusMessage || (lastExperimentId ? "" : "")}
        </div>
        {errorCode && (
          <p className="errorMessage" role="alert">
            {translate(locale, errorCode === "INVALID_INPUT" ? "error.required" : "error.generic")}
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

"use client";

import { useEffect, useRef } from "react";
import type { InteractiveModeStatus } from "../../integrations/openai/interactive-policy";
import type { ExperienceSurface } from "../adapters/experience-parity-adapter";
import type { GamefrontAssetId } from "./gamefront-assets";
import { fillGamefrontCopy, type GamefrontCopy } from "./gamefront-copy";
import type {
  ConstellationNodeId,
  GamefrontFragmentId,
  JudgeGamefrontViewModel,
  TransferChoice,
} from "./gamefront-view-model";
import { EchoAvatar, GameArt } from "./components/game-art";
import { GameHud } from "./components/game-hud";
import { EvidenceInventory } from "./components/evidence-inventory";
import { RebuildPuzzle } from "./components/rebuild-puzzle";
import styles from "./judge-gamefront.module.css";

function signed(value: number | undefined): string {
  if (value === undefined) return "—";
  return value > 0 ? `+${value}` : String(value);
}

function fragmentDelta(model: JudgeGamefrontViewModel, id: GamefrontFragmentId): number | undefined {
  return model.fragments.find((fragment) => fragment.id === id)?.delta;
}

function AccessibleSummary({ model, copy }: { readonly model: JudgeGamefrontViewModel; readonly copy: GamefrontCopy }) {
  return (
    <aside className={styles.accessibleSummary} aria-label={copy.accessible}>
      <strong>{model.complete ? copy.escapedWorld : model.act === 5 ? copy.bloomStation : copy.signalCity}</strong>
      {model.act <= 4 && <p>{copy.observedTogether}: {signed(model.observedDelta)}. {copy.evidence}: {model.evidenceCount}/3.</p>}
      {model.act === 5 && !model.complete && <p>{copy.bloomStation}: {model.bloomBefore} → {model.bloomAfter}.</p>}
      <ul>{model.fragments.filter((fragment) => fragment.collected).map((fragment) => (
        <li key={fragment.id}>{fragment.id}: {signed(fragment.delta)}</li>
      ))}</ul>
    </aside>
  );
}

export function JudgeGamefront({
  started,
  model,
  copy,
  viewMode,
  reduceMotion,
  liveModeStatus,
  availableAssets,
  selectedFragment,
  placements,
  puzzleMessage,
  onStart,
  onTryOwn,
  onEnterWorld,
  onCollectFragment,
  onSelectFragment,
  onPlaceFragment,
  onAcknowledgeFracture,
  onSubmitRebuild,
  onTransferChoice,
  onSubmitTransfer,
  onRestart,
  onSetViewMode,
  onToggleMotion,
  onLanguage,
}: {
  readonly started: boolean;
  readonly model: JudgeGamefrontViewModel;
  readonly copy: GamefrontCopy;
  readonly viewMode: ExperienceSurface;
  readonly reduceMotion: boolean;
  readonly liveModeStatus: InteractiveModeStatus;
  readonly availableAssets: ReadonlySet<GamefrontAssetId>;
  readonly selectedFragment?: GamefrontFragmentId | undefined;
  readonly placements: Readonly<Partial<Record<ConstellationNodeId, GamefrontFragmentId>>>;
  readonly puzzleMessage: string;
  readonly onStart: () => void;
  readonly onTryOwn: () => void;
  readonly onEnterWorld: () => void;
  readonly onCollectFragment: (id: GamefrontFragmentId) => void;
  readonly onSelectFragment: (id: GamefrontFragmentId) => void;
  readonly onPlaceFragment: (node: ConstellationNodeId) => void;
  readonly onAcknowledgeFracture: () => void;
  readonly onSubmitRebuild: () => void;
  readonly onTransferChoice: (choice: TransferChoice) => void;
  readonly onSubmitTransfer: () => void;
  readonly onRestart: () => void;
  readonly onSetViewMode: (mode: ExperienceSurface) => void;
  readonly onToggleMotion: () => void;
  readonly onLanguage: () => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus({ preventScroll: true }), [started, model.act, model.complete]);
  const worldName = model.complete ? copy.escapedWorld : model.act === 5 ? copy.bloomStation : copy.signalCity;
  const shellClass = [styles.shell, reduceMotion ? styles.reduceMotion : "", viewMode === "accessible" ? styles.accessibleMode : ""].filter(Boolean).join(" ");

  return (
    <div className={shellClass} data-live-mode={liveModeStatus} data-gamefront-state={started ? model.complete ? "escaped" : `act-${model.act}` : "threshold"}>
      <a className={styles.skipLink} href="#gamefront-task">{viewMode === "accessible" ? copy.accessible : copy.illustrated}</a>
      <GameHud
        copy={copy}
        locale={model.locale}
        act={model.act}
        worldName={worldName}
        evidenceCount={model.evidenceCount}
        viewMode={viewMode}
        reduceMotion={reduceMotion}
        showRestart={started}
        onSetViewMode={onSetViewMode}
        onToggleMotion={onToggleMotion}
        onLanguage={onLanguage}
        onRestart={onRestart}
      />
      <main id="gamefront-task" className={styles.stage}>
        {!started && (
          <section className={`${styles.scene} ${styles.thresholdScene}`} data-gamefront-scene="threshold" aria-labelledby="gamefront-heading">
            <GameArt id="signal-city-master" availableAssets={availableAssets} className={styles.environment} priority />
            <div className={styles.nightWash} aria-hidden="true" />
            <GameArt id="reality-portal" availableAssets={availableAssets} className={`${styles.portal} ${styles.portalOpen}`} />
            <EchoAvatar pose="arrival" availableAssets={availableAssets} copy={copy} />
            <div className={`${styles.dialogue} ${styles.thresholdDialogue}`}>
              <p className={styles.kicker}>{copy.museum}</p>
              <h2 id="gamefront-heading" ref={headingRef} tabIndex={-1}>{copy.thresholdHeading}</h2>
              <p>{copy.thresholdBody}</p>
              <div className={styles.actions}>
                <button className={styles.primaryAction} type="button" onClick={onStart}>{copy.enterSignalCity}</button>
                <button className={styles.secondaryAction} type="button" onClick={onTryOwn}>{copy.tryOwn}</button>
                <a href="/evidence">{copy.openLedger}</a>
              </div>
              <p className={styles.runtimeNotice}>{liveModeStatus === "disabled" ? copy.liveDisabled : liveModeStatus === "unavailable" ? copy.liveUnavailable : copy.liveEnabled}</p>
              <small>{copy.curatedOffline}</small>
            </div>
          </section>
        )}

        {started && model.act === 1 && (
          <section className={`${styles.scene} ${styles.beliefScene}`} data-gamefront-scene="belief" data-judge-act="1" aria-labelledby="gamefront-heading">
            <GameArt id="signal-city-master" availableAssets={availableAssets} className={styles.environment} priority />
            <div className={styles.violetWash} aria-hidden="true" />
            <GameArt id="reality-portal" availableAssets={availableAssets} className={`${styles.portal} ${styles.portalScanning}`} />
            <GameArt id="belief-core" availableAssets={availableAssets} className={styles.beliefCore} meaningfulAlt={copy.beliefLabel} />
            <EchoAvatar pose="arrival" availableAssets={availableAssets} copy={copy} />
            <div className={styles.scannerLine} aria-hidden="true" />
            <div className={styles.dialogue}>
              <p className={styles.kicker}>{copy.act1Kicker}</p>
              <h2 id="gamefront-heading" ref={headingRef} tabIndex={-1}>{copy.act1Heading}</h2>
              <blockquote><span>{copy.beliefLabel}</span><p>{model.replay.belief}</p><small>{copy.confidence}</small></blockquote>
              <p><span className={styles.replayBadge}>{copy.replay}</span> {copy.authority}</p>
              <button className={styles.primaryAction} type="button" onClick={onEnterWorld}>{copy.enterWrongWorld}</button>
            </div>
            <div className={styles.scanStatus}>{copy.scanner}</div>
          </section>
        )}

        {started && model.act === 2 && (
          <section className={`${styles.scene} ${styles.investigateScene}`} data-gamefront-scene="investigate" data-judge-act="2" aria-labelledby="gamefront-heading">
            <GameArt id="signal-city-master" availableAssets={availableAssets} className={styles.environment} priority />
            <div className={styles.falseBeliefWash} aria-hidden="true" />
            <EchoAvatar pose="investigation" availableAssets={availableAssets} copy={copy} />
            {([
              ["campaign", "campaign-transmitter", copy.campaign, styles.hotspotCampaign],
              ["festival", "festival-stage", copy.festival, styles.hotspotFestival],
              ["district", "commercial-district", copy.district, styles.hotspotDistrict],
            ] as const).map(([id, assetId, label, position]) => {
              const fragment = model.fragments.find((candidate) => candidate.id === id);
              return (
                <button className={`${styles.hotspot} ${position} ${fragment?.collected ? styles.hotspotCollected : ""}`} type="button" key={id} disabled={fragment?.collected} onClick={() => onCollectFragment(id)}>
                  <GameArt id={assetId} availableAssets={availableAssets} className={styles.hotspotArt} />
                  <span><strong>{label}</strong><small>{fragment?.collected ? `${copy.collected} ${signed(fragment.delta)}` : copy.inspect}</small></span>
                </button>
              );
            })}
            <div className={styles.worldClaim}><span>{copy.observedTogether}</span><strong>{signed(model.observedDelta)}</strong></div>
            <div className={`${styles.dialogue} ${styles.investigationBrief}`}>
              <p className={styles.kicker}>{copy.act2Kicker}</p>
              <h2 id="gamefront-heading" ref={headingRef} tabIndex={-1}>{copy.act2Heading}</h2>
              <p>{copy.act2Body}</p><small>{copy.fragmentsRemaining}</small>
            </div>
            <EvidenceInventory fragments={model.fragments} copy={copy} />
          </section>
        )}

        {started && model.act === 3 && (
          <section className={`${styles.scene} ${styles.fractureScene}`} data-gamefront-scene="fracture" data-judge-act="3" aria-labelledby="gamefront-heading">
            <GameArt id="signal-city-master" availableAssets={availableAssets} className={styles.environment} priority />
            <GameArt id="fracture-overlay" availableAssets={availableAssets} className={styles.fractureOverlay} />
            <div className={styles.fractureFlash} data-testid="fracture-animation" aria-hidden="true" />
            <div className={styles.shards} aria-hidden="true"><i /><i /><i /><i /><i /></div>
            <EchoAvatar pose="fracture" availableAssets={availableAssets} copy={copy} />
            <div className={styles.fractureEquation} aria-label={`${signed(model.observedDelta)}: ${signed(fragmentDelta(model, "campaign"))}, ${signed(fragmentDelta(model, "festival"))}, ${signed(fragmentDelta(model, "district"))}`}>
              <strong>{signed(model.observedDelta)}</strong><span>→</span><b>{signed(fragmentDelta(model, "campaign"))}</b><b>{signed(fragmentDelta(model, "festival"))}</b><b>{signed(fragmentDelta(model, "district"))}</b>
            </div>
            <div className={styles.dialogue}>
              <p className={styles.kicker}>{copy.act3Kicker}</p>
              <h2 id="gamefront-heading" ref={headingRef} tabIndex={-1}>{copy.act3Heading}</h2>
              <p>{copy.act3Body}</p>
              <button className={styles.coralAction} type="button" onClick={onAcknowledgeFracture}>{copy.continueRebuild}</button>
            </div>
          </section>
        )}

        {started && model.act === 4 && (
          <section className={`${styles.scene} ${styles.rebuildScene}`} data-gamefront-scene="rebuild" data-judge-act="4" aria-labelledby="gamefront-heading">
            <GameArt id="signal-city-master" availableAssets={availableAssets} className={styles.environment} priority />
            <div className={styles.rebuiltLight} aria-hidden="true" />
            <GameArt id="reality-portal" availableAssets={availableAssets} className={`${styles.portal} ${styles.portalOpen}`} />
            <EchoAvatar pose="rebuild" availableAssets={availableAssets} copy={copy} />
            <div className={`${styles.dialogue} ${styles.rebuildDialogue}`}>
              <p className={styles.kicker}>{copy.act4Kicker}</p>
              <h2 id="gamefront-heading" ref={headingRef} tabIndex={-1}>{copy.act4Heading}</h2>
              <p className={styles.reasoningMirror}>{model.replay.revisedBelief}</p>
            </div>
            <RebuildPuzzle fragments={model.fragments} copy={copy} {...(model.reasoningChangeMap ? { reasoningChangeMap: model.reasoningChangeMap } : {})} {...(selectedFragment ? { selected: selectedFragment } : {})} placements={placements} message={puzzleMessage} onSelect={onSelectFragment} onPlace={onPlaceFragment} onComplete={onSubmitRebuild} />
          </section>
        )}

        {started && model.act === 5 && !model.complete && (
          <section className={`${styles.scene} ${styles.bloomScene}`} data-gamefront-scene="bloom" data-judge-act="5" aria-labelledby="gamefront-heading">
            <GameArt id="bloom-station-master" availableAssets={availableAssets} className={styles.environment} priority />
            <div className={styles.bloomAtmosphere} aria-hidden="true" />
            <GameArt id="reality-portal" availableAssets={availableAssets} className={`${styles.portal} ${styles.bloomPortal} ${model.transferGap ? styles.portalPartial : model.transferChoice ? styles.portalCharged : ""}`} />
            <EchoAvatar pose="investigation" availableAssets={availableAssets} copy={copy} />
            <div className={`${styles.dialogue} ${styles.bloomDialogue}`}>
              <p className={styles.kicker}>{copy.act5Kicker}</p>
              <h2 id="gamefront-heading" ref={headingRef} tabIndex={-1}>{copy.act5Heading}</h2>
              <p>{fillGamefrontCopy(copy.bloomCase, { before: model.bloomBefore, after: model.bloomAfter })}</p>
              <fieldset className={styles.transferChoices}>
                <legend>{copy.bloomQuestion}</legend>
                {(["temporal", "controlled", "opinion"] as const).map((choice) => (
                  <label key={choice} className={model.transferChoice === choice ? styles.choiceSelected : ""}>
                    <input type="radio" name="gamefront-transfer" checked={model.transferChoice === choice} onChange={() => onTransferChoice(choice)} />
                    <svg viewBox="0 0 80 54" aria-hidden="true"><path d={choice === "temporal" ? "M12 41h56M21 32l-9 9 9 9M59 32l9 9-9 9M40 7v28" : choice === "controlled" ? "M10 27h60M23 12v30M57 12v30M40 18v18" : "M10 40c12-24 48-24 60 0M40 13v28"} /></svg>
                    <span>{copy[choice]}</span>
                  </label>
                ))}
              </fieldset>
              {model.transferGap && <p className={styles.transferGap} role="alert">{copy.transferGap}</p>}
              <p className={styles.transferRule}>{copy.transferRule}</p>
              <button className={styles.primaryAction} type="button" onClick={onSubmitTransfer}>{copy.testTransfer}</button>
            </div>
          </section>
        )}

        {started && model.complete && (
          <section className={`${styles.scene} ${styles.escapeScene}`} data-gamefront-scene="escaped" data-judge-act="5" aria-labelledby="gamefront-heading">
            <GameArt id="signal-city-master" availableAssets={availableAssets} className={styles.environment} priority />
            <div className={styles.rebuiltLight} aria-hidden="true" />
            <GameArt id="reality-portal" availableAssets={availableAssets} className={`${styles.portal} ${styles.portalOpen}`} />
            <EchoAvatar pose="escape" availableAssets={availableAssets} copy={copy} />
            <div className={styles.victoryCopy}>
              <p className={styles.kicker}>{copy.escapedWorld}</p>
              <h2 id="gamefront-heading" ref={headingRef} tabIndex={-1}>{copy.worldEscaped}</h2>
              <p><strong>{copy.escapedBodyLine1}</strong><br />{copy.escapedBodyLine2}</p>
              <aside className={styles.evidencePlaque} aria-label={copy.verifiedEvidence}>
                <strong>{copy.verifiedEvidence}</strong>
                <span>{fillGamefrontCopy(copy.holdoutProcessed, { processed: model.evidenceSummary.processed, requested: model.evidenceSummary.requested })}</span>
                <span className={styles.failedGate}>{fillGamefrontCopy(copy.failedGate, { value: model.evidenceSummary.reasoningF1.toFixed(4) })}</span>
                <a href="/evidence">{copy.openLedger}</a>
              </aside>
              <div className={styles.actions}>
                <button className={styles.primaryAction} type="button" onClick={onRestart}>{copy.playAgain}</button>
                <button className={styles.secondaryAction} type="button" onClick={onTryOwn}>{copy.tryOwn}</button>
                <a href="/evidence">{copy.openLedger}</a>
              </div>
            </div>
          </section>
        )}

        {viewMode === "accessible" && started && <AccessibleSummary model={model} copy={copy} />}
      </main>
      <div className={styles.srStatus} role="status" aria-live="polite" aria-atomic="true">
        {started ? `${copy.act} ${model.act} / 5. ${copy.evidence} ${model.evidenceCount} / 3.` : copy.thresholdHeading}
      </div>
    </div>
  );
}

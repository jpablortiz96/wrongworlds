"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { Confidence } from "../../core/learning/types";
import type { ExperienceReadModel } from "../adapters/experience-parity-adapter";

const SignalCityCanvas = dynamic(
  () => import("./signal-city-canvas").then((module) => module.SignalCityCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="immersiveLoading" role="status">
        <span className="loadingGlyph" aria-hidden="true" />
        <span>Calibrating Signal City / Calibrando Signal City</span>
      </div>
    ),
  },
);

interface ImmersiveStageProps {
  readonly readModel: ExperienceReadModel;
  readonly reduceMotion: boolean;
  readonly confidence?: Confidence;
  readonly fractureSequence?: boolean;
  readonly deterministicRendering?: boolean;
}

export function ImmersiveStage({
  readModel,
  reduceMotion,
  confidence,
  fractureSequence = false,
  deterministicRendering = false,
}: ImmersiveStageProps) {
  const sceneKey = [
    readModel.phase,
    readModel.logicalClock,
    readModel.worldObservation.observationId,
    readModel.constellation?.nodes.map((node) => `${node.id}:${node.status}`).join(",") ?? "none",
  ].join("|");
  const [readySceneKey, setReadySceneKey] = useState("");

  return (
    <div className="immersiveStage" data-testid="immersive-stage">
      <SignalCityCanvas
        readModel={readModel}
        reduceMotion={reduceMotion}
        fractureSequence={fractureSequence}
        deterministicRendering={deterministicRendering}
        sceneKey={sceneKey}
        onSceneReady={setReadySceneKey}
        {...(confidence ? { confidence } : {})}
      />
      {deterministicRendering && (
        <span
          data-testid="immersive-scene-ready"
          data-scene-key={sceneKey}
          data-state={readySceneKey === sceneKey ? "ready" : "pending"}
          hidden
        />
      )}
      <div className="canvasVignette" aria-hidden="true" />
    </div>
  );
}

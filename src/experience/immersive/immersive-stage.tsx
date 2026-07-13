"use client";

import dynamic from "next/dynamic";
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
}

export function ImmersiveStage({
  readModel,
  reduceMotion,
  confidence,
  fractureSequence = false,
}: ImmersiveStageProps) {
  return (
    <div className="immersiveStage" data-testid="immersive-stage">
      <SignalCityCanvas
        readModel={readModel}
        reduceMotion={reduceMotion}
        fractureSequence={fractureSequence}
        {...(confidence ? { confidence } : {})}
      />
      <div className="canvasVignette" aria-hidden="true" />
    </div>
  );
}

import type { ScenarioObservation } from "../../core/simulation/types";
import { translate, translateDynamic, type Locale } from "../../i18n/translations";

export function CityScene({
  observation,
  locale,
}: {
  observation: ScenarioObservation;
  locale: Locale;
}) {
  return (
    <figure className="cityScene" aria-labelledby="city-scene-caption">
      <svg viewBox="0 0 720 310" role="img" aria-labelledby="city-map-title city-map-desc">
        <title id="city-map-title">{translate(locale, "lab.scene.label")}</title>
        <desc id="city-map-desc">
          {observation.contributions
            .map(
              (item) =>
                `${translateDynamic(locale, `factor.${item.factorId}`)}: ${translateDynamic(locale, `level.${item.levelId}`)}`,
            )
            .join(". ")}
        </desc>
        <path className="sceneHorizon" d="M0 235 C130 210 170 245 300 218 S520 188 720 222 L720 310 L0 310 Z" />
        <path className="sceneWater" d="M0 264 Q180 242 355 267 T720 258 L720 310 L0 310 Z" />
        <g className="sceneBuildings" aria-hidden="true">
          <path d="M72 232V154h62v78M92 154v-24h22v24" />
          <path d="M153 226V112h78v114M177 112V80h29v32" />
          <path d="M252 220V164h56v56M324 218V126h92v92M352 126V96h35v30" />
          <path d="M446 219V145h70v74M534 228V102h84v126M559 102V68h35v34" />
        </g>
        <g className="sceneSignals" aria-hidden="true">
          <circle cx="191" cy="58" r="7" />
          <circle cx="576" cy="47" r="7" />
          <path d="M191 58h385" />
        </g>
        <g className="sceneBeacon" aria-hidden="true">
          <circle cx="622" cy="192" r="45" />
          <circle cx="622" cy="192" r="25" />
        </g>
      </svg>
      <figcaption id="city-scene-caption">
        <span>{translate(locale, "lab.scene.signal")}</span>
        <strong>{observation.outcome.value}</strong>
        <span>{translateDynamic(locale, observation.outcome.unitKey)}</span>
      </figcaption>
      <dl className="stateStrip">
        {observation.contributions.map((item) => (
          <div key={item.factorId}>
            <dt>{translateDynamic(locale, `factor.${item.factorId}`)}</dt>
            <dd>{translateDynamic(locale, `level.${item.levelId}`)}</dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}

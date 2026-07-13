import type { BeliefConstellationModel } from "../../core/ai/constellation";
import type { Locale } from "../../core/learning/types";

const copy = {
  en: {
    heading: "Belief Constellation", description: "A trace of your claim, the variables considered, and the evidence you produced.",
    initial: "Initial claim", revised: "Revised claim", evidence: "supported by a recorded comparison",
    claimed: "part of the initial claim", considered: "added to the revised explanation", unexamined: "not examined",
    campaign: "Campaign", festival: "Festival", district: "District", time: "Before/after", sales: "Sales",
  },
  es: {
    heading: "Constelaci\u00f3n de Creencias", description: "Un rastro de tu afirmaci\u00f3n, las variables consideradas y la evidencia que produjiste.",
    initial: "Afirmaci\u00f3n inicial", revised: "Afirmaci\u00f3n revisada", evidence: "respaldada por una comparaci\u00f3n registrada",
    claimed: "parte de la afirmaci\u00f3n inicial", considered: "a\u00f1adida a la explicaci\u00f3n revisada", unexamined: "no examinada",
    campaign: "Campa\u00f1a", festival: "Festival", district: "Distrito", time: "Antes/despu\u00e9s", sales: "Ventas",
  },
} as const;

export function BeliefConstellation({ model, locale }: { model: BeliefConstellationModel; locale: Locale }) {
  const t = copy[locale];
  return (
    <section className="constellationPanel" aria-labelledby="constellation-heading">
      <p className="kicker">Reasoning trace / 01</p>
      <h3 id="constellation-heading">{t.heading}</h3>
      <p>{t.description}</p>
      <svg className="constellationGraph" viewBox="0 0 620 260" role="img" aria-labelledby="constellation-svg-title constellation-svg-desc">
        <title id="constellation-svg-title">{t.heading}</title>
        <desc id="constellation-svg-desc">{t.description}</desc>
        {model.nodes.filter((node) => node.id !== "sales").map((node, index) => (
          <line key={node.id} x1={85 + index * 145} y1="72" x2="310" y2="190" className={`constellationEdge ${node.status}`} />
        ))}
        {model.nodes.map((node, index) => {
          const isSales = node.id === "sales";
          const x = isSales ? 310 : 85 + index * 145;
          const y = isSales ? 190 : 72;
          return <g key={node.id} className={`constellationNode ${node.status}`}>
            <circle cx={x} cy={y} r={isSales ? 34 : 24} />
            <text x={x} y={y + 4} textAnchor="middle">{t[node.id]}</text>
          </g>;
        })}
      </svg>
      <ul className="constellationList">
        {model.nodes.map((node) => (
          <li key={node.id}>
            <strong>{t[node.id]}</strong>: {node.status === "evidence" ? t.evidence : t[node.status]}
            {node.initial && node.revised ? " · initial + revised" : node.initial ? " · initial" : node.revised ? " · revised" : ""}
          </li>
        ))}
      </ul>
      <dl className="constellationClaims">
        <div><dt>{t.initial}</dt><dd>{model.initialCause ?? "—"}</dd></div>
        <div><dt>{t.revised}</dt><dd>{model.revisedCause ?? "—"}</dd></div>
      </dl>
      {model.changeSummary && <p className="constellationSummary">{model.changeSummary}</p>}
    </section>
  );
}

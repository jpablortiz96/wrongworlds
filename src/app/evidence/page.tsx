import type { Metadata } from "next";
import Link from "next/link";
import { loadEvidenceArchive } from "../../integrations/evidence/load-archive";

export const metadata: Metadata = {
  title: "Evidence Archive — WrongWorlds",
  description: "Verified, reproducible evidence artifacts for WrongWorlds.",
};

function artifactHref(relativePath: string): string {
  return `/evidence/artifacts/${relativePath.replace(/^evidence\//u, "").split("/").map(encodeURIComponent).join("/")}`;
}

function displayValue(value: number, locale: "en" | "es"): string {
  if (value > 0 && value < 1) return new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 }).format(value);
  return new Intl.NumberFormat(locale).format(value);
}

const copy = {
  en: {
    eyebrow: "Museum record · Exhibit archive", title: "Evidence Archive",
    lead: "Every visible result below resolves to a committed raw artifact and a reproducible report. Evidence Mode is closed with the failed holdout gate visible.",
    skip: "Skip to evidence", home: "Return to Signal City", tested: "What was tested",
    dataset: "Dataset", examples: "examples", split: "development / holdout", frozen: "frozen holdout",
    verified: "Verified", pending: "Pending", source: "Source artifacts", raw: "Raw run", report: "Machine report", readable: "Readable report", plot: "Plot",
    method: "Reproduce", methodText: "Validate schemas, recalculate metrics, regenerate reports and verify every public reference offline:",
    live: "Final deterministic closeout (the holdout must not be rerun):",
    finalJson: "Final evaluation (JSON)", finalReadable: "Final evaluation (Markdown)",
    limits: "Interpretation limits", limitText: "Human labels are the language reference. Deterministic engines are the simulation and transfer reference. These artifacts do not establish mastery, durable learning, fairness, or efficacy.",
  },
  es: {
    eyebrow: "Registro del museo · Archivo de exhibiciones", title: "Archivo de evidencia",
    lead: "Cada resultado visible se vincula con un artefacto raw confirmado y un informe reproducible. Evidence Mode está cerrado y el gate fallido del holdout permanece visible.",
    skip: "Ir a la evidencia", home: "Volver a Signal City", tested: "Qué se evaluó",
    dataset: "Dataset", examples: "ejemplos", split: "desarrollo / holdout", frozen: "holdout congelado",
    verified: "Verificado", pending: "Pendiente", source: "Artefactos fuente", raw: "Ejecución raw", report: "Informe máquina", readable: "Informe legible", plot: "Gráfica",
    method: "Reproducir", methodText: "Valida esquemas, recalcula métricas, regenera informes y verifica cada referencia pública sin red:",
    live: "Cierre determinista final (el holdout no debe volver a ejecutarse):",
    finalJson: "Evaluación final (JSON)", finalReadable: "Evaluación final (Markdown)",
    limits: "Límites de interpretación", limitText: "Las etiquetas humanas son la referencia lingüística. Los motores deterministas son la referencia de simulación y transferencia. Estos artefactos no establecen dominio, aprendizaje duradero, equidad ni eficacia.",
  },
} as const;

export default async function EvidencePage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const params = await searchParams;
  const locale = params.lang === "es" ? "es" : "en";
  const text = copy[locale];
  const archive = await loadEvidenceArchive();
  return (
    <div className="archiveShell">
      <a className="skipLink" href="#archive-content">{text.skip}</a>
      <header className="archiveHeader">
        <div>
          <p className="kicker">{text.eyebrow}</p>
          <Link href="/" className="archiveBrand">WrongWorlds</Link>
        </div>
        <nav aria-label="Language / Idioma" className="archiveLanguages">
          <Link aria-current={locale === "en" ? "page" : undefined} href="/evidence?lang=en">EN</Link>
          <Link aria-current={locale === "es" ? "page" : undefined} href="/evidence?lang=es">ES</Link>
        </nav>
      </header>
      <main id="archive-content" className="archiveMain" tabIndex={-1}>
        <section className="archiveHero" aria-labelledby="archive-title">
          <p className="archiveIndex">E / 04</p>
          <div><h1 id="archive-title">{text.title}</h1><p>{text.lead}</p></div>
        </section>

        <section className="archiveSection" aria-labelledby="datasets-title">
          <div className="archiveSectionHeading"><span>01</span><h2 id="datasets-title">{text.tested}</h2></div>
          <div className="datasetGrid">
            {archive.datasets.map((dataset) => (
              <article className="archiveDataset" key={dataset.id}>
                <p>{text.dataset}</p><h3>{dataset.id}</h3>
                <strong>{dataset.examples} {text.examples}</strong>
                {dataset.en !== undefined && <p>{dataset.en} EN · {dataset.es} ES<br />{dataset.development} / {dataset.holdout} {text.split}</p>}
                {dataset.holdoutStatus && <span className="archiveTag">{text.frozen}</span>}
                <a href={artifactHref(dataset.path)}>{dataset.path}</a>
              </article>
            ))}
          </div>
        </section>

        <section className="archiveSection" aria-labelledby="records-title">
          <div className="archiveSectionHeading"><span>02</span><h2 id="records-title">Records</h2></div>
          <div className="archiveRecords">
            {archive.collections.map((collection) => (
              <article className={`archiveRecord archiveRecord--${collection.verificationStatus}`} key={collection.id}>
                <div className="archiveRecordTop">
                  <div><p>{collection.mode}{collection.model ? ` · ${collection.model}` : ""}</p><h3>{collection.title}</h3></div>
                  <span className="archiveStatus">{collection.verificationStatus === "verified" ? text.verified : text.pending}</span>
                </div>
                {collection.runId && <p className="archiveRun">run <code>{collection.runId}</code>{collection.promptVersion ? ` · prompt ${collection.promptVersion}` : ""}</p>}
                {collection.metrics && <dl className="archiveMetrics">{collection.metrics.map((metric) => <div key={metric.label}><dt>{metric.label}</dt><dd>{displayValue(metric.value, locale)}</dd></div>)}</dl>}
                <p className="archiveLimitation">{collection.limitation}</p>
                {(collection.rawPath || collection.reportPath) && <div className="archiveSources"><strong>{text.source}</strong>
                  {collection.rawPath && <a href={artifactHref(collection.rawPath)}>{text.raw}</a>}
                  {collection.reportPath && <a href={artifactHref(collection.reportPath)}>{text.report}</a>}
                  {collection.markdownPath && <a href={artifactHref(collection.markdownPath)}>{text.readable}</a>}
                  {collection.plotPath && <a href={artifactHref(collection.plotPath)}>{text.plot}</a>}
                </div>}
              </article>
            ))}
          </div>
        </section>

        <section className="archiveMethod" aria-labelledby="method-title">
          <div><p className="kicker">03 · Protocol</p><h2 id="method-title">{text.method}</h2><p>{text.methodText}</p><code>npm run evidence:verify</code></div>
          <div>
            <p>{text.live}</p>
            <div className="archiveSources">
              <a href={artifactHref("evidence/final/final-evaluation.v1.json")}>{text.finalJson}</a>
              <a href={artifactHref("evidence/final/final-evaluation.v1.md")}>{text.finalReadable}</a>
            </div>
          </div>
        </section>
        <aside className="archiveLimits" aria-labelledby="limits-title"><h2 id="limits-title">{text.limits}</h2><p>{text.limitText}</p></aside>
        <Link className="archiveHome" href="/">← {text.home}</Link>
      </main>
    </div>
  );
}

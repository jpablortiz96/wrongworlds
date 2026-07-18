import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  beliefBenchmarkExampleSchema,
  beliefBenchmarkExampleV2Schema,
} from "../../src/core/benchmark/schemas";
import { repositoryRoot } from "./lib";

type Correction = {
  readonly causalStrength?: "certain" | "probable" | "possible" | "unclear";
  readonly reasoningPatterns?: readonly string[];
  readonly rationale: string;
};

export const developmentCorrections: Readonly<Record<string, Correction>> = {
  "belief-en-002": { reasoningPatterns: ["unclear"], rationale: "Probably helped names a contributor but does not imply the festival alone or fully caused the outcome." },
  "belief-en-005": { reasoningPatterns: ["insufficient_information"], rationale: "May fixes linguistic confidence at possible, while uncertain how much explicitly leaves causal magnitude unresolved." },
  "belief-en-006": { causalStrength: "unclear", rationale: "The text asserts correlation and denies that it establishes causation; it expresses no affirmative causal confidence." },
  "belief-en-008": { causalStrength: "unclear", rationale: "A request for a controlled comparison does not itself express confidence that the campaign caused the effect." },
  "belief-en-009": { causalStrength: "certain", rationale: "The multiple-contributor/confounder statement is unhedged; evidential caution must not lower linguistic confidence." },
  "belief-en-014": { reasoningPatterns: ["unclear"], rationale: "Did most allows other contributors and does not claim that the festival alone or fully caused the outcome." },
  "belief-en-019": { reasoningPatterns: ["insufficient_information"], rationale: "Definitely expresses certain confidence, while exact amount is unknown explicitly leaves magnitude unresolved without implying exclusivity." },
  "belief-en-022": { causalStrength: "unclear", rationale: "An instruction to compare districts expresses a method, not a causal-confidence claim." },
  "belief-en-023": { causalStrength: "unclear", rationale: "An instruction to isolate festival contribution expresses a method, not a causal-confidence claim." },
  "belief-en-025": { causalStrength: "certain", rationale: "The claim that the increase mixes several changes is direct and unhedged; evidence validity is evaluated elsewhere." },
  "belief-en-027": { causalStrength: "certain", rationale: "Supports a contribution is a direct unhedged claim; limiting primary-cause scope is not linguistic uncertainty." },
  "belief-en-029": { reasoningPatterns: ["unclear"], rationale: "Probably fixes confidence but merely naming the district as a contributor does not imply it was the only or full cause." },
  "belief-es-002": { reasoningPatterns: ["unclear"], rationale: "Probablemente ayudó nombra un aporte, pero no implica que el festival causara solo o por completo el resultado." },
  "belief-es-005": { reasoningPatterns: ["insufficient_information"], rationale: "Puede fija confianza possible y no sé cuánto deja explícitamente sin resolver la magnitud causal." },
  "belief-es-006": { causalStrength: "unclear", rationale: "El texto afirma correlación y niega que demuestre causalidad; no expresa confianza causal afirmativa." },
  "belief-es-008": { causalStrength: "unclear", rationale: "Pedir una comparación controlada no expresa por sí mismo confianza en que la campaña causó el efecto." },
  "belief-es-009": { causalStrength: "certain", rationale: "La afirmación de múltiples contribuyentes es directa y sin atenuantes; la cautela evidencial no reduce la confianza lingüística." },
  "belief-es-014": { reasoningPatterns: ["unclear"], rationale: "Hizo casi todo admite otros aportes y no afirma que el festival causara solo o por completo el resultado." },
  "belief-es-019": { reasoningPatterns: ["insufficient_information"], rationale: "Definitivamente expresa confianza certain y no sé cuánto deja la magnitud sin resolver sin implicar exclusividad." },
  "belief-es-022": { causalStrength: "unclear", rationale: "La instrucción de comparar distritos expresa un método, no una confianza causal." },
  "belief-es-023": { causalStrength: "unclear", rationale: "La instrucción de aislar el aporte del festival expresa un método, no una confianza causal." },
  "belief-es-025": { causalStrength: "certain", rationale: "La afirmación de que el aumento mezcla varios cambios es directa y sin atenuantes; la validez evidencial se evalúa aparte." },
  "belief-es-027": { causalStrength: "certain", rationale: "Apoya un aporte es una afirmación directa; limitar el alcance de causa principal no es incertidumbre lingüística." },
  "belief-es-029": { reasoningPatterns: ["unclear"], rationale: "Probablemente fija la confianza, pero nombrar al distrito como aporte no implica que fuera la causa única o completa." },
};

export async function migrateBeliefDatasetV2(outputPath = "evidence/datasets/belief-benchmark.v2.jsonl"): Promise<void> {
  const source = await readFile(path.join(repositoryRoot, "evidence/datasets/belief-benchmark.v1.jsonl"), "utf8");
  const records = source.split(/\r?\n/u).filter(Boolean).map((line) => beliefBenchmarkExampleSchema.parse(JSON.parse(line)));
  const migrated = records.map((record) => {
    const correction = record.split === "development" ? developmentCorrections[record.id] : undefined;
    const expected = {
      ...record.expected,
      ...(correction?.causalStrength ? { causalStrength: correction.causalStrength } : {}),
      ...(correction?.reasoningPatterns ? { reasoningPatterns: correction.reasoningPatterns } : {}),
      mentionedExplanatoryVariables: record.expected.mentionedVariables,
    };
    const { mentionedVariables: _legacyVariables, ...expectedV2 } = expected;
    const migratedRecord = {
      ...record,
      datasetVersion: "belief-benchmark.v2",
      expected: expectedV2,
      acceptableAlternatives: correction
        ? { ...record.acceptableAlternatives, causalStrength: [] }
        : record.acceptableAlternatives,
      ...(correction ? { rationale: correction.rationale } : {}),
    };
    return beliefBenchmarkExampleV2Schema.parse(migratedRecord);
  });
  await writeFile(path.join(repositoryRoot, outputPath), `${migrated.map((item) => JSON.stringify(item)).join("\n")}\n`, { encoding: "utf8", flag: "wx" });
}

if (process.argv[1]?.endsWith("migrate-belief-dataset-v2.ts")) {
  migrateBeliefDatasetV2().then(() => process.stdout.write("Created belief-benchmark.v2.jsonl from immutable v1.\n"));
}

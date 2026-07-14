import { readFile } from "node:fs/promises";
import path from "node:path";
import { isMain, parseArguments, repositoryRoot } from "./lib";

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (character === '"' && quoted && line[index + 1] === '"') { cell += '"'; index += 1; }
    else if (character === '"') quoted = !quoted;
    else if (character === "," && !quoted) { cells.push(cell); cell = ""; }
    else cell += character;
  }
  cells.push(cell);
  return cells;
}

function median(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2 : sorted[middle] ?? null;
}

export async function analyzePilot(relativeOrAbsolutePath: string) {
  const absolutePath = path.isAbsolute(relativeOrAbsolutePath) ? relativeOrAbsolutePath : path.join(repositoryRoot, relativeOrAbsolutePath);
  const lines = (await readFile(absolutePath, "utf8")).split(/\r?\n/u).filter(Boolean);
  const headers = parseCsvLine(lines[0] ?? "");
  const rows = lines.slice(1).map((line) => Object.fromEntries(headers.map((header, index) => [header, parseCsvLine(line)[index] ?? ""])));
  const consented = rows.filter((row) => row.consent === "yes");
  if (consented.length === 0) return { status: "pending", participantCount: 0, message: "No consented pilot rows; no result generated." };
  const yesCount = (field: string) => consented.filter((row) => row[field] === "yes").length;
  const numeric = (field: string) => consented.map((row) => Number(row[field])).filter(Number.isFinite);
  const transferCodes = Object.fromEntries(["supported", "partial", "unsupported", "unclear"].map((code) => [code, consented.filter((row) => row.unseen_transfer_code === code).length]));
  return {
    status: "exploratory",
    participantCount: consented.length,
    locales: { en: consented.filter((row) => row.locale === "en").length, es: consented.filter((row) => row.locale === "es").length },
    completion: { signal: yesCount("completed_signal"), bloom: yesCount("completed_bloom") },
    controlledSelection: { signal: yesCount("selected_controlled_signal"), bloom: yesCount("selected_controlled_bloom") },
    transferCodes,
    medianElapsedMinutes: median(numeric("elapsed_minutes")),
    usability: {
      navigation: { median: median(numeric("usability_navigation_1_to_5")), responses: numeric("usability_navigation_1_to_5").length },
      explanation: { median: median(numeric("usability_explanation_1_to_5")), responses: numeric("usability_explanation_1_to_5").length },
      confidence: { median: median(numeric("usability_confidence_1_to_5")), responses: numeric("usability_confidence_1_to_5").length },
    },
    comments: consented.filter((row) => row.optional_comment).map((row) => ({ participantId: row.participant_id, comment: row.optional_comment })),
    limitation: "Exploratory descriptive pilot; no efficacy or population inference.",
  };
}

if (isMain(import.meta.url)) {
  const input = parseArguments(process.argv.slice(2)).get("input");
  if (!input) { process.stderr.write("--input is required.\n"); process.exitCode = 1; }
  else analyzePilot(input).then((result) => process.stdout.write(`${JSON.stringify(result, null, 2)}\n`)).catch((error: unknown) => {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`); process.exitCode = 1;
  });
}

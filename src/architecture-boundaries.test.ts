import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const forbiddenPackages = ["@supabase", "@modelcontextprotocol"];

function sourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    return statSync(path).isDirectory()
      ? sourceFiles(path)
      : [".ts", ".tsx", ".js", ".mjs"].includes(extname(path))
        ? [path]
        : [];
  });
}

describe("Milestone 3 architecture boundary", () => {
  it("does not declare or import forbidden future-scope packages", () => {
    const packageJson = readFileSync(join(projectRoot, "package.json"), "utf8");
    const sources = sourceFiles(join(projectRoot, "src"))
      .map((file) => readFileSync(file, "utf8"))
      .join("\n");

    for (const forbidden of forbiddenPackages) {
      expect(packageJson.toLowerCase()).not.toContain(`"${forbidden}`);
      expect(sources.toLowerCase()).not.toContain(`from "${forbidden}`);
      expect(sources.toLowerCase()).not.toContain(`from '${forbidden}`);
    }
  });

  it("keeps the OpenAI SDK inside the server-only integration boundary", () => {
    const sourceEntries = sourceFiles(join(projectRoot, "src"))
      .filter((file) => !file.endsWith(".test.ts"))
      .map((file) => ({
        file,
        source: readFileSync(file, "utf8").toLowerCase(),
      }));
    const imports = sourceEntries.filter(({ source }) =>
      source.includes('from "openai') || source.includes("from 'openai"),
    );

    expect(imports.length).toBeGreaterThan(0);
    for (const entry of imports) {
      expect(entry.file.replaceAll("\\", "/")).toContain("/src/integrations/openai/");
    }
  });

  it("keeps causal constants and engines out of immersive visual components", () => {
    const immersiveDirectory = join(projectRoot, "src", "experience", "immersive");
    const sources = sourceFiles(immersiveDirectory)
      .filter((file) => !file.endsWith(".test.ts"))
      .map((file) => readFileSync(file, "utf8"))
      .join("\n");

    for (const causalLiteral of ["+10", "+20", "+40", "+70"]) {
      expect(sources).not.toContain(causalLiteral);
    }
    for (const forbiddenBoundary of [
      "core/simulation/engine",
      "core/learning/state-machine",
      "core/learning/evidence-rules",
      "scenarios/signal-city/manifest",
    ]) {
      expect(sources).not.toContain(forbiddenBoundary);
    }
  });
});

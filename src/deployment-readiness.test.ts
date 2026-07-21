import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { releasePresentationArtifactPaths } from "./integrations/evidence/load-archive";

const root = path.resolve(import.meta.dirname, "..");

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(absolute);
    return /\.(ts|tsx)$/u.test(entry.name) ? [absolute] : [];
  });
}

describe("deployment readiness", () => {
  it("ships the immutable evidence files required by server-rendered public routes", () => {
    const config = readFileSync(path.join(root, "next.config.ts"), "utf8");
    expect(config).toContain('"/": ["./evidence/final/final-evaluation.v1.json"]');
    expect(config).toContain('"/evidence": ["./evidence/archive-manifest.json"]');
    expect(config).toContain('"/evidence/artifacts/*": ["./evidence/**/*"]');
  });

  it("documents offline-first deployment without a client-exposed OpenAI secret", () => {
    const example = readFileSync(path.join(root, ".env.example"), "utf8");
    const clientSource = sourceFiles(path.join(root, "src", "experience"))
      .map((entry) => readFileSync(entry, "utf8"))
      .join("\n");
    expect(example).toContain("WRONGWORLDS_DISABLE_LIVE=1");
    expect(example).toContain("OPENAI_MODEL=gpt-5.6-sol");
    expect(example).not.toContain("NEXT_PUBLIC_OPENAI");
    expect(clientSource).not.toContain("OPENAI_API_KEY");
  });

  it("publishes only an explicit set of release screenshots and final evaluation files", () => {
    expect(releasePresentationArtifactPaths).toHaveLength(13);
    expect(releasePresentationArtifactPaths.every((artifact) => existsSync(path.join(root, artifact)))).toBe(true);
    expect(releasePresentationArtifactPaths.every((artifact) => artifact.endsWith(".png") || artifact.includes("/final/"))).toBe(true);
  });
});

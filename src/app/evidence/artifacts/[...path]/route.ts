import { readFile } from "node:fs/promises";
import path from "node:path";
import { evidenceArtifactAllowlist, loadEvidenceArchive } from "../../../../integrations/evidence/load-archive";

const contentTypes: Record<string, string> = {
  ".json": "application/json; charset=utf-8",
  ".jsonl": "application/x-ndjson; charset=utf-8",
  ".csv": "text/csv; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml; charset=utf-8",
};

export async function GET(_request: Request, context: { params: Promise<{ path: string[] }> }) {
  const params = await context.params;
  const relativePath = `evidence/${params.path.join("/")}`;
  const manifest = await loadEvidenceArchive();
  if (!evidenceArtifactAllowlist(manifest).has(relativePath)) return new Response("Not found", { status: 404 });
  const absolutePath = path.resolve(process.cwd(), relativePath);
  const evidenceRoot = path.resolve(process.cwd(), "evidence");
  if (!absolutePath.startsWith(`${evidenceRoot}${path.sep}`)) return new Response("Not found", { status: 404 });
  const body = await readFile(absolutePath);
  return new Response(body, {
    headers: {
      "Content-Type": contentTypes[path.extname(relativePath)] ?? "application/octet-stream",
      "Content-Disposition": `inline; filename="${path.basename(relativePath)}"`,
      "Cache-Control": "public, max-age=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

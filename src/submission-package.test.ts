import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { submissionImageSpecs, submissionManifestVersion } from "../scripts/submission-assets";
import { openGraphImage, siteMetadata } from "./app/site-metadata";

const root = process.cwd();

function localReadmeTargets(markdown: string): string[] {
  const markdownTargets = [...markdown.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)].flatMap((match) => match[1] ? [match[1]] : []);
  const htmlTargets = [...markdown.matchAll(/(?:src|href)="([^"]+)"/g)].flatMap((match) => match[1] ? [match[1]] : []);
  return [...markdownTargets, ...htmlTargets]
    .map((target) => target.replace(/^<|>$/g, "").split("#", 1)[0] ?? "")
    .filter((target) => target.length > 0 && !/^(?:https?:|mailto:)/u.test(target));
}

describe("judge-facing submission package", () => {
  it("publishes exact Open Graph and Twitter image metadata", () => {
    expect(openGraphImage).toEqual({
      url: "/wrongworlds-og.png",
      width: 1200,
      height: 630,
      alt: "WrongWorlds — enter a world built from a wrong answer and escape with better reasoning.",
    });
    expect(siteMetadata).toMatchObject({
      title: "WrongWorlds — Museum of Possible Realities",
      description: "Your wrong answer becomes a world you must escape.",
      openGraph: { images: [openGraphImage] },
      twitter: { card: "summary_large_image", images: ["/wrongworlds-og.png"] },
    });
  });

  it("keeps every repository-relative README link resolvable and the gallery to six images", () => {
    const readme = readFileSync(path.join(root, "README.md"), "utf8");
    const missing = localReadmeTargets(readme).filter((target) => !existsSync(path.join(root, target)));
    expect(missing).toEqual([]);
    expect(readme.indexOf("wrongworlds-hero-fracture.webp")).toBeLessThan(readme.indexOf("## The thesis"));
    expect(readme).toContain("public/submission/v1/wrongworlds-journey.webp");
    const gallery = readme.split("## Visual gallery\n", 2)[1]?.split("\n## ", 1)[0] ?? "";
    expect([...gallery.matchAll(/<img /g)]).toHaveLength(6);
    expect(gallery).not.toContain("03-evidence-collected.webp");
    expect([...gallery.matchAll(/public\/submission\/v1\/([^".]+\.webp)/g)].map((match) => match[1])).toEqual([
      "01-portal-of-belief.webp",
      "02-signal-city-investigation.webp",
      "04-reality-fracture.webp",
      "05-rebuild-constellation.webp",
      "06-bloom-station-transfer.webp",
      "07-world-escaped.webp",
    ]);
  });

  it("keeps the deterministic manifest aligned with the exact public image set", () => {
    const manifest = JSON.parse(readFileSync(path.join(root, "public", "submission", "v1", "manifest.json"), "utf8")) as {
      schemaVersion: string;
      images: Array<{ filename: string; width: number; height: number; format: string }>;
    };
    expect(manifest.schemaVersion).toBe(submissionManifestVersion);
    expect(manifest.images.map(({ filename, width, height, format }) => ({ filename, width, height, format }))).toEqual(
      submissionImageSpecs.map(({ filename, width, height, format }) => ({ filename, width, height, format })),
    );
  });
});

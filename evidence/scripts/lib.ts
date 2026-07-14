import { createHash } from "node:crypto";
import { readFile, writeFile, access } from "node:fs/promises";
import { constants } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { z } from "zod";

export const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  return `{${Object.entries(value as Record<string, unknown>)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, item]) => `${JSON.stringify(key)}:${canonicalJson(item)}`).join(",")}}`;
}

export function sha256(value: unknown): string {
  return createHash("sha256").update(typeof value === "string" ? value : canonicalJson(value)).digest("hex");
}

export async function readJsonLines<T>(relativePath: string, schema: z.ZodType<T>): Promise<T[]> {
  const raw = await readFile(path.join(repositoryRoot, relativePath), "utf8");
  return raw.split(/\r?\n/u).filter((line) => line.trim().length > 0).map((line, index) => {
    const parsed: unknown = JSON.parse(line);
    const result = schema.safeParse(parsed);
    if (!result.success) throw new Error(`${relativePath}:${index + 1}: ${result.error.message}`);
    return result.data;
  });
}

export async function readJson(relativePath: string): Promise<unknown> {
  return JSON.parse(await readFile(path.join(repositoryRoot, relativePath), "utf8")) as unknown;
}

export async function writeNewJson(relativePath: string, value: unknown): Promise<void> {
  const absolutePath = path.join(repositoryRoot, relativePath);
  try {
    await access(absolutePath, constants.F_OK);
    throw new Error(`Append-only protection: ${relativePath} already exists.`);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Append-only protection:")) throw error;
  }
  await writeFile(absolutePath, `${JSON.stringify(value, null, 2)}\n`, { encoding: "utf8", flag: "wx" });
}

export async function writeText(relativePath: string, content: string): Promise<void> {
  await writeFile(path.join(repositoryRoot, relativePath), content, "utf8");
}

export function parseArguments(argv: readonly string[]): Map<string, string> {
  const argumentsMap = new Map<string, string>();
  for (let index = 0; index < argv.length; index += 1) {
    const item = argv[index];
    if (!item?.startsWith("--")) continue;
    const [inlineKey, inlineValue] = item.slice(2).split("=", 2);
    if (!inlineKey) continue;
    if (inlineValue !== undefined) argumentsMap.set(inlineKey, inlineValue);
    else {
      const next = argv[index + 1];
      if (next && !next.startsWith("--")) {
        argumentsMap.set(inlineKey, next);
        index += 1;
      } else argumentsMap.set(inlineKey, "true");
    }
  }
  return argumentsMap;
}

export function createRunId(prefix: string): string {
  const timestamp = new Date().toISOString().replaceAll(/[-:.]/gu, "").replace("Z", "Z");
  return `${prefix}-${timestamp}-${process.pid}`;
}

export function isMain(importMetaUrl: string): boolean {
  return process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(importMetaUrl);
}

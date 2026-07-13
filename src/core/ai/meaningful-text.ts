export interface MeaningfulTextResult {
  readonly accepted: boolean;
  readonly characterCount: number;
  readonly wordCount: number;
}

export function evaluateMeaningfulExplanation(text: string): MeaningfulTextResult {
  const normalized = text.trim().replace(/\s+/g, " ");
  const words = normalized.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu) ?? [];
  return {
    accepted: normalized.length >= 20 && words.length >= 5,
    characterCount: normalized.length,
    wordCount: words.length,
  };
}

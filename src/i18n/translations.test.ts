import { describe, expect, it } from "vitest";
import { en, es } from "./translations";

describe("translations", () => {
  it("contains the same required keys in English and Spanish", () => {
    expect(Object.keys(es).sort()).toEqual(Object.keys(en).sort());
  });

  it("contains no blank translations", () => {
    for (const dictionary of [en, es]) {
      expect(Object.values(dictionary).every((value) => value.trim().length > 0)).toBe(true);
    }
  });
});

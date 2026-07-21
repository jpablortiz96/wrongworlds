import { describe, expect, it } from "vitest";
import { gamefrontAssets, requiredGamefrontAssetIds } from "./gamefront-assets";
import { gamefrontCopy } from "./gamefront-copy";

describe("gamefront asset contract", () => {
  it("contains exactly the approved thirteen production slots", () => {
    expect(gamefrontAssets.map((asset) => asset.path)).toEqual([
      "/gamefront/v1/echo/echo-arrival.webp",
      "/gamefront/v1/echo/echo-investigation.webp",
      "/gamefront/v1/echo/echo-fracture.webp",
      "/gamefront/v1/echo/echo-rebuild.webp",
      "/gamefront/v1/echo/echo-escape.webp",
      "/gamefront/v1/worlds/signal-city-master.webp",
      "/gamefront/v1/worlds/bloom-station-master.webp",
      "/gamefront/v1/portals/reality-portal.webp",
      "/gamefront/v1/belief/belief-core.webp",
      "/gamefront/v1/interactables/campaign-transmitter.webp",
      "/gamefront/v1/interactables/festival-stage.webp",
      "/gamefront/v1/interactables/commercial-district.webp",
      "/gamefront/v1/effects/fracture-overlay.png",
    ]);
    expect(new Set(requiredGamefrontAssetIds).size).toBe(13);
  });

  it("keeps gamefront copy keys and five act labels bilingual", () => {
    expect(Object.keys(gamefrontCopy.es)).toEqual(Object.keys(gamefrontCopy.en));
    expect(gamefrontCopy.en.acts).toHaveLength(5);
    expect(gamefrontCopy.es.acts).toHaveLength(5);
    expect(Object.values(gamefrontCopy.en).every((value) => Array.isArray(value) || value.length > 0)).toBe(true);
    expect(Object.values(gamefrontCopy.es).every((value) => Array.isArray(value) || value.length > 0)).toBe(true);
  });
});

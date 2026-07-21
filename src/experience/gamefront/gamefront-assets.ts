export const gamefrontAssets = [
  { id: "echo-arrival", path: "/gamefront/v1/echo/echo-arrival.webp", kind: "character" },
  { id: "echo-investigation", path: "/gamefront/v1/echo/echo-investigation.webp", kind: "character" },
  { id: "echo-fracture", path: "/gamefront/v1/echo/echo-fracture.webp", kind: "character" },
  { id: "echo-rebuild", path: "/gamefront/v1/echo/echo-rebuild.webp", kind: "character" },
  { id: "echo-escape", path: "/gamefront/v1/echo/echo-escape.webp", kind: "character" },
  { id: "signal-city-master", path: "/gamefront/v1/worlds/signal-city-master.webp", kind: "environment" },
  { id: "bloom-station-master", path: "/gamefront/v1/worlds/bloom-station-master.webp", kind: "environment" },
  { id: "reality-portal", path: "/gamefront/v1/portals/reality-portal.webp", kind: "portal" },
  { id: "belief-core", path: "/gamefront/v1/belief/belief-core.webp", kind: "object" },
  { id: "campaign-transmitter", path: "/gamefront/v1/interactables/campaign-transmitter.webp", kind: "interactable" },
  { id: "festival-stage", path: "/gamefront/v1/interactables/festival-stage.webp", kind: "interactable" },
  { id: "commercial-district", path: "/gamefront/v1/interactables/commercial-district.webp", kind: "interactable" },
  { id: "fracture-overlay", path: "/gamefront/v1/effects/fracture-overlay.png", kind: "effect" },
] as const;

export type GamefrontAsset = (typeof gamefrontAssets)[number];
export type GamefrontAssetId = GamefrontAsset["id"];

export const requiredGamefrontAssetIds = gamefrontAssets.map((asset) => asset.id);

export function getGamefrontAsset(id: GamefrontAssetId): GamefrontAsset {
  const asset = gamefrontAssets.find((candidate) => candidate.id === id);
  if (!asset) throw new Error(`Unknown gamefront asset: ${id}`);
  return asset;
}

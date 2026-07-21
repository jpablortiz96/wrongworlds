import Image from "next/image";
import type { GamefrontCopy } from "../gamefront-copy";
import { getGamefrontAsset, type GamefrontAssetId } from "../gamefront-assets";
import type { EchoPose } from "../gamefront-view-model";
import styles from "../judge-gamefront.module.css";

const echoAssets: Record<EchoPose, GamefrontAssetId> = {
  arrival: "echo-arrival",
  investigation: "echo-investigation",
  fracture: "echo-fracture",
  rebuild: "echo-rebuild",
  escape: "echo-escape",
};

export function GameArt({
  id,
  availableAssets,
  className = "",
  meaningfulAlt = "",
  priority = false,
}: {
  readonly id: GamefrontAssetId;
  readonly availableAssets: ReadonlySet<GamefrontAssetId>;
  readonly className?: string | undefined;
  readonly meaningfulAlt?: string | undefined;
  readonly priority?: boolean;
}) {
  if (!availableAssets.has(id)) return null;

  const asset = getGamefrontAsset(id);
  return (
    <div className={`${styles.artSlot} ${className}`} data-asset-id={id} data-asset-state="ready">
      <Image src={asset.path} alt={meaningfulAlt} fill priority={priority} sizes="100vw" />
    </div>
  );
}

export function EchoAvatar({
  pose,
  availableAssets,
  copy,
}: {
  readonly pose: EchoPose;
  readonly availableAssets: ReadonlySet<GamefrontAssetId>;
  readonly copy: GamefrontCopy;
}) {
  return <GameArt id={echoAssets[pose]} availableAssets={availableAssets} className={styles.echo} meaningfulAlt={copy.echo} />;
}

import Image from "next/image";
import { mediaSrc } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Player } from "@/payload-types";
import { PlayerSilhouette } from "./player-silhouette";

/** 3:4 player picture: the uploaded portrait, or the kit silhouette while there is none. */
export function PlayerPhoto({
  player,
  sizes,
  priority = false,
  className,
}: {
  player: Pick<Player, "photo" | "number" | "name">;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const img = mediaSrc(player.photo, "portrait");
  return (
    <div className={cn("bg-surface relative aspect-[3/4] overflow-hidden", className)}>
      {img ? (
        <Image
          src={img.src}
          alt={img.alt || player.name}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover object-top"
        />
      ) : (
        <PlayerSilhouette number={player.number} />
      )}
    </div>
  );
}

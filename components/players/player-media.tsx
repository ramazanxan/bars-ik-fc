"use client";

import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { LazyPlayerStage } from "@/components/3d/lazy";
import { cn } from "@/lib/utils";

/** Photo by default; the 3D figure loads only when its tab is chosen. */
export function PlayerMedia({
  photo,
  player,
}: {
  photo: ReactNode;
  player: { slug: string; name: string; number: number | null };
}) {
  const t = useTranslations("player");
  const [view, setView] = useState<"photo" | "3d">("photo");
  const tabs = [
    { id: "photo" as const, label: t("photoTab") },
    { id: "3d" as const, label: t("modelTab") },
  ];
  return (
    <div>
      <div className="rounded-panel border-hairline relative aspect-[3/4] overflow-hidden border">
        {view === "photo" ? (
          photo
        ) : (
          <div className="bg-surface bg-ornament h-full">
            <LazyPlayerStage player={player} label={t("model")} />
          </div>
        )}
      </div>
      <div role="tablist" aria-label={t("model")} className="mt-3 flex gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={view === tab.id}
            onClick={() => setView(tab.id)}
            className={cn(
              "rounded-control border-hairline text-text-2 h-10 border px-4 text-sm",
              view === tab.id && "bg-text text-bg border-transparent",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
}

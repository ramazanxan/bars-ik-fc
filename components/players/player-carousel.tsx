"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { LazyPlayerStage } from "@/components/3d/lazy";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { Player } from "@/payload-types";

export type CarouselPlayer = {
  slug: string;
  name: string;
  number: number | null;
  position: Player["position"];
  isCaptain: boolean;
  country: string | null;
};

/** One 3D player at a time; arrows, keys or the name list move between them. */
export function PlayerCarousel({ players }: { players: CarouselPlayer[] }) {
  const t = useTranslations("players");
  const tp = useTranslations("positions");
  const [index, setIndex] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);
  const total = players.length;
  const player = players[index];

  const go = useCallback((delta: number) => setIndex((i) => (i + delta + total) % total), [total]);

  useEffect(() => {
    const active = listRef.current?.querySelector<HTMLElement>("[aria-current='true']");
    active?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [index]);

  if (!player) return null;

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    }
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t("carousel")}
      onKeyDown={onKeyDown}
      className="container-site"
    >
      <div className="rounded-panel border-hairline bg-surface grid overflow-hidden border lg:grid-cols-[1.05fr_1fr]">
        <div className="bg-ornament relative aspect-[4/5] max-h-[38rem] w-full sm:aspect-[5/5] lg:aspect-auto lg:min-h-[34rem]">
          <LazyPlayerStage player={player} label={`${t("carousel")}: ${player.name}`} />
        </div>

        <div className="border-hairline flex flex-col justify-between gap-10 border-t p-6 md:p-10 lg:border-t-0 lg:border-l">
          <div aria-live="polite" aria-atomic="true">
            <p className="text-text-3 text-sm">{t("counter", { current: index + 1, total })}</p>
            <div className="mt-6 flex items-baseline gap-4">
              <span className="figure text-brand text-[clamp(3rem,7vw,5rem)] leading-none">
                {player.number ?? "–"}
              </span>
              {player.isCaptain ? (
                <span className="border-hairline-strong text-text-2 rounded-tag border px-2 py-0.5 text-xs">
                  {t("captain")}
                </span>
              ) : null}
            </div>
            <h2 className="mt-4 text-[clamp(1.75rem,4vw,2.75rem)] leading-[1.08] font-semibold">
              {player.name}
            </h2>
            <p className="text-text-2 mt-3 text-lg">
              {tp(player.position)}
              {player.country ? `, ${player.country}` : ""}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="secondary" size="icon" onClick={() => go(-1)} aria-label={t("prev")}>
              <ArrowLeft className="size-5" strokeWidth={1.75} />
            </Button>
            <Button variant="secondary" size="icon" onClick={() => go(1)} aria-label={t("next")}>
              <ArrowRight className="size-5" strokeWidth={1.75} />
            </Button>
            <Button asChild size="lg" className="ml-auto">
              <Link href={`/players/${player.slug}`}>{t("more")}</Link>
            </Button>
          </div>
        </div>
      </div>

      <ol
        ref={listRef}
        className="mt-4 flex snap-x [scrollbar-width:thin] gap-2 overflow-x-auto pb-2"
        aria-label={t("catalog")}
      >
        {players.map((p, i) => (
          <li key={p.slug} className="snap-center">
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-current={i === index ? "true" : undefined}
              className={cn(
                "rounded-control border-hairline text-text-2 hover:text-text flex h-11 items-center gap-2.5 border pr-3.5 pl-2 text-sm leading-none whitespace-nowrap transition-colors",
                i === index && "border-brand text-text bg-raised",
              )}
            >
              <span
                className={cn(
                  "figure rounded-tag grid h-6 min-w-7 place-items-center px-1 text-[13px] leading-none",
                  i === index ? "bg-brand text-on-brand" : "bg-raised text-text-2",
                )}
              >
                {p.number ?? "–"}
              </span>
              {p.name}
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

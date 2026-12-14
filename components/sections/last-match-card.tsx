import { CalendarDays, MapPin } from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import type { seasonTotals } from "@/lib/cms";
import { formatDate, mediaSrc, outcome } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Match } from "@/payload-types";

type Totals = ReturnType<typeof seasonTotals>;

function Crest({ src, short, name }: { src: string | null; short?: string | null; name: string }) {
  return src ? (
    <Image src={src} alt="" width={36} height={36} className="size-9 object-contain" />
  ) : (
    <span className="bg-raised text-text-2 grid size-9 place-items-center rounded-full text-[11px] font-medium">
      {(short ?? name.slice(0, 2)).toUpperCase()}
    </span>
  );
}

/** Last result plus season totals, read from the CMS. */
export async function LastMatchCard({
  match,
  totals,

  locale,
  className,
  compact = false,
  showSeason = true,
}: {
  match: Match;
  totals: Totals;
  locale: Locale;
  className?: string;
  /** Smaller paddings and score for the hero. */
  compact?: boolean;
  /** Season totals under the result; the home page shows them in their own block. */
  showSeason?: boolean;
}) {
  const t = await getTranslations("lastMatch");
  const tm = await getTranslations("matches");
  const tc = await getTranslations("competitions");
  const home = match.isHome !== false;
  const res = outcome(match.scoreFor, match.scoreAgainst);
  const bars = { src: "/brand/bars-crest-256.webp", name: t("home"), short: null };
  const opp = {
    src: mediaSrc(match.opponentLogo, "sm")?.src ?? null,
    name: match.opponent,
    short: match.opponentShort,
  };
  const [left, right] = home ? [bars, opp] : [opp, bars];
  const score = home
    ? `${match.scoreFor}:${match.scoreAgainst}`
    : `${match.scoreAgainst}:${match.scoreFor}`;
  const dot = { win: "bg-win", draw: "bg-draw", loss: "bg-loss" } as const;

  const stats = [
    { label: t("played"), value: totals.played },
    { label: t("wins"), value: totals.wins },
    { label: t("draws"), value: totals.draws },
    { label: t("losses"), value: totals.losses },
    { label: t("goals"), value: `${totals.goalsFor}:${totals.goalsAgainst}` },
  ];

  return (
    <article
      aria-label={t("label")}
      className={cn(
        "rounded-panel border-hairline-strong bg-surface border",
        compact ? "p-4" : "p-5",
        className,
      )}
    >
      <header className="flex items-center justify-between gap-4 text-[13px]">
        <h2 className="text-text font-sans text-[13px] font-medium">{t("label")}</h2>
        <span className="text-text-3">{tc(match.competition)}</span>
      </header>

      <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div className="flex min-w-0 flex-col items-start gap-2">
          <Crest {...left} />
          <span className="text-text truncate text-[15px]">{left.name}</span>
        </div>
        <div className="flex flex-col items-center gap-1.5">
          <span
            className={cn("figure text-text leading-none", compact ? "text-[28px]" : "text-[36px]")}
          >
            {score}
          </span>
          {res ? (
            <span className="text-text-2 inline-flex items-center gap-1.5 text-xs">
              <span className={cn("size-1.5 rounded-full", dot[res])} aria-hidden="true" />
              {tm(res)}
            </span>
          ) : null}
        </div>
        <div className="flex min-w-0 flex-col items-end gap-2">
          <Crest {...right} />
          <span className="text-text truncate text-right text-[15px]">{right.name}</span>
        </div>
      </div>

      <dl className="border-hairline text-text-2 mt-5 grid gap-2 border-t pt-4 text-[13px]">
        <div className="flex items-center gap-2.5">
          <dt className="sr-only">{t("dateLabel")}</dt>
          <CalendarDays
            className="text-text-3 size-4 shrink-0"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <dd>
            <time dateTime={match.date}>{formatDate(locale, match.date)}</time>
          </dd>
        </div>
        {match.venue ? (
          <div className="flex items-center gap-2.5">
            <dt className="sr-only">{t("venueLabel")}</dt>
            <MapPin className="text-text-3 size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <dd>{match.venue}</dd>
          </div>
        ) : null}
      </dl>

      {showSeason ? (
        <div className="border-hairline mt-4 border-t pt-4">
          <p className="text-text-3 text-[13px]">{t("season")}</p>
          <dl className="mt-3 grid grid-cols-5 gap-2">
            {stats.map((s) => (
              <div key={s.label} className="min-w-0">
                <dd className="figure text-text text-xl leading-none">{s.value}</dd>
                <dt className="text-text-3 mt-1.5 truncate text-[11px]">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
    </article>
  );
}

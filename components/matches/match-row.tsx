import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { formatDate, mediaSrc, outcome } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Match } from "@/payload-types";

const outcomeDot = { win: "bg-win", draw: "bg-draw", loss: "bg-loss" } as const;

function Team({
  name,
  short,
  logo,
  bars,
  align,
}: {
  name: string;
  short?: string | null;
  logo?: string | null;
  bars: boolean;
  align: "start" | "end";
}) {
  return (
    <span
      className={cn(
        "flex min-w-0 items-center gap-2.5",
        align === "end" && "flex-row-reverse text-right",
      )}
    >
      {bars || logo ? (
        <Image
          src={bars ? "/brand/bars-crest-256.webp" : (logo as string)}
          alt=""
          width={28}
          height={28}
          className="size-7 shrink-0 object-contain"
        />
      ) : (
        <span className="bg-raised text-text-2 grid size-7 shrink-0 place-items-center rounded-full text-[10px] font-medium">
          {(short ?? name.slice(0, 2)).toUpperCase()}
        </span>
      )}
      <span
        className={cn(
          "line-clamp-2 text-sm leading-tight break-words md:text-[15px]",
          bars ? "text-text font-medium" : "text-text-2",
        )}
      >
        {name}
      </span>
    </span>
  );
}

/** One fixture or result. Bars always appears on its real side: home left, away right. */
export async function MatchRow({
  match,
  locale,
  clubName,
}: {
  match: Match;
  locale: Locale;
  clubName: string;
}) {
  const t = await getTranslations("matches");
  const tc = await getTranslations("competitions");
  const home = match.isHome !== false;
  const res = outcome(match.scoreFor, match.scoreAgainst);
  const finished = match.status === "finished" && res;
  const left = home ? match.scoreFor : match.scoreAgainst;
  const right = home ? match.scoreAgainst : match.scoreFor;
  const logo = mediaSrc(match.opponentLogo, "sm")?.src ?? null;

  return (
    <li className="border-hairline grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 border-b py-4 md:grid-cols-[9.5rem_1fr_auto]">
      <div className="text-text-3 col-span-2 flex gap-3 text-xs md:col-span-1 md:block md:text-sm">
        <time dateTime={match.date} className="text-text-2 md:block">
          {formatDate(locale, match.date, { day: "numeric", month: "short" })}
        </time>
        <span className="md:mt-0.5 md:block">
          {tc(match.competition)},{" "}
          {home ? t("home").toLocaleLowerCase() : t("away").toLocaleLowerCase()}
        </span>
      </div>
      <div className="grid min-w-0 grid-cols-[1fr_auto_1fr] items-center gap-2 md:gap-3">
        <Team
          name={home ? clubName : match.opponent}
          short={home ? null : match.opponentShort}
          logo={home ? null : logo}
          bars={home}
          align="end"
        />
        <span className="figure min-w-[2.75rem] text-center text-lg md:min-w-[3.5rem] md:text-xl">
          {finished
            ? `${left}:${right}`
            : formatDate(locale, match.date, { hour: "2-digit", minute: "2-digit" })}
        </span>
        <Team
          name={home ? match.opponent : clubName}
          short={home ? match.opponentShort : null}
          logo={home ? logo : null}
          bars={!home}
          align="start"
        />
      </div>
      {finished ? (
        <span className="text-text-2 inline-flex items-center justify-end gap-2 text-sm md:w-24">
          <span className={cn("size-1.5 rounded-full", outcomeDot[res])} aria-hidden="true" />
          <span className="sr-only md:not-sr-only">{t(res)}</span>
        </span>
      ) : (
        <span className="md:w-24" />
      )}
    </li>
  );
}

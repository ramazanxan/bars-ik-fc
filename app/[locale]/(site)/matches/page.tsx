import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LazyPitchStage } from "@/components/3d/lazy";
import { MatchRow } from "@/components/matches/match-row";
import { PageHeader } from "@/components/ui/page-header";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getMatches, seasonTotals } from "@/lib/cms";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Match } from "@/payload-types";

type Props = {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{ competition?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "matches" });
  return { title: t("title"), description: t("description") };
}

export default async function MatchesPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const [t, tc, tp, all] = await Promise.all([
    getTranslations("matches"),
    getTranslations("competitions"),
    getTranslations("player"),
    getMatches(locale),
  ]);
  const club = tp("clubName").replace(/[«»]/g, "").split(" ")[0] ?? "Барс";

  const competitions = [...new Set(all.map((m) => m.competition))];
  const competition = competitions.find((c) => c === sp.competition);
  const list = competition ? all.filter((m) => m.competition === competition) : all;
  const upcoming = list
    .filter((m) => m.status !== "finished")
    .sort((a, b) => a.date.localeCompare(b.date));
  const results = list.filter((m) => m.status === "finished");
  const totals = seasonTotals(results);
  const cleanSheets = results.filter((m) => (m.scoreAgainst ?? 1) === 0).length;

  // Results grouped by month, newest first.
  const byMonth = new Map<string, Match[]>();
  for (const m of results) {
    const key = m.date.slice(0, 7);
    byMonth.set(key, [...(byMonth.get(key) ?? []), m]);
  }

  const figures = [
    { label: t("played"), value: totals.played },
    { label: t("wins"), value: totals.wins },
    { label: t("draws"), value: totals.draws },
    { label: t("losses"), value: totals.losses },
    { label: t("goals"), value: `${totals.goalsFor}:${totals.goalsAgainst}` },
    { label: t("cleanSheets"), value: cleanSheets },
  ];

  return (
    <>
      <PageHeader
        title={t("title")}
        lead={t("description")}
        aside={
          <div className="aspect-[16/11] w-[26rem] lg:-my-16 lg:w-[36rem]">
            <LazyPitchStage label="" />
          </div>
        }
      />
      <div className="container-site pb-24">
        {competitions.length > 1 ? (
          <nav aria-label={t("competition")} className="mb-10 flex flex-wrap gap-2">
            {[undefined, ...competitions].map((c) => (
              <Link
                key={c ?? "all"}
                href={c ? `/matches?competition=${c}` : "/matches"}
                aria-current={c === competition ? "page" : undefined}
                className={cn(
                  "rounded-control border-hairline text-text-2 hover:text-text inline-flex h-10 items-center border px-3.5 text-sm",
                  c === competition && "bg-text text-bg hover:text-bg border-transparent",
                )}
              >
                {c ? tc(c) : t("allCompetitions")}
              </Link>
            ))}
          </nav>
        ) : null}

        <section aria-labelledby="upcoming">
          <h2 id="upcoming" className="text-2xl md:text-[28px]">
            {t("upcoming")}
          </h2>
          {upcoming.length ? (
            <ul className="rounded-card border-hairline bg-surface mt-6 border px-4 md:px-6 [&>li:last-child]:border-b-0">
              {upcoming.map((m) => (
                <MatchRow key={m.id} match={m} locale={locale} clubName={club} />
              ))}
            </ul>
          ) : (
            <p className="text-text-2 rounded-card border-hairline mt-6 border p-6">
              {t("noUpcoming")}
            </p>
          )}
        </section>

        {results.length ? (
          <section aria-labelledby="totals" className="mt-16">
            <h2 id="totals" className="text-2xl md:text-[28px]">
              {t("totals")}
            </h2>
            <dl className="rounded-panel border-hairline bg-surface mt-6 grid grid-cols-3 gap-y-6 border p-6 md:grid-cols-6">
              {figures.map((f) => (
                <div key={f.label}>
                  <dd className="figure text-[clamp(1.5rem,3vw,2.25rem)] leading-none">
                    {f.value}
                  </dd>
                  <dt className="text-text-3 mt-2 text-sm">{f.label}</dt>
                </div>
              ))}
            </dl>
          </section>
        ) : null}

        <section aria-labelledby="results" className="mt-16">
          <h2 id="results" className="text-2xl md:text-[28px]">
            {t("results")}
          </h2>
          {[...byMonth.entries()].map(([month, ms]) => (
            <div key={month} className="mt-8">
              <h3 className="text-text-3 font-sans text-sm font-normal capitalize">
                {formatDate(locale, `${month}-15T12:00:00Z`, { month: "long", year: "numeric" })}
              </h3>
              <ul className="rounded-card border-hairline bg-surface mt-3 border px-4 md:px-6 [&>li:last-child]:border-b-0">
                {ms.map((m) => (
                  <MatchRow key={m.id} match={m} locale={locale} clubName={club} />
                ))}
              </ul>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}

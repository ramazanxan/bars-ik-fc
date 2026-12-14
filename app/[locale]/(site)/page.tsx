import { getTranslations, setRequestLocale } from "next-intl/server";
import { LazyHeroStage } from "@/components/3d/lazy";
import { MatchRow } from "@/components/matches/match-row";
import { NewsCard } from "@/components/news/news-card";
import { PlayerPhoto } from "@/components/players/player-photo";
import { LastMatchCard } from "@/components/sections/last-match-card";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getMatches, getNews, getPlayers, seasonTotals } from "@/lib/cms";
import { siteConfig } from "@/lib/site";

export const revalidate = 60;

export default async function HomePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, ts, tp, tm, matches, news, players] = await Promise.all([
    getTranslations("home"),
    getTranslations("sections"),
    getTranslations("player"),
    getTranslations("matches"),
    getMatches(locale, { status: "finished" }),
    getNews(locale, { limit: 3 }),
    getPlayers(locale),
  ]);
  const last = matches[0];
  const season = last?.season ?? "";
  const totals = seasonTotals(matches.filter((m) => m.season === season));
  const club = tp("clubName").replace(/[«»]/g, "").split(" ")[0] ?? "Барс";
  const featured = players.filter((p) => p.isCaptain || p.number).slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsTeam",
    name: siteConfig.name,
    sport: "Football",
    url: siteConfig.url,
    logo: `${siteConfig.url}/brand/bars-crest.webp`,
    location: { "@type": "Place", name: "Ынтымак Арена", address: "Каракол, Кыргызстан" },
    sameAs: [siteConfig.source, siteConfig.social.instagram],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="relative overflow-hidden">
        <div className="container-site grid min-h-svh items-center gap-12 pt-28 pb-16 lg:grid-cols-[1fr_1.1fr] lg:gap-6 lg:pt-24 lg:pb-12">
          <div className="animate-rise max-w-xl">
            <h1 className="text-[clamp(2.25rem,8vw,5rem)] leading-[1] font-bold">{t("title")}</h1>
            <p className="text-text-2 mt-6 max-w-[36rem] text-lg leading-[1.6]">{t("subtitle")}</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/players">{t("ctaPlayers")}</Link>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <Link href="/news">{t("ctaNews")}</Link>
              </Button>
            </div>
            {last ? (
              <LastMatchCard
                match={last}
                totals={totals}
                locale={locale}
                showSeason={false}
                className="mt-12 max-w-[22rem]"
                compact
              />
            ) : null}
          </div>

          <div className="animate-rise relative mx-auto aspect-square w-full max-w-[40rem] [animation-delay:120ms] lg:-mt-8 lg:self-start lg:pt-0">
            <LazyHeroStage label={t("crestAlt")} />
          </div>
        </div>
      </section>

      {last ? (
        <section className="container-site pb-4" aria-labelledby="home-numbers">
          <div className="rounded-panel border-hairline bg-surface border p-6 md:p-10">
            <h2 id="home-numbers" className="text-xl md:text-2xl">
              {ts("numbers", { season })}
            </h2>
            <dl className="mt-8 grid grid-cols-2 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
              {[
                { label: tm("played"), value: totals.played },
                { label: tm("wins"), value: totals.wins },
                { label: tm("draws"), value: totals.draws },
                { label: tm("losses"), value: totals.losses },
                { label: tm("goals"), value: `${totals.goalsFor}:${totals.goalsAgainst}` },
                {
                  label: tm("cleanSheets"),
                  value: matches.filter((m) => m.season === season && m.scoreAgainst === 0).length,
                },
              ].map((f) => (
                <div
                  key={f.label}
                  className="border-hairline lg:border-l lg:pl-6 lg:first:border-l-0 lg:first:pl-0"
                >
                  <dd className="figure text-[clamp(2.25rem,5vw,3.5rem)] leading-none">
                    {f.value}
                  </dd>
                  <dt className="text-text-3 mt-2 text-sm">{f.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </section>
      ) : null}

      {news.docs.length ? (
        <section className="container-site py-16 md:py-24" aria-labelledby="home-news">
          <SectionHeading
            title={<span id="home-news">{ts("latestNews")}</span>}
            action={
              <Button asChild variant="secondary">
                <Link href="/news">{t("ctaNews")}</Link>
              </Button>
            }
          />
          <div className="grid gap-4 md:grid-cols-3">
            {news.docs.map((n) => (
              <NewsCard key={n.id} item={n} locale={locale} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="container-site py-16 md:py-24" aria-labelledby="home-squad">
        <div className="rounded-panel border-hairline bg-surface bg-ornament grid gap-10 overflow-hidden border p-6 md:p-10 lg:grid-cols-[1fr_1.4fr] lg:items-center">
          <div>
            <h2 id="home-squad" className="text-[clamp(1.75rem,4vw,2.75rem)]">
              {ts("squad")}
            </h2>
            <p className="text-text-2 mt-4 max-w-md text-lg">{ts("squadText")}</p>
            <Button asChild size="lg" className="mt-8">
              <Link href="/players">{ts("toSquad")}</Link>
            </Button>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {featured.map((p) => (
              <li key={p.id}>
                <Link href={`/players/${p.slug}`} className="group block">
                  <PlayerPhoto
                    player={p}
                    sizes="(min-width: 1024px) 14vw, 45vw"
                    className="rounded-card ease-brand transition-transform duration-200 group-hover:-translate-y-1"
                  />
                  <p className="mt-2 truncate text-sm font-medium">{p.name}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {matches.length ? (
        <section className="container-site pt-8 pb-24" aria-labelledby="home-results">
          <SectionHeading
            title={<span id="home-results">{ts("recentResults")}</span>}
            action={
              <Button asChild variant="secondary">
                <Link href="/matches">{ts("allMatches")}</Link>
              </Button>
            }
          />
          <ul className="rounded-card border-hairline bg-surface border px-4 md:px-6 [&>li:last-child]:border-b-0">
            {matches.slice(0, 5).map((m) => (
              <MatchRow key={m.id} match={m} locale={locale} clubName={club} />
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}

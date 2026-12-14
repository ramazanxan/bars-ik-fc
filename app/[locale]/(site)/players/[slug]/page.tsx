import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { NewsCard } from "@/components/news/news-card";
import { PlayerMedia } from "@/components/players/player-media";
import { PlayerPhoto } from "@/components/players/player-photo";
import { RichText } from "@/components/ui/rich-text";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { getNewsAboutPlayer, getPlayerBySlug, getPlayers } from "@/lib/cms";
import { countryName, mediaSrc, playerAge } from "@/lib/format";
import { siteConfig } from "@/lib/site";

export const revalidate = 3600;

type Props = { params: Promise<{ locale: Locale; slug: string }> };

export async function generateStaticParams() {
  const players = await getPlayers(routing.defaultLocale);
  return players.filter((p) => p.slug).map((p) => ({ slug: p.slug as string }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const player = await getPlayerBySlug(locale, slug);
  if (!player) return {};
  const t = await getTranslations({ locale, namespace: "positions" });
  const img = mediaSrc(player.photo, "portrait");
  return {
    title: player.name,
    description: `${player.name}${player.number ? `, №${player.number}` : ""}. ${t(player.position)}, ${siteConfig.name}.`,
    openGraph: img
      ? { images: [{ url: img.src, width: img.width, height: img.height }] }
      : undefined,
  };
}

export default async function PlayerPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const player = await getPlayerBySlug(locale, slug);
  if (!player) notFound();

  const [t, tp, related] = await Promise.all([
    getTranslations("player"),
    getTranslations("positions"),
    getNewsAboutPlayer(locale, player.id),
  ]);
  const age = playerAge(player);
  const country = countryName(locale, player.nationality);
  const stats = [...(player.seasonStats ?? [])].sort((a, b) => b.season.localeCompare(a.season));
  const maxGoals = Math.max(1, ...stats.map((s) => s.goals ?? 0));

  const facts: { label: string; value: string | number }[] = [
    { label: t("number"), value: player.number ?? "–" },
    { label: t("position"), value: tp(player.position) },
    ...(country ? [{ label: t("nationality"), value: country }] : []),
    ...(age ? [{ label: t("age"), value: age }] : []),
    ...(player.height
      ? [{ label: t("height"), value: t("heightValue", { cm: player.height }) }]
      : []),
    ...(player.foot ? [{ label: t("foot"), value: t(player.foot) }] : []),
    ...(player.previousClub ? [{ label: t("previousClub"), value: player.previousClub }] : []),
    { label: t("club"), value: t("clubName") },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: player.name,
    jobTitle: tp(player.position),
    nationality: player.nationality ?? undefined,
    memberOf: { "@type": "SportsTeam", name: siteConfig.name, url: siteConfig.url },
    image: mediaSrc(player.photo, "portrait")?.src,
  };

  return (
    <article className="container-site pt-24 pb-24 md:pt-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Link
        href="/players"
        className="text-text-2 hover:text-text inline-flex h-11 items-center gap-2 text-sm transition-colors"
      >
        <ArrowLeft className="size-4" strokeWidth={1.75} />
        {t("back")}
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-16">
        <PlayerMedia
          photo={<PlayerPhoto player={player} sizes="(min-width: 1024px) 416px, 100vw" priority />}
          player={{ slug, name: player.name, number: player.number ?? null }}
        />

        <div>
          <p className="figure text-brand text-[clamp(3rem,8vw,5.5rem)] leading-none">
            {player.number ?? "–"}
          </p>
          <h1 className="mt-4 text-[clamp(2rem,5vw,3.25rem)] leading-[1.05] font-semibold">
            {player.name}
          </h1>
          <p className="text-text-2 mt-3 text-lg">{tp(player.position)}</p>

          <dl className="border-hairline mt-10 grid grid-cols-2 border-t sm:grid-cols-3">
            {facts.map((f) => (
              <div key={f.label} className="border-hairline border-b py-4 pr-4">
                <dt className="text-text-3 text-sm">{f.label}</dt>
                <dd className="mt-1 font-medium">{f.value}</dd>
              </div>
            ))}
          </dl>

          <section className="mt-14" aria-labelledby="stats">
            <h2 id="stats" className="text-xl md:text-2xl">
              {t("stats")}
            </h2>
            {stats.length ? (
              <div className="mt-6 overflow-x-auto">
                <table className="w-full min-w-[32rem] text-left text-sm">
                  <thead className="text-text-3">
                    <tr className="border-hairline border-b">
                      <th className="py-3 font-normal">{t("season")}</th>
                      <th className="py-3 text-right font-normal">{t("matches")}</th>
                      <th className="py-3 text-right font-normal">{t("goals")}</th>
                      <th className="py-3 text-right font-normal">{t("assists")}</th>
                      <th className="py-3 text-right font-normal">{t("minutes")}</th>
                      <th className="w-1/3 py-3 pl-6 font-normal">{t("goalsBySeason")}</th>
                    </tr>
                  </thead>
                  <tbody className="figure">
                    {stats.map((s) => (
                      <tr key={s.id ?? s.season} className="border-hairline border-b">
                        <td className="py-3">{s.season}</td>
                        <td className="py-3 text-right">{s.matches ?? "–"}</td>
                        <td className="py-3 text-right">{s.goals ?? "–"}</td>
                        <td className="py-3 text-right">{s.assists ?? "–"}</td>
                        <td className="py-3 text-right">{s.minutes ?? "–"}</td>
                        <td className="py-3 pl-6">
                          <span
                            className="bg-brand block h-2 rounded-full"
                            style={{ width: `${((s.goals ?? 0) / maxGoals) * 100}%`, minWidth: 2 }}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-text-3 mt-4">{t("statsEmpty")}</p>
            )}
          </section>

          <section className="mt-14" aria-labelledby="bio">
            <h2 id="bio" className="text-xl md:text-2xl">
              {t("bio")}
            </h2>
            {player.bio ? (
              <RichText data={player.bio} className="mt-6" />
            ) : (
              <p className="text-text-3 mt-4">{t("bioEmpty")}</p>
            )}
          </section>
        </div>
      </div>

      {related.length ? (
        <section className="mt-20" aria-labelledby="related">
          <h2 id="related" className="text-xl md:text-2xl">
            {t("relatedNews")}
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {related.map((n) => (
              <NewsCard key={n.id} item={n} locale={locale} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}

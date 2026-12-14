import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PlayerCarousel } from "@/components/players/player-carousel";
import { PlayerCatalog } from "@/components/players/player-catalog";
import { PlayerPhoto } from "@/components/players/player-photo";
import { PageHeader } from "@/components/ui/page-header";
import type { Locale } from "@/i18n/routing";
import { getPlayers } from "@/lib/cms";
import { countryName, playerAge, positionOrder } from "@/lib/format";

export const revalidate = 3600;

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "players" });
  return { title: t("title"), description: t("description") };
}

export default async function PlayersPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("players");
  const players = await getPlayers(locale);

  // Carousel runs goalkeepers → forwards, by number inside each line.
  const byLine = [...players].sort(
    (a, b) =>
      positionOrder[a.position] - positionOrder[b.position] ||
      (a.number ?? 999) - (b.number ?? 999),
  );

  return (
    <>
      <PageHeader title={t("title")} lead={t("description")} />
      <PlayerCarousel
        players={byLine.map((p) => ({
          slug: p.slug ?? String(p.id),
          name: p.name,
          number: p.number ?? null,
          position: p.position,
          isCaptain: Boolean(p.isCaptain),
          country: countryName(locale, p.nationality),
        }))}
      />
      <PlayerCatalog
        players={players.map((p) => ({
          slug: p.slug ?? String(p.id),
          name: p.name,
          number: p.number ?? null,
          position: p.position,
          isLegionnaire: Boolean(p.isLegionnaire),
          isCaptain: Boolean(p.isCaptain),
          age: playerAge(p),
          country: countryName(locale, p.nationality),
          photo: (
            <PlayerPhoto
              player={p}
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            />
          ),
        }))}
      />
      <div className="h-24" />
    </>
  );
}

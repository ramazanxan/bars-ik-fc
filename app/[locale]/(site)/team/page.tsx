import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PlayerSilhouette } from "@/components/players/player-silhouette";
import { LazyLeopardStage } from "@/components/3d/lazy";
import { PageHeader } from "@/components/ui/page-header";
import type { Locale } from "@/i18n/routing";
import { getCoaches, getTimeline } from "@/lib/cms";
import { countryName, formatDate, mediaSrc } from "@/lib/format";
import { cn } from "@/lib/utils";

export const revalidate = 3600;

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "team" });
  return { title: t("title"), description: t("intro") };
}

export default async function TeamPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, timeline, coaches] = await Promise.all([
    getTranslations("team"),
    getTimeline(locale),
    getCoaches(locale),
  ]);
  const facts = [
    { label: t("founded"), value: t("foundedValue") },
    { label: t("titles"), value: t("titlesValue") },
    { label: t("stadium"), value: t("stadiumValue") },
  ];

  return (
    <>
      <PageHeader
        title={t("title")}
        lead={t("intro")}
        aside={
          <div className="aspect-[5/4] w-[26rem] lg:-my-24 lg:w-[38rem]">
            <LazyLeopardStage label="" />
          </div>
        }
      />
      <div className="container-site pb-24">
        <dl className="border-hairline grid border-t md:grid-cols-3">
          {facts.map((f) => (
            <div key={f.label} className="border-hairline border-b py-5 md:pr-6">
              <dt className="text-text-3 text-sm">{f.label}</dt>
              <dd className="mt-1.5 text-lg font-medium">{f.value}</dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby="history" className="mt-20">
          <h2 id="history" className="text-2xl md:text-[32px]">
            {t("history")}
          </h2>
          <ol className="relative mt-10 grid gap-4 before:absolute before:top-2 before:bottom-2 before:left-[5px] before:w-px before:bg-[var(--hairline-strong)]">
            {timeline.map((e) => {
              const img = mediaSrc(e.image, "md");
              return (
                <li key={e.id} className="relative pl-8 md:pl-10">
                  <span
                    className={cn(
                      "border-bg absolute top-6 left-0 size-[11px] rounded-full border-2",
                      e.highlight ? "bg-brand" : "bg-text-3",
                    )}
                    aria-hidden="true"
                  />
                  <div
                    className={cn(
                      "rounded-card border-hairline bg-surface max-w-3xl border p-5 md:p-6",
                      e.highlight && "border-brand/40",
                    )}
                  >
                    <time dateTime={e.date} className="figure text-text-2 text-sm">
                      {formatDate(locale, e.date, { month: "long", year: "numeric" })}
                    </time>
                    <h3
                      className={cn(
                        "mt-2 max-w-2xl text-lg md:text-xl",
                        e.highlight && "text-brand",
                      )}
                    >
                      {e.title}
                    </h3>
                    {e.description ? (
                      <p className="text-text-2 mt-2 max-w-2xl">{e.description}</p>
                    ) : null}
                    {img ? (
                      <Image
                        src={img.src}
                        alt={img.alt}
                        width={img.width}
                        height={img.height}
                        className="rounded-card mt-4 max-w-md"
                      />
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <section aria-labelledby="staff" className="mt-24">
          <h2 id="staff" className="text-2xl md:text-[32px]">
            {t("staff")}
          </h2>
          <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {coaches.map((c) => {
              const img = mediaSrc(c.photo, "portrait");
              const country = countryName(locale, c.nationality);
              return (
                <li key={c.id}>
                  <div className="rounded-card bg-surface relative aspect-[3/4] overflow-hidden">
                    {img ? (
                      <Image
                        src={img.src}
                        alt={img.alt}
                        fill
                        sizes="(min-width: 1024px) 25vw, 50vw"
                        className="object-cover object-top"
                      />
                    ) : (
                      <PlayerSilhouette />
                    )}
                  </div>
                  <h3 className="mt-4 text-lg">{c.name}</h3>
                  <p className="text-text-2 mt-1 text-sm">
                    {c.role}
                    {country ? `, ${country}` : ""}
                  </p>
                  {c.since ? (
                    <p className="text-text-3 mt-1 text-sm">
                      {t("since", { date: formatDate(locale, c.since) })}
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </>
  );
}

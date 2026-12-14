import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { NewsCard } from "@/components/news/news-card";
import { ShareButtons } from "@/components/news/share-buttons";
import { CategoryDot } from "@/components/ui/badge";
import { RichText } from "@/components/ui/rich-text";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { getNews, getNewsBySlug } from "@/lib/cms";
import { formatDate, lexicalText, mediaSrc, readingMinutes } from "@/lib/format";
import { siteConfig } from "@/lib/site";

export const revalidate = 60;

type Props = { params: Promise<{ locale: Locale; slug: string }> };

export async function generateStaticParams() {
  const res = await getNews(routing.defaultLocale, { limit: 50 });
  return res.docs.filter((n) => n.slug).map((n) => ({ slug: n.slug as string }));
}

const pathFor = (locale: Locale, slug: string) =>
  `${locale === routing.defaultLocale ? "" : `/${locale}`}/news/${slug}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const item = await getNewsBySlug(locale, slug);
  if (!item) return {};
  const cover = mediaSrc(item.cover, "lg");
  return {
    title: item.title,
    description: item.excerpt ?? undefined,
    alternates: { canonical: pathFor(locale, slug) },
    openGraph: {
      type: "article",
      title: item.title,
      description: item.excerpt ?? undefined,
      publishedTime: item.publishedAt,
      images: cover ? [{ url: cover.src, width: cover.width, height: cover.height }] : undefined,
    },
  };
}

export default async function NewsArticlePage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const item = await getNewsBySlug(locale, slug);
  if (!item) notFound();

  const [t, tc, related] = await Promise.all([
    getTranslations("news"),
    getTranslations("categories"),
    getNews(locale, { category: item.category, exclude: item.id, limit: 3 }),
  ]);
  const cover = mediaSrc(item.cover, "lg");
  const minutes = readingMinutes(lexicalText(item.content));
  const url = `${siteConfig.url}${pathFor(locale, slug)}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: item.title,
    description: item.excerpt ?? undefined,
    datePublished: item.publishedAt,
    dateModified: item.updatedAt,
    inLanguage: locale,
    image: cover ? [`${siteConfig.url}${cover.src}`] : undefined,
    author: { "@type": "Organization", name: item.author ?? siteConfig.name },
    publisher: {
      "@type": "SportsOrganization",
      name: siteConfig.name,
      logo: { "@type": "ImageObject", url: `${siteConfig.url}/brand/bars-crest-256.webp` },
    },
    mainEntityOfPage: url,
  };

  return (
    <article className="container-site pt-24 pb-24 md:pt-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Link
        href="/news"
        className="text-text-2 hover:text-text inline-flex h-11 items-center gap-2 text-sm transition-colors"
      >
        <ArrowLeft className="size-4" strokeWidth={1.75} />
        {t("back")}
      </Link>

      <header className="mt-6 max-w-3xl">
        <div className="text-text-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <CategoryDot className="text-sm">{tc(item.category)}</CategoryDot>
          <time dateTime={item.publishedAt}>{formatDate(locale, item.publishedAt)}</time>
          <span>{t("readingTime", { min: minutes })}</span>
        </div>
        <h1 className="mt-5 text-[clamp(1.75rem,4.5vw,3rem)] leading-[1.1] font-semibold text-balance">
          {item.title}
        </h1>
        {item.excerpt ? (
          <p className="text-text-2 mt-5 text-xl leading-[1.55]">{item.excerpt}</p>
        ) : null}
      </header>

      {cover ? (
        <div className="rounded-panel bg-surface relative mt-10 aspect-[16/9] max-w-5xl overflow-hidden">
          <Image
            src={cover.src}
            alt={cover.alt}
            fill
            priority
            sizes="(min-width: 1024px) 1024px, 100vw"
            className="object-cover"
          />
        </div>
      ) : null}

      <div className="mt-10 max-w-3xl">
        <RichText data={item.content} />
        <div className="border-hairline mt-12 flex flex-col gap-6 border-t pt-6">
          <p className="text-text-3 text-sm">
            {t("author")}: <span className="text-text-2">{item.author ?? siteConfig.name}</span>
          </p>
          <ShareButtons url={url} title={item.title} />
        </div>
      </div>

      {related.docs.length ? (
        <section className="mt-20" aria-labelledby="related">
          <h2 id="related" className="text-xl md:text-2xl">
            {t("related")}
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {related.docs.map((n) => (
              <NewsCard key={n.id} item={n} locale={locale} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}

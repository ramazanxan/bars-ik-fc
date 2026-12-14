import { Search } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { NewsCard } from "@/components/news/news-card";
import { Button } from "@/components/ui/button";
import { LazyNewspaperStage } from "@/components/3d/lazy";
import { PageHeader } from "@/components/ui/page-header";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getNews } from "@/lib/cms";
import { cn } from "@/lib/utils";
import type { News } from "@/payload-types";

const CATEGORIES: News["category"][] = ["team", "matches", "league", "interview", "academy"];
const PER_PAGE = 9;

type Props = {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{ category?: string; q?: string; page?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "news" });
  return { title: t("title"), description: t("description") };
}

function href(query: { category?: string; q?: string; page?: number }) {
  const sp = new URLSearchParams();
  if (query.category) sp.set("category", query.category);
  if (query.q) sp.set("q", query.q);
  if (query.page && query.page > 1) sp.set("page", String(query.page));
  const s = sp.toString();
  return s ? `/news?${s}` : "/news";
}

export default async function NewsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const category = CATEGORIES.find((c) => c === sp.category);
  const q = sp.q?.trim().slice(0, 80) || undefined;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);

  const [t, tc, res] = await Promise.all([
    getTranslations("news"),
    getTranslations("categories"),
    getNews(locale, { category, search: q, page, limit: PER_PAGE }),
  ]);
  const [lead, ...rest] = res.docs;
  const showLead = page === 1 && !category && !q && lead;
  const grid = showLead ? rest : res.docs;

  return (
    <>
      <PageHeader
        title={t("title")}
        lead={t("description")}
        aside={
          <div className="aspect-[4/3] w-[26rem] lg:-my-16 lg:w-[40rem]">
            <LazyNewspaperStage label="" headlines={res.docs.slice(0, 4).map((d) => d.title)} />
          </div>
        }
      />
      <div className="container-site pb-24">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <nav aria-label={t("title")} className="flex flex-wrap gap-2">
            {[undefined, ...CATEGORIES].map((c) => (
              <Link
                key={c ?? "all"}
                href={href({ category: c, q })}
                aria-current={c === category ? "page" : undefined}
                className={cn(
                  "rounded-control border-hairline text-text-2 hover:text-text inline-flex h-10 items-center border px-3.5 text-sm transition-colors",
                  c === category && "bg-text text-bg hover:text-bg border-transparent",
                )}
              >
                {c ? tc(c) : t("all")}
              </Link>
            ))}
          </nav>
          <form role="search" action="" className="flex gap-2">
            {category ? <input type="hidden" name="category" value={category} /> : null}
            <label className="relative lg:w-72">
              <span className="sr-only">{t("search")}</span>
              <Search
                className="text-text-3 pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
                strokeWidth={1.75}
              />
              <input
                type="search"
                name="q"
                defaultValue={q}
                maxLength={80}
                placeholder={t("search")}
                className="rounded-control border-hairline bg-surface placeholder:text-text-3 h-10 w-full border pr-3 pl-9 text-sm"
              />
            </label>
            <Button type="submit" variant="secondary">
              {t("find")}
            </Button>
          </form>
        </div>

        {res.docs.length === 0 ? (
          <div className="rounded-card border-hairline mt-10 border p-10 text-center">
            <p className="text-text-2">{t("empty")}</p>
            <Button asChild variant="secondary" className="mt-4">
              <Link href="/news">{t("all")}</Link>
            </Button>
          </div>
        ) : (
          <>
            {showLead ? (
              <div className="rounded-panel border-hairline bg-surface bg-ornament mt-10 border p-6 md:p-10">
                <NewsCard item={lead} locale={locale} size="lg" className="max-w-3xl" />
              </div>
            ) : null}
            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {grid.map((n) => (
                <NewsCard key={n.id} item={n} locale={locale} />
              ))}
            </div>
          </>
        )}

        {res.totalPages > 1 ? (
          <nav
            aria-label={t("page", { page, total: res.totalPages })}
            className="mt-14 flex items-center gap-3"
          >
            {res.hasPrevPage ? (
              <Button asChild variant="secondary">
                <Link href={href({ category, q, page: page - 1 })}>{t("prev")}</Link>
              </Button>
            ) : null}
            <span className="text-text-3 text-sm">
              {t("page", { page, total: res.totalPages })}
            </span>
            {res.hasNextPage ? (
              <Button asChild variant="secondary">
                <Link href={href({ category, q, page: page + 1 })}>{t("next")}</Link>
              </Button>
            ) : null}
          </nav>
        ) : null}
      </div>
    </>
  );
}

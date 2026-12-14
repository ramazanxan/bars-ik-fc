import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { CategoryDot } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { formatDate, mediaSrc } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { News } from "@/payload-types";

/** News teaser. With no cover it stays text-only rather than inventing an image. */
export async function NewsCard({
  item,
  locale,
  size = "md",
  className,
}: {
  item: News;
  locale: Locale;
  size?: "md" | "lg";
  className?: string;
}) {
  const t = await getTranslations("categories");
  const cover = mediaSrc(item.cover, size === "lg" ? "lg" : "md");
  return (
    <article
      className={cn(
        "group relative flex flex-col",
        size === "md" &&
          "rounded-card border-hairline bg-surface hover:border-hairline-strong hover:bg-raised ease-brand h-full overflow-hidden border p-5 transition-[background-color,border-color] duration-150 md:p-6",
        className,
      )}
    >
      {cover ? (
        <div
          className={cn(
            "bg-raised relative mb-5 aspect-[16/10] overflow-hidden",
            size === "md" ? "-mx-5 -mt-5 md:-mx-6 md:-mt-6" : "rounded-card",
          )}
        >
          <Image
            src={cover.src}
            alt={cover.alt}
            fill
            sizes={
              size === "lg" ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 33vw, 100vw"
            }
            className="ease-brand object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </div>
      ) : null}
      <div className="text-text-3 flex items-center gap-3 text-xs">
        <CategoryDot>{t(item.category)}</CategoryDot>
        <time dateTime={item.publishedAt}>{formatDate(locale, item.publishedAt)}</time>
      </div>
      <h3
        className={cn(
          "mt-3 leading-[1.15]",
          size === "lg" ? "text-[clamp(1.75rem,3.5vw,2.75rem)] font-bold" : "text-xl",
        )}
      >
        <Link
          href={`/news/${item.slug}`}
          className="group-hover:text-brand-hover transition-colors after:absolute after:inset-0"
        >
          {item.title}
        </Link>
      </h3>
      {item.excerpt ? (
        <p className={cn("text-text-2 mt-3 line-clamp-3", size === "lg" && "text-lg")}>
          {item.excerpt}
        </p>
      ) : null}
    </article>
  );
}

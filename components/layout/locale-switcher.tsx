"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";

const labels: Record<(typeof routing.locales)[number], { short: string; full: string }> = {
  ru: { short: "Рус", full: "Русский" },
  ky: { short: "Кыр", full: "Кыргызча" },
  en: { short: "Eng", full: "English" },
};

export function LocaleSwitcher({ className }: { className?: string }) {
  const t = useTranslations("common");
  const locale = useLocale();
  const pathname = usePathname();

  return (
    <nav
      aria-label={t("language")}
      className={cn(
        "rounded-control border-hairline bg-surface flex items-center border p-1",
        className,
      )}
    >
      {routing.locales.map((l) => {
        const active = l === locale;
        return (
          <Link
            key={l}
            href={pathname}
            locale={l}
            hrefLang={l}
            lang={l}
            aria-current={active ? "true" : undefined}
            aria-label={labels[l].full}
            className={cn(
              "rounded-tag grid h-8 min-w-11 place-items-center px-2 text-[13px] transition-colors duration-150",
              active
                ? "bg-raised text-text shadow-[inset_0_1px_0_rgb(255_255_255/0.08)]"
                : "text-text-3 hover:text-text",
            )}
          >
            {labels[l].short}
          </Link>
        );
      })}
    </nav>
  );
}

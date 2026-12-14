import { defineRouting } from "next-intl/routing";

export const locales = ["ru", "ky", "en"] as const;
export type Locale = (typeof locales)[number];

export const routing = defineRouting({
  locales,
  defaultLocale: "ru",
  localePrefix: "as-needed",
});

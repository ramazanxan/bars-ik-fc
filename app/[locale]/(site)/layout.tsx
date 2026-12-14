import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SmoothScroll } from "@/components/providers/smooth-scroll";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const t = await getTranslations("common");
  return (
    <>
      <a
        href="#main"
        className="rounded-control bg-brand text-on-brand fixed top-3 left-3 z-[60] -translate-y-20 px-4 py-2 text-sm font-medium transition-transform focus:translate-y-0"
      >
        {t("skipToContent")}
      </a>
      <SmoothScroll />
      <SiteHeader />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}

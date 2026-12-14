"use client";

import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/ui/logo";
import { Link, usePathname } from "@/i18n/navigation";
import { navItems } from "@/lib/site";
import { cn } from "@/lib/utils";
import { LocaleSwitcher } from "./locale-switcher";

export function SiteHeader() {
  const t = useTranslations();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu on navigation
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-200",
        scrolled || open ? "border-hairline bg-bg/90 backdrop-blur-md" : "border-transparent",
      )}
    >
      <div className="container-site flex h-16 items-center justify-between gap-6">
        <Link href="/" aria-label={t("nav.home")}>
          <Logo />
        </Link>

        <nav aria-label={t("common.menu")} className="hidden h-full lg:block">
          <ul className="flex h-full items-center gap-1">
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.key} className="h-full">
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative flex h-full items-center px-3 text-[15px] transition-colors duration-150",
                      active ? "text-text" : "text-text-2 hover:text-text",
                    )}
                  >
                    {t(`nav.${item.key}`)}
                    {active ? (
                      <span
                        className="bg-brand absolute inset-x-3 bottom-0 h-0.5"
                        aria-hidden="true"
                      />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <LocaleSwitcher className="hidden sm:flex" />
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t("common.closeMenu") : t("common.menu")}
            className="rounded-control border-hairline bg-surface text-text-2 hover:text-text grid size-11 place-items-center border transition-colors duration-150 lg:hidden"
          >
            {open ? (
              <X className="size-5" strokeWidth={1.5} />
            ) : (
              <Menu className="size-5" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        hidden={!open}
        className="border-hairline bg-bg h-[calc(100dvh-4rem)] overflow-y-auto border-t lg:hidden"
      >
        <nav aria-label={t("common.menu")} className="container-site flex flex-col gap-1 py-6">
          {navItems.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "rounded-control font-display flex h-14 items-center px-4 text-xl transition-colors duration-150",
                isActive(item.href)
                  ? "bg-raised text-text"
                  : "text-text-2 hover:bg-surface hover:text-text",
              )}
            >
              {t(`nav.${item.key}`)}
            </Link>
          ))}
          <LocaleSwitcher className="mt-6 self-start sm:hidden" />
        </nav>
      </div>
    </header>
  );
}

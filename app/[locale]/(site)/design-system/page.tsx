import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { Badge, CategoryDot } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardText, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import { KgFlag, OrnamentDivider, Tunduk } from "@/components/ui/ornament";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Locale } from "@/i18n/routing";

export const metadata: Metadata = { robots: { index: false, follow: false } };

const colors = [
  { name: "Background", hex: "#0B1016", role: "Page" },
  { name: "Surface", hex: "#121A23", role: "Cards, footer" },
  { name: "Raised", hex: "#1A2431", role: "Inputs, active rows" },
  { name: "Text", hex: "#EEF2F6", role: "Primary text" },
  { name: "Text 2", hex: "#A9B4C2", role: "Secondary text" },
  { name: "Text 3", hex: "#808C9D", role: "Meta, icons" },
  { name: "Sky", hex: "#47A4E3", role: "Primary action, selection, focus" },
  { name: "Win", hex: "#4CC38A", role: "Win" },
  { name: "Live / loss", hex: "#E5484D", role: "Live, loss" },
] as const;

const scale = [
  { label: "Hero", className: "text-[56px] leading-[1.04] font-semibold" },
  { label: "Page title", className: "text-[32px] leading-[1.15]" },
  { label: "Card figure", className: "figure text-[28px] leading-none" },
  { label: "Body", className: "font-sans text-base" },
  { label: "Meta", className: "font-sans text-[13px] text-text-3" },
] as const;

export default function DesignSystemPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations("designSystem");

  return (
    <div className="container-site pt-28 pb-16">
      <SectionHeading as="h1" title={t("title")} description={t("description")} />

      <section className="mt-12">
        <h2 className="mb-6 text-xl">{t("colors")}</h2>
        <ul className="divide-hairline rounded-card border-hairline bg-surface divide-y overflow-hidden border">
          {colors.map((c) => (
            <li key={c.hex} className="flex items-center gap-4 px-5 py-3">
              <span
                className="rounded-tag border-hairline-strong size-8 shrink-0 border"
                style={{ background: c.hex }}
              />
              <span className="w-28 text-[15px]">{c.name}</span>
              <span className="figure text-text-2 w-24 text-[13px]">{c.hex}</span>
              <span className="text-text-3 text-[13px]">{c.role}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-16">
        <h2 className="mb-6 text-xl">{t("typography")}</h2>
        <div className="rounded-card border-hairline bg-surface grid gap-6 border p-6">
          {scale.map((s) => (
            <div key={s.label} className="grid gap-1 md:grid-cols-[8rem_1fr] md:items-baseline">
              <span className="text-text-3 text-[13px]">{s.label}</span>
              <span className={`font-display ${s.className}`}>
                {s.label === "Card figure"
                  ? "2 : 1   19:00   №10"
                  : s.label === "Body" || s.label === "Meta"
                    ? t("bodySample")
                    : "Барс Иссык-Куль ңөү"}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <h2 className="mb-6 text-xl">{t("components")}</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button size="icon" variant="secondary" aria-label="Tunduk">
            <Tunduk className="text-brand size-[18px]" />
          </Button>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Badge>Badge</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="live">Live 67′</Badge>
          <CategoryDot>Сборная</CategoryDot>
          <CategoryDot color="var(--brand-win)">Легионеры</CategoryDot>
          <KgFlag className="h-6 rounded-[3px]" />
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-[2fr_1fr]">
          <Card interactive>
            <CardBody>
              <CardTitle>{t("cardTitle")}</CardTitle>
              <CardText className="mt-2">{t("cardText")}</CardText>
            </CardBody>
          </Card>
          <Card className="grid place-items-center p-6">
            <Image
              src="/brand/bars-crest-256.webp"
              alt=""
              width={128}
              height={128}
              className="size-32"
            />
          </Card>
        </div>
        <OrnamentDivider className="mt-12" />
      </section>
    </div>
  );
}

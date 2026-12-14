import type { Locale } from "@/i18n/routing";
import type { Media, Player } from "@/payload-types";

const intlLocale: Record<Locale, string> = { ru: "ru-RU", ky: "ky-KG", en: "en-GB" };

export function formatDate(
  locale: Locale,
  iso: string,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" },
): string {
  return new Intl.DateTimeFormat(intlLocale[locale], {
    timeZone: "Asia/Bishkek",
    ...options,
  }).format(new Date(iso));
}

export function isMedia(value: unknown): value is Media {
  return typeof value === "object" && value !== null && "url" in value;
}

type MediaSize = keyof NonNullable<Media["sizes"]>;

/** URL of a media size, falling back to the original. */
export function mediaSrc(
  value: unknown,
  size?: MediaSize,
): { src: string; width: number; height: number; alt: string } | null {
  if (!isMedia(value)) return null;
  const variant = size ? value.sizes?.[size] : undefined;
  const raw = variant?.url ?? value.url;
  if (!raw) return null;
  // Payload prefixes its serverURL; files it serves itself are used as same-origin paths.
  const src = raw.replace(/^https?:\/\/[^/]+(?=\/api\/media\/)/, "");
  return {
    src,
    width: variant?.width ?? value.width ?? 1200,
    height: variant?.height ?? value.height ?? 1600,
    alt: value.alt,
  };
}

export function playerAge(
  player: Pick<Player, "birthDate" | "age">,
  now = new Date(),
): number | null {
  if (player.birthDate) {
    const b = new Date(player.birthDate);
    let age = now.getFullYear() - b.getFullYear();
    const m = now.getMonth() - b.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < b.getDate())) age -= 1;
    return age;
  }
  return player.age ?? null;
}

// Intl still says "Киргизия"; the country's own name is used instead.
const countryOverrides: Record<string, Partial<Record<Locale, string>>> = {
  KG: { ru: "Кыргызстан", ky: "Кыргызстан", en: "Kyrgyzstan" },
};

export function countryName(locale: Locale, code?: string | null): string | null {
  if (!code) return null;
  const override = countryOverrides[code.toUpperCase()]?.[locale];
  if (override) return override;
  try {
    return (
      new Intl.DisplayNames([intlLocale[locale]], { type: "region" }).of(code.toUpperCase()) ?? code
    );
  } catch {
    return code;
  }
}

type LexicalNode = { text?: unknown; children?: unknown };

/** Plain text of a Lexical document, for excerpts and reading time. */
export function lexicalText(doc: { root: { children: unknown[] } } | null | undefined): string {
  if (!doc) return "";
  const walk = (nodes: unknown[]): string =>
    nodes
      .map((n) => {
        const node = n as LexicalNode;
        if (typeof node.text === "string") return node.text;
        return Array.isArray(node.children) ? walk(node.children) + "\n" : "";
      })
      .join("");
  return walk(doc.root.children).trim();
}

export function readingMinutes(text: string): number {
  return Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 180));
}

export const positionOrder: Record<Player["position"], number> = { GK: 0, DF: 1, MF: 2, FW: 3 };

export type MatchOutcome = "win" | "draw" | "loss";

export function outcome(
  scoreFor?: number | null,
  scoreAgainst?: number | null,
): MatchOutcome | null {
  if (scoreFor == null || scoreAgainst == null) return null;
  return scoreFor > scoreAgainst ? "win" : scoreFor === scoreAgainst ? "draw" : "loss";
}

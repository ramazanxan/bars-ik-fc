export const siteConfig = {
  name: "ФК «Барс» Иссык-Куль",
  shortName: "Барс",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
  social: {
    instagram: "https://www.instagram.com/barsissykkul",
  },
  source: "https://bars-issykkul-fc.kg",
} as const;

export const navItems = [
  { key: "players", href: "/players" },
  { key: "matches", href: "/matches" },
  { key: "news", href: "/news" },
  { key: "team", href: "/team" },
  { key: "contacts", href: "/contacts" },
] as const;

export const footerItems = [...navItems, { key: "about", href: "/about" }] as const;

export type NavKey = (typeof footerItems)[number]["key"];

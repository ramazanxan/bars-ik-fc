/**
 * Seed the CMS with FC Bars Issyk-Kul data.
 *   npm run seed              — only into an empty database
 *   SEED_RESET=1 npm run seed — wipe seeded collections first
 * Creates the first admin from SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD (.env.local).
 */
import { getPayload, type Payload } from "payload";
import config from "../payload.config";
import {
  coaches,
  homeVenue,
  matches,
  news,
  playerSource,
  players,
  timeline,
  type Loc,
} from "./seed-data";

type Locale = "ru" | "ky" | "en";
const LOCALES: Locale[] = ["ru", "ky", "en"];

const pick = (l: Loc, locale: Locale): string => (locale === "ky" ? (l.ky ?? l.ru) : l[locale]);

function richText(paragraphs: string[]) {
  return {
    root: {
      type: "root",
      format: "" as const,
      indent: 0,
      version: 1,
      direction: "ltr" as const,
      children: paragraphs.map((text) => ({
        type: "paragraph",
        format: "" as const,
        indent: 0,
        version: 1,
        direction: "ltr" as const,
        textFormat: 0,
        textStyle: "",
        children: [
          { type: "text", text, format: 0, detail: 0, mode: "normal", style: "", version: 1 },
        ],
      })),
    },
  };
}

/** Create a doc in RU, then write the other locales into the same doc. */
async function createLocalized<T extends "players" | "matches" | "news" | "coaches" | "timeline">(
  payload: Payload,
  collection: T,
  base: Record<string, unknown>,
  localized: (locale: Locale) => Record<string, unknown>,
) {
  const doc = await payload.create({
    collection,
    locale: "ru",
    data: { ...base, ...localized("ru") } as never,
  });
  for (const locale of LOCALES.filter((l) => l !== "ru")) {
    await payload.update({ collection, id: doc.id, locale, data: localized(locale) as never });
  }
  return doc;
}

async function main() {
  const payload = await getPayload({ config });
  const log = (msg: string) => payload.logger.info(`[seed] ${msg}`);

  const existing = await payload.count({ collection: "players" });
  if (existing.totalDocs > 0 && process.env.SEED_RESET !== "1") {
    log("Database already has players. Run with SEED_RESET=1 to wipe and reseed.");
    process.exit(0);
  }
  if (process.env.SEED_RESET === "1") {
    for (const c of ["news", "matches", "players", "coaches", "timeline"] as const) {
      await payload.delete({ collection: c, where: { id: { exists: true } } });
    }
    log("Wiped seeded collections");
  }

  // Admin
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (email && password) {
    const found = await payload.find({
      collection: "users",
      where: { email: { equals: email } },
      limit: 1,
    });
    if (found.totalDocs === 0) {
      await payload.create({
        collection: "users",
        data: { email, password, name: "Admin", role: "admin" },
      });
      log(`Admin created: ${email}`);
    }
  }

  // Players
  const playerIds = new Map<string, number | string>();
  for (const p of players) {
    const doc = await createLocalized(
      payload,
      "players",
      {
        slug: p.slug,
        number: p.number,
        position: p.position,
        age: p.age,
        isCaptain: Boolean(p.isCaptain),
        isLegionnaire: false,
        nationality: p.nationality,
        previousClub: p.previousClub,
        source: p.note ? `${playerSource}. ${p.note}` : playerSource,
      },
      (locale) => ({ name: pick(p.name, locale) }),
    );
    playerIds.set(p.slug, doc.id);
  }
  log(`Players: ${players.length}`);

  // Matches
  for (const m of matches) {
    await createLocalized(
      payload,
      "matches",
      {
        opponentShort: m.opponent.short,
        date: `${m.date}T12:00:00.000Z`,
        isHome: m.isHome,
        competition: "premier-league",
        status: "finished",
        scoreFor: m.scoreFor,
        scoreAgainst: m.scoreAgainst,
        season: "2026",
      },
      (locale) => ({
        opponent: locale === "en" ? m.opponent.en : m.opponent.ru,
        venue: m.isHome ? pick(homeVenue, locale) : undefined,
      }),
    );
  }
  log(`Matches: ${matches.length}`);

  // Coaches
  for (const c of coaches) {
    await createLocalized(
      payload,
      "coaches",
      { nationality: c.nationality, since: c.since, order: c.order },
      (locale) => ({ name: pick(c.name, locale), role: pick(c.role, locale) }),
    );
  }
  log(`Coaches: ${coaches.length}`);

  // Timeline
  for (const e of timeline) {
    await createLocalized(
      payload,
      "timeline",
      { date: e.date, highlight: Boolean(e.highlight) },
      (locale) => ({ title: pick(e.title, locale), description: pick(e.description, locale) }),
    );
  }
  log(`Timeline: ${timeline.length}`);

  // News (published)
  for (const n of news) {
    await createLocalized(
      payload,
      "news",
      {
        slug: n.slug,
        category: n.category,
        publishedAt: n.publishedAt,
        featured: Boolean(n.featured),
        author: "Редакция",
        _status: "published",
        relatedPlayers: (n.players ?? []).map((s) => playerIds.get(s)).filter(Boolean),
      },
      (locale) => ({
        title: pick(n.title, locale),
        excerpt: pick(n.excerpt, locale),
        ...(locale === "ru" ? { content: richText(n.body) } : {}),
      }),
    );
  }
  log(`News: ${news.length}`);

  log("Done");
  process.exit(0);
}

// `payload run` exits as soon as the import resolves, so await at top level.
try {
  await main();
} catch (err: unknown) {
  console.error(err);
  process.exit(1);
}

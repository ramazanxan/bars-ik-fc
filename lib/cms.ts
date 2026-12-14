import "server-only";
import config from "@payload-config";
import { getPayload, type Where } from "payload";
import { cache } from "react";
import type { Locale } from "@/i18n/routing";
import type { Coach, Match, News, Player, Timeline } from "@/payload-types";

export const getCms = cache(() => getPayload({ config }));

export type Position = Player["position"];

export async function getPlayers(
  locale: Locale,
  opts: { position?: Position; legionnaires?: boolean; search?: string } = {},
): Promise<Player[]> {
  const payload = await getCms();
  const and: Where[] = [];
  if (opts.position) and.push({ position: { equals: opts.position } });
  if (opts.legionnaires !== undefined) and.push({ isLegionnaire: { equals: opts.legionnaires } });
  if (opts.search) and.push({ name: { like: opts.search } });
  const res = await payload.find({
    collection: "players",
    locale,
    where: and.length ? { and } : undefined,
    sort: "number",
    limit: 100,
    depth: 1,
  });
  return res.docs;
}

export async function getPlayerBySlug(locale: Locale, slug: string): Promise<Player | null> {
  const payload = await getCms();
  const res = await payload.find({
    collection: "players",
    locale,
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
  });
  return res.docs[0] ?? null;
}

export async function getNews(
  locale: Locale,
  opts: {
    category?: News["category"];
    page?: number;
    limit?: number;
    featured?: boolean;
    search?: string;
    exclude?: number;
  } = {},
) {
  const payload = await getCms();
  const and: Where[] = [{ _status: { equals: "published" } }];
  if (opts.category) and.push({ category: { equals: opts.category } });
  if (opts.featured) and.push({ featured: { equals: true } });
  if (opts.search) and.push({ title: { like: opts.search } });
  if (opts.exclude) and.push({ id: { not_equals: opts.exclude } });
  return payload.find({
    collection: "news",
    locale,
    where: { and },
    sort: "-publishedAt",
    page: opts.page ?? 1,
    limit: opts.limit ?? 12,
    depth: 1,
  });
}

export async function getNewsBySlug(locale: Locale, slug: string): Promise<News | null> {
  const payload = await getCms();
  const res = await payload.find({
    collection: "news",
    locale,
    where: { and: [{ slug: { equals: slug } }, { _status: { equals: "published" } }] },
    limit: 1,
    depth: 2,
  });
  return res.docs[0] ?? null;
}

export async function getMatches(
  locale: Locale,
  opts: {
    status?: Match["status"];
    competition?: Match["competition"];
    season?: string;
    limit?: number;
  } = {},
): Promise<Match[]> {
  const payload = await getCms();
  const and: Where[] = [];
  if (opts.status) and.push({ status: { equals: opts.status } });
  if (opts.competition) and.push({ competition: { equals: opts.competition } });
  if (opts.season) and.push({ season: { equals: opts.season } });
  const res = await payload.find({
    collection: "matches",
    locale,
    where: and.length ? { and } : undefined,
    sort: opts.status === "upcoming" ? "date" : "-date",
    limit: opts.limit ?? 100,
    depth: 1,
  });
  return res.docs;
}

export async function getCoaches(locale: Locale): Promise<Coach[]> {
  const payload = await getCms();
  return (await payload.find({ collection: "coaches", locale, sort: "order", limit: 50 })).docs;
}

export async function getTimeline(locale: Locale): Promise<Timeline[]> {
  const payload = await getCms();
  return (await payload.find({ collection: "timeline", locale, sort: "date", limit: 100 })).docs;
}

/** W/D/L and goals for a set of finished matches. */
export function seasonTotals(matches: Match[]) {
  const finished = matches.filter((m) => m.status === "finished");
  return finished.reduce(
    (t, m) => {
      const f = m.scoreFor ?? 0;
      const a = m.scoreAgainst ?? 0;
      t.played += 1;
      t.goalsFor += f;
      t.goalsAgainst += a;
      if (f > a) t.wins += 1;
      else if (f === a) t.draws += 1;
      else t.losses += 1;
      return t;
    },
    { played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0 },
  );
}

export async function getNewsAboutPlayer(
  locale: Locale,
  playerId: number,
  limit = 3,
): Promise<News[]> {
  const payload = await getCms();
  const res = await payload.find({
    collection: "news",
    locale,
    where: {
      and: [{ _status: { equals: "published" } }, { relatedPlayers: { contains: playerId } }],
    },
    sort: "-publishedAt",
    limit,
    depth: 1,
  });
  return res.docs;
}

// Replaces initials with full names (sources in scripts/full-names.json) in the live CMS.
import fs from "node:fs";
import { getPayload } from "payload";
import config from "../payload.config";

type Fix = { slug: string; ru: string; en: string; nationality?: string; source: string };
const fixes = JSON.parse(fs.readFileSync("scripts/full-names.json", "utf8")) as Record<string, Fix>;
const payload = await getPayload({ config });
let done = 0;
for (const [oldSlug, f] of Object.entries(fixes)) {
  const res = await payload.find({
    collection: "players",
    where: { or: [{ slug: { equals: oldSlug } }, { slug: { equals: f.slug } }] },
    limit: 1,
  });
  const p = res.docs[0];
  if (!p) continue;
  await payload.update({
    collection: "players",
    id: p.id,
    locale: "ru",
    data: { name: f.ru, slug: f.slug, source: f.source, ...(f.nationality ? { nationality: f.nationality } : {}) },
  });
  await payload.update({ collection: "players", id: p.id, locale: "ky", data: { name: f.ru } });
  await payload.update({ collection: "players", id: p.id, locale: "en", data: { name: f.en } });
  done += 1;
}
payload.logger.info(`[names] updated ${done} players`);

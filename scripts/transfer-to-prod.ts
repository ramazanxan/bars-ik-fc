/**
 * Copies the content of the local site into the production database and file storage.
 *
 *   1. Keep the local site running: `npm run db:local` and `npm run dev`.
 *   2. Put the production values in .env.production.local (never committed):
 *        DATABASE_URI, PAYLOAD_SECRET, BLOB_READ_WRITE_TOKEN, NEXT_PUBLIC_SITE_URL
 *   3. npm run prod:migrate   (creates the tables)
 *   4. npm run prod:transfer  (copies media, players, coaches, history, matches, news)
 *
 * Reads from the local REST API (SOURCE_URL, default http://localhost:3000) and the local
 * ./media folder; writes through Payload's Local API with the production env.
 * Admin users are not copied: create the first admin at /admin on the live site.
 * Refuses to run when the target already has content, unless FORCE=1.
 */
import path from "path";
import { getPayload, type CollectionSlug, type FlattenedField } from "payload";
import config from "@payload-config";

const SOURCE = (process.env.SOURCE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const LOCALES = ["ru", "ky", "en"] as const;
type Locale = (typeof LOCALES)[number];
const ORDER = ["media", "players", "coaches", "timeline", "matches", "news"] as const;
type Slug = (typeof ORDER)[number];

type Doc = Record<string, unknown> & { id: number | string };

const payload = await getPayload({ config });

// TRANSFER_TEST=1: dry run into a scratch local database, files to ./media (used to test this script)
const testRun = process.env.TRANSFER_TEST === "1";
if (!testRun && !process.env.BLOB_READ_WRITE_TOKEN) {
  throw new Error("BLOB_READ_WRITE_TOKEN is missing: files would not reach Vercel Blob.");
}
if (!testRun && /127\.0\.0\.1|localhost/.test(process.env.DATABASE_URI ?? "")) {
  throw new Error("DATABASE_URI points at the local database. Check .env.production.local.");
}

// Never write over existing content by accident.
if (process.env.FORCE !== "1") {
  for (const slug of ORDER) {
    const { totalDocs } = await payload.count({ collection: slug });
    if (totalDocs > 0) {
      throw new Error(
        `Target "${slug}" already has ${totalDocs} documents. Re-run with FORCE=1 to add anyway.`,
      );
    }
  }
}

async function readAll(slug: Slug): Promise<Doc[]> {
  const url = `${SOURCE}/api/${slug}?depth=0&locale=all&pagination=false&limit=0`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`GET ${url} → ${res.status}. Is the local site running?`);
  const json = (await res.json()) as { docs: Doc[] };
  return json.docs;
}

// old id → new id, per collection
const idMap = new Map<string, Map<string, number | string>>();
const mapId = (collection: string, id: unknown) => {
  if (id === null || id === undefined) return id;
  const key = String(typeof id === "object" && id && "id" in id ? (id as Doc).id : id);
  const hit = idMap.get(collection)?.get(key);
  if (hit === undefined) console.warn(`  ! no target for ${collection} #${key}, link dropped`);
  return hit ?? null;
};

const SKIP_TOP = new Set([
  "id",
  "createdAt",
  "updatedAt",
  "url",
  "thumbnailURL",
  "sizes",
  "filename",
  "mimeType",
  "filesize",
  "width",
  "height",
]);

/**
 * Builds data for one locale: localized values resolved to that locale, relations remapped.
 * With onlyLocalized, keeps just what varies by locale (for the ky/en passes).
 */
function shape(
  value: unknown,
  fields: FlattenedField[],
  locale: Locale,
  onlyLocalized: boolean,
  top = false,
) {
  if (!value || typeof value !== "object") return value;
  const src = value as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const field of fields) {
    if (!("name" in field) || (top && SKIP_TOP.has(field.name))) continue;
    if (!(field.name in src)) continue;
    let v = src[field.name];
    const localized = "localized" in field && field.localized;
    if (localized && v && typeof v === "object" && !Array.isArray(v)) {
      v = (v as Record<string, unknown>)[locale] ?? null;
    }
    if (field.type === "upload" || field.type === "relationship") {
      const to = field.relationTo;
      if (typeof to !== "string") continue; // polymorphic relations are not used here
      v = Array.isArray(v) ? v.map((x) => mapId(to, x)).filter((x) => x !== null) : mapId(to, v);
    } else if (field.type === "group" && "flattenedFields" in field) {
      v = shape(v, field.flattenedFields, locale, onlyLocalized && !localized);
      if (onlyLocalized && !localized && v && Object.keys(v as object).length === 0) continue;
    } else if (field.type === "array" && "flattenedFields" in field && Array.isArray(v)) {
      const rows = v.map((row) => {
        const shaped = shape(row, field.flattenedFields, locale, false) as Record<string, unknown>;
        return { ...shaped, id: (row as Doc).id };
      });
      v = rows;
      if (
        onlyLocalized &&
        !localized &&
        !field.flattenedFields.some((f) => "localized" in f && f.localized)
      )
        continue;
    } else if (onlyLocalized && !localized) {
      continue;
    }
    // an untranslated value: leave it unset so the site falls back to Russian
    if (onlyLocalized && localized && (v === null || v === undefined || v === "")) continue;
    out[field.name] = v;
  }
  if (top && "_status" in src) out._status = src._status;
  return out;
}

const fieldsOf = (slug: Slug) => payload.collections[slug as CollectionSlug].config.flattenedFields;

const describe = (e: unknown) =>
  JSON.stringify((e as { data?: { errors?: unknown } }).data?.errors ?? (e as Error).message);

for (const slug of ORDER) {
  const docs = await readAll(slug);
  const fields = fieldsOf(slug);
  const ids = new Map<string, number | string>();
  idMap.set(slug, ids);
  console.log(`${slug}: ${docs.length}`);
  for (const doc of docs) {
    const data = shape(doc, fields, "ru", false, true) as Record<string, unknown>;
    const created =
      slug === "media"
        ? await payload.create({
            collection: slug,
            locale: "ru",
            data: data as never,
            filePath: path.resolve(process.cwd(), "media", String(doc.filename)),
          })
        : await payload.create({
            collection: slug,
            locale: "ru",
            data: data as never,
            draft: false,
          });
    ids.set(String(doc.id), created.id);
    for (const locale of LOCALES.slice(1)) {
      const extra = shape(doc, fields, locale, true, true) as Record<string, unknown>;
      delete extra._status;
      if (Object.keys(extra).length === 0) continue;
      try {
        await payload.update({ collection: slug, id: created.id, locale, data: extra as never });
      } catch (e) {
        console.warn(`  ! ${slug} #${doc.id} (${locale}) not copied: ${describe(e)}`);
      }
    }
  }
}

console.log(
  "Done. Create the first admin at /admin on the live site, then redeploy so pages rebuild with content.",
);
process.exit(0);

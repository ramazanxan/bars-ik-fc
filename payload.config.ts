import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import { en } from "@payloadcms/translations/languages/en";
import { ru } from "@payloadcms/translations/languages/ru";
import path from "path";
import { buildConfig } from "payload";
import sharp from "sharp";
import { fileURLToPath } from "url";
import { Coaches } from "./payload/collections/Coaches";
import { Matches } from "./payload/collections/Matches";
import { Media } from "./payload/collections/Media";
import { News } from "./payload/collections/News";
import { Players } from "./payload/collections/Players";
import { Timeline } from "./payload/collections/Timeline";
import { Messages } from "./payload/collections/Messages";
import { Users } from "./payload/collections/Users";

const dirname = path.dirname(fileURLToPath(import.meta.url));

// Public URL: set explicitly, or taken from Vercel's production domain.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

const secret = process.env.PAYLOAD_SECRET;
if (!secret || secret === "change-me" || secret.length < 32) {
  throw new Error("PAYLOAD_SECRET must be a random string of at least 32 characters");
}
if (!process.env.DATABASE_URI) throw new Error("DATABASE_URI is not set");

export default buildConfig({
  serverURL: siteUrl,
  secret,
  admin: {
    user: Users.slug,
    meta: { titleSuffix: " · Барс CMS" },
    importMap: { baseDir: dirname },
  },
  i18n: { supportedLanguages: { ru, en }, fallbackLanguage: "ru" },
  localization: {
    locales: [
      { code: "ru", label: "Русский" },
      { code: "ky", label: "Кыргызча" },
      { code: "en", label: "English" },
    ],
    defaultLocale: "ru",
    fallback: true,
  },
  collections: [Players, Matches, News, Coaches, Timeline, Media, Messages, Users],
  editor: lexicalEditor(),
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URI },
    // dev pushes the schema straight to the local DB; production applies these migrations
    migrationDir: path.resolve(dirname, "migrations"),
  }),
  plugins: [
    // Vercel's file system is read-only: uploads go to Vercel Blob when its token is present,
    // and stay in ./media locally.
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      collections: { media: true },
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
  ],
  sharp,
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  graphQL: { disable: true },
  csrf: [siteUrl],
  cors: [siteUrl],
});

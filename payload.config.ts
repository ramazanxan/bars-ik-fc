import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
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

const secret = process.env.PAYLOAD_SECRET;
if (!secret || secret === "change-me" || secret.length < 32) {
  throw new Error("PAYLOAD_SECRET must be a random string of at least 32 characters");
}
if (!process.env.DATABASE_URI) throw new Error("DATABASE_URI is not set");

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SITE_URL,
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
  db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URI } }),
  sharp,
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  graphQL: { disable: true },
  csrf: [process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"],
  cors: [process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"],
});

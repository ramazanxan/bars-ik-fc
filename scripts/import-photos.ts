// Bulk-imports player photos into the CMS.
//
// Put full-length 3:4 photos (player standing in the club kit, like a team-stand shot) into
// raw/players/ and name each file by shirt number or by page address:
//   raw/players/3.jpg            → player #3
//   raw/players/said-datsiev.jpg → /players/said-datsiev
// Then run: npm run photos:import   (add PHOTOS_REPLACE=1 to overwrite existing photos)
import fs from "node:fs";
import path from "node:path";
import { getPayload } from "payload";
import config from "../payload.config";

const DIR = path.resolve(process.env.PHOTOS_DIR ?? "raw/players");
const REPLACE = process.env.PHOTOS_REPLACE === "1";
const EXT = /\.(jpe?g|png|webp|avif)$/i;

const payload = await getPayload({ config });
const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => EXT.test(f)) : [];
if (!files.length) {
  payload.logger.warn(`[photos] no images in ${DIR}`);
} else {
  const { docs: players } = await payload.find({ collection: "players", locale: "ru", limit: 200, depth: 0 });
  let added = 0;
  for (const file of files) {
    const key = path.parse(file).name.trim().toLowerCase();
    const matches = /^\d+$/.test(key)
      ? players.filter((p) => p.number === Number(key))
      : players.filter((p) => p.slug === key);
    if (matches.length !== 1) {
      payload.logger.warn(
        `[photos] ${file}: ${matches.length ? "number is shared, name the file by page address instead" : "no such player"}`,
      );
      continue;
    }
    const player = matches[0]!;
    if (player.photo && !REPLACE) {
      payload.logger.info(`[photos] ${file}: ${player.name} already has a photo, skipped`);
      continue;
    }
    const media = await payload.create({
      collection: "media",
      locale: "ru",
      data: { alt: `${player.name} в форме «Барса»`, focalX: 50, focalY: 30 },
      filePath: path.join(DIR, file),
    });
    await payload.update({ collection: "players", id: player.id, data: { photo: media.id } });
    payload.logger.info(`[photos] ${file} → ${player.name}`);
    added += 1;
  }
  payload.logger.info(`[photos] done: ${added} of ${files.length}`);
}

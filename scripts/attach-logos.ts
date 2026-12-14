// Uploads opponent crests (raw/logos, from bars-issykkul-fc.kg) to Media and links them to matches.
// Safe to re-run: a crest already linked is left alone.
import path from "node:path";
import { getPayload } from "payload";
import config from "../payload.config";

const byOpponent: Record<string, string> = {
  "Бишкек Сити": "bishkekcity",
  "Мурас Юнайтед": "murasunited",
  Токтогул: "toktogul",
  "Абдыш-Ата": "abdish-ata",
  Дордой: "dordoi",
  Озгон: "ozgon",
  Илбирс: "ilbirs",
  "ОшМУ-Алдиер": "oshsu",
  Алай: "alay",
  Талант: "talant",
  Нефтчи: "neftchi",
  Алга: "alga",
  "Азия Талас": "asiatalas",
  Азиягол: "asiagoalbishkek",
};

const payload = await getPayload({ config });
const matches = await payload.find({ collection: "matches", locale: "ru", limit: 500, depth: 0 });
const mediaIds = new Map<string, number>();
let linked = 0;

for (const m of matches.docs) {
  const file = byOpponent[m.opponent];
  if (!file || m.opponentLogo) continue;
  let id = mediaIds.get(file);
  if (!id) {
    const doc = await payload.create({
      collection: "media",
      locale: "ru",
      data: { alt: `Эмблема «${m.opponent}»`, credit: "bars-issykkul-fc.kg" },
      filePath: path.resolve("raw/logos", `${file}.png`),
    });
    id = doc.id;
    mediaIds.set(file, id);
  }
  await payload.update({ collection: "matches", id: m.id, data: { opponentLogo: id } });
  linked += 1;
}
payload.logger.info(`[logos] uploaded ${mediaIds.size}, linked ${linked} matches`);

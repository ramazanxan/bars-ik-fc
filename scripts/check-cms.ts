// Smoke test: reads seeded data through the same Local API the site uses.
import { getPayload } from "payload";
import config from "../payload.config";

const payload = await getPayload({ config });
for (const locale of ["ru", "ky", "en"] as const) {
  const p = await payload.find({ collection: "players", locale, sort: "number", limit: 3 });
  const n = await payload.find({ collection: "news", locale, limit: 1, sort: "-publishedAt" });
  console.log(
    locale,
    "|",
    p.docs.map((d) => `${d.number ?? "-"} ${d.name}`).join(", "),
    "|",
    n.docs[0]?.title,
  );
}
const m = await payload.find({ collection: "matches", limit: 100 });
const w = m.docs.filter((d) => (d.scoreFor ?? 0) > (d.scoreAgainst ?? 0)).length;
const gf = m.docs.reduce((s, d) => s + (d.scoreFor ?? 0), 0);
const ga = m.docs.reduce((s, d) => s + (d.scoreAgainst ?? 0), 0);
console.log("matches", m.totalDocs, "wins", w, "goals", `${gf}:${ga}`);

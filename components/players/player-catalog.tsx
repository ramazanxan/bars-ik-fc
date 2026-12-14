"use client";

import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { Player } from "@/payload-types";

export type CatalogPlayer = {
  slug: string;
  name: string;
  number: number | null;
  position: Player["position"];
  isLegionnaire: boolean;
  isCaptain: boolean;
  age: number | null;
  country: string | null;
  photo: ReactNode;
};

type Filter = "all" | Player["position"] | "legionnaires";
type Sort = "number" | "name" | "age";

const FILTERS: Filter[] = ["all", "GK", "DF", "MF", "FW", "legionnaires"];
const ORDER: Record<Player["position"], number> = { GK: 0, DF: 1, MF: 2, FW: 3 };

/** Squad grid with position / foreign-player filters, name search and sorting, all client side. */
export function PlayerCatalog({ players }: { players: CatalogPlayer[] }) {
  const t = useTranslations("players");
  const tp = useTranslations("positions");
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("number");

  const shown = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    const list = players.filter((p) => {
      if (filter === "legionnaires" && !p.isLegionnaire) return false;
      if (filter !== "all" && filter !== "legionnaires" && p.position !== filter) return false;
      return !q || p.name.toLocaleLowerCase().includes(q);
    });
    return list.sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "age") return (a.age ?? 99) - (b.age ?? 99);
      return (a.number ?? 999) - (b.number ?? 999) || ORDER[a.position] - ORDER[b.position];
    });
  }, [players, filter, query, sort]);

  const label = (f: Filter) =>
    f === "all" ? t("all") : f === "legionnaires" ? t("legionnaires") : tp(f);

  return (
    <section className="container-site mt-20 md:mt-28" aria-labelledby="catalog-title">
      <h2 id="catalog-title" className="text-2xl md:text-[32px]">
        {t("catalog")}
      </h2>

      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label={t("catalog")} className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={cn(
                "rounded-control border-hairline text-text-2 hover:text-text h-10 border px-3.5 text-sm transition-colors",
                filter === f && "bg-text text-bg hover:text-bg border-transparent",
              )}
            >
              {label(f)}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <label className="relative flex-1 lg:w-64">
            <span className="sr-only">{t("search")}</span>
            <Search
              className="text-text-3 pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
              strokeWidth={1.75}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("search")}
              className="rounded-control border-hairline bg-surface placeholder:text-text-3 h-10 w-full border pr-3 pl-9 text-sm"
            />
          </label>
          <label>
            <span className="sr-only">{t("sort")}</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="rounded-control border-hairline bg-surface h-10 border px-3 text-sm"
            >
              <option value="number">{t("sortNumber")}</option>
              <option value="name">{t("sortName")}</option>
              <option value="age">{t("sortAge")}</option>
            </select>
          </label>
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="border-hairline rounded-card mt-8 border p-10 text-center">
          <p className="text-text-2">{t("empty")}</p>
          <Button
            variant="secondary"
            className="mt-4"
            onClick={() => {
              setFilter("all");
              setQuery("");
            }}
          >
            {t("reset")}
          </Button>
        </div>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
          {shown.map((p) => (
            <li key={p.slug}>
              <Link href={`/players/${p.slug}`} className="group block">
                <div className="rounded-card ease-brand overflow-hidden transition-transform duration-200 group-hover:-translate-y-1">
                  {p.photo}
                </div>
                <div className="mt-3 flex items-baseline gap-2.5">
                  <span className="figure text-brand text-lg">{p.number ?? "–"}</span>
                  <span className="text-text group-hover:text-brand-hover truncate font-medium transition-colors">
                    {p.name}
                  </span>
                </div>
                <p className="text-text-3 mt-1 text-sm">
                  {tp(p.position)}
                  {p.age ? `, ${t("age", { age: p.age })}` : ""}
                  {p.isCaptain ? `, ${t("captain").toLocaleLowerCase()}` : ""}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

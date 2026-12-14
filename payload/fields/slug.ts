import type { Field } from "payload";

const cyr: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  д: "d",
  е: "e",
  ё: "e",
  ж: "zh",
  з: "z",
  и: "i",
  й: "y",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  ң: "ng",
  о: "o",
  ө: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ү: "u",
  ф: "f",
  х: "kh",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "shch",
  ъ: "",
  ы: "y",
  ь: "",
  э: "e",
  ю: "yu",
  я: "ya",
};

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .split("")
    .map((ch) => cyr[ch] ?? ch)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Unique URL slug, generated from `from` when left empty. */
export function slugField(from: string): Field {
  return {
    name: "slug",
    type: "text",
    unique: true,
    index: true,
    admin: { position: "sidebar", description: "Адрес страницы. Пусто — создаётся из названия." },
    hooks: {
      beforeValidate: [
        ({ value, data }) => {
          if (typeof value === "string" && value.trim()) return slugify(value);
          const source = data?.[from];
          if (typeof source === "string") return slugify(source);
          if (
            source &&
            typeof source === "object" &&
            "ru" in source &&
            typeof source.ru === "string"
          )
            return slugify(source.ru);
          return value;
        },
      ],
    },
  };
}

import type { CollectionConfig } from "payload";
import { isStaff, publishedOrStaff } from "../access";
import { slugField } from "../fields/slug";

export const newsCategories = [
  { label: "Команда", value: "team" },
  { label: "Матчи", value: "matches" },
  { label: "Лига", value: "league" },
  { label: "Интервью", value: "interview" },
  { label: "Академия", value: "academy" },
];

export const News: CollectionConfig = {
  slug: "news",
  labels: { singular: "Новость", plural: "Новости" },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "category", "publishedAt", "_status"],
    group: "Контент",
  },
  versions: { drafts: true, maxPerDoc: 20 },
  access: { read: publishedOrStaff, create: isStaff, update: isStaff, delete: isStaff },
  defaultSort: "-publishedAt",
  fields: [
    { name: "title", type: "text", label: "Заголовок", required: true, localized: true },
    slugField("title"),
    { name: "excerpt", type: "textarea", label: "Анонс", localized: true, maxLength: 280 },
    { name: "cover", type: "upload", relationTo: "media", label: "Обложка" },
    {
      type: "row",
      fields: [
        {
          name: "category",
          type: "select",
          label: "Категория",
          required: true,
          options: newsCategories,
        },
        {
          name: "publishedAt",
          type: "date",
          label: "Дата публикации",
          required: true,
          defaultValue: () => new Date().toISOString(),
          admin: { date: { pickerAppearance: "dayAndTime" } },
        },
      ],
    },
    { name: "content", type: "richText", label: "Текст", localized: true },
    { name: "author", type: "text", label: "Автор", defaultValue: "Редакция" },
    {
      name: "relatedPlayers",
      type: "relationship",
      relationTo: "players",
      hasMany: true,
      label: "Игроки",
    },
    {
      name: "featured",
      type: "checkbox",
      label: "На главной",
      defaultValue: false,
      admin: { position: "sidebar" },
    },
  ],
};

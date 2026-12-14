import type { CollectionConfig } from "payload";
import { anyone, isStaff } from "../access";

export const competitionOptions = [
  { label: "Премьер-лига", value: "premier-league" },
  { label: "Кубок Кыргызстана", value: "cup" },
  { label: "Суперкубок", value: "super-cup" },
  { label: "Лига вызова АФК", value: "afc-challenge-league" },
  { label: "Товарищеский", value: "friendly" },
];

export const Matches: CollectionConfig = {
  slug: "matches",
  labels: { singular: "Матч", plural: "Матчи" },
  admin: {
    useAsTitle: "opponent",
    defaultColumns: ["date", "opponent", "isHome", "scoreFor", "scoreAgainst", "status"],
    group: "Команда",
  },
  access: { read: anyone, create: isStaff, update: isStaff, delete: isStaff },
  defaultSort: "-date",
  fields: [
    {
      type: "row",
      fields: [
        { name: "opponent", type: "text", label: "Соперник", required: true, localized: true },
        { name: "opponentShort", type: "text", label: "Сокращение", maxLength: 4 },
      ],
    },
    { name: "opponentLogo", type: "upload", relationTo: "media", label: "Эмблема соперника" },
    {
      type: "row",
      fields: [
        {
          name: "date",
          type: "date",
          label: "Дата и время",
          required: true,
          index: true,
          admin: { date: { pickerAppearance: "dayAndTime" } },
        },
        { name: "isHome", type: "checkbox", label: "Домашний матч", defaultValue: true },
        {
          name: "competition",
          type: "select",
          label: "Турнир",
          required: true,
          options: competitionOptions,
        },
      ],
    },
    { name: "venue", type: "text", label: "Стадион", localized: true },
    {
      type: "row",
      fields: [
        {
          name: "status",
          type: "select",
          label: "Статус",
          required: true,
          defaultValue: "upcoming",
          options: [
            { label: "Предстоит", value: "upcoming" },
            { label: "Идёт", value: "live" },
            { label: "Завершён", value: "finished" },
          ],
        },
        { name: "scoreFor", type: "number", label: "Голы «Барса»", min: 0 },
        { name: "scoreAgainst", type: "number", label: "Голы соперника", min: 0 },
      ],
    },
    { name: "season", type: "text", label: "Сезон", index: true },
  ],
};

import type { CollectionConfig } from "payload";
import { anyone, isStaff } from "../access";
import { slugField } from "../fields/slug";

export const positionOptions = [
  { label: "Вратарь (ВРТ)", value: "GK" },
  { label: "Защитник (ЗАЩ)", value: "DF" },
  { label: "Полузащитник (ПЗ)", value: "MF" },
  { label: "Нападающий (НАП)", value: "FW" },
];

export const Players: CollectionConfig = {
  slug: "players",
  labels: { singular: "Игрок", plural: "Игроки" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["number", "name", "position", "isLegionnaire", "updatedAt"],
    group: "Команда",
  },
  access: { read: anyone, create: isStaff, update: isStaff, delete: isStaff },
  defaultSort: "number",
  fields: [
    {
      type: "row",
      fields: [
        { name: "name", type: "text", label: "Имя и фамилия", required: true, localized: true },
        { name: "number", type: "number", label: "Номер", min: 1, max: 99 },
      ],
    },
    slugField("name"),
    {
      type: "row",
      fields: [
        {
          name: "position",
          type: "select",
          label: "Позиция",
          required: true,
          options: positionOptions,
        },
        { name: "isCaptain", type: "checkbox", label: "Капитан", defaultValue: false },
        {
          name: "isLegionnaire",
          type: "checkbox",
          label: "Легионер",
          defaultValue: false,
          admin: { description: "Иностранный игрок в составе" },
        },
      ],
    },
    {
      name: "photo",
      type: "upload",
      relationTo: "media",
      label: "Фото в полный рост (3:4)",
      admin: {
        description: "Как командное фото: игрок в форме клуба, стоя, на поле. От 1200×1600.",
      },
    },
    {
      type: "row",
      fields: [
        {
          name: "nationality",
          type: "text",
          label: "Гражданство (ISO-код)",
          admin: { description: "Например KG, ES, GE" },
        },
        { name: "previousClub", type: "text", label: "Предыдущий клуб" },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "birthDate",
          type: "date",
          label: "Дата рождения",
          admin: { date: { pickerAppearance: "dayOnly" } },
        },
        {
          name: "age",
          type: "number",
          label: "Возраст",
          admin: { description: "Только если дата рождения неизвестна" },
        },
        { name: "height", type: "number", label: "Рост, см" },
        {
          name: "foot",
          type: "select",
          label: "Рабочая нога",
          options: [
            { label: "Правая", value: "right" },
            { label: "Левая", value: "left" },
            { label: "Обе", value: "both" },
          ],
        },
      ],
    },
    {
      name: "seasonStats",
      type: "array",
      label: "Статистика по сезонам",
      labels: { singular: "Сезон", plural: "Сезоны" },
      fields: [
        {
          type: "row",
          fields: [
            { name: "season", type: "text", label: "Сезон", required: true },
            { name: "matches", type: "number", label: "Матчи", defaultValue: 0 },
            { name: "goals", type: "number", label: "Голы", defaultValue: 0 },
            { name: "assists", type: "number", label: "Передачи", defaultValue: 0 },
            { name: "minutes", type: "number", label: "Минуты", defaultValue: 0 },
          ],
        },
      ],
    },
    { name: "bio", type: "richText", label: "Биография", localized: true },
    { name: "gallery", type: "upload", relationTo: "media", hasMany: true, label: "Галерея" },
    {
      name: "source",
      type: "text",
      label: "Источник данных",
      admin: { position: "sidebar" },
    },
  ],
};

import type { CollectionConfig } from "payload";
import { anyone, isStaff } from "../access";

export const Coaches: CollectionConfig = {
  slug: "coaches",
  labels: { singular: "Тренер", plural: "Тренерский штаб" },
  admin: { useAsTitle: "name", defaultColumns: ["name", "role", "order"], group: "Команда" },
  access: { read: anyone, create: isStaff, update: isStaff, delete: isStaff },
  defaultSort: "order",
  fields: [
    { name: "name", type: "text", label: "Имя", required: true, localized: true },
    { name: "role", type: "text", label: "Должность", required: true, localized: true },
    { name: "photo", type: "upload", relationTo: "media", label: "Фото" },
    { name: "nationality", type: "text", label: "Гражданство (ISO-код)" },
    {
      name: "since",
      type: "date",
      label: "В клубе с",
      admin: { date: { pickerAppearance: "dayOnly" } },
    },
    { name: "bio", type: "richText", label: "Биография", localized: true },
    {
      name: "order",
      type: "number",
      label: "Порядок",
      defaultValue: 0,
      admin: { position: "sidebar" },
    },
  ],
};

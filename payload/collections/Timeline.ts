import type { CollectionConfig } from "payload";
import { anyone, isStaff } from "../access";

export const Timeline: CollectionConfig = {
  slug: "timeline",
  labels: { singular: "Событие", plural: "История клуба" },
  admin: { useAsTitle: "title", defaultColumns: ["date", "title", "highlight"], group: "Команда" },
  access: { read: anyone, create: isStaff, update: isStaff, delete: isStaff },
  defaultSort: "date",
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "date",
          type: "date",
          label: "Дата",
          required: true,
          admin: { date: { pickerAppearance: "dayOnly" } },
        },
        { name: "highlight", type: "checkbox", label: "Ключевое событие", defaultValue: false },
      ],
    },
    { name: "title", type: "text", label: "Заголовок", required: true, localized: true },
    { name: "description", type: "textarea", label: "Описание", localized: true },
    { name: "image", type: "upload", relationTo: "media", label: "Фото" },
  ],
};

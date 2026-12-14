import type { CollectionConfig } from "payload";
import { isAdmin, isStaff } from "../access";

/**
 * Contact-form submissions. Nobody creates them over the REST API: the site's server action
 * writes through the Local API, so `create` stays closed to the public.
 */
export const Messages: CollectionConfig = {
  slug: "messages",
  labels: { singular: "Сообщение", plural: "Сообщения" },
  admin: {
    useAsTitle: "email",
    defaultColumns: ["name", "email", "handled", "createdAt"],
    group: "Сайт",
  },
  access: { read: isStaff, update: isStaff, create: () => false, delete: isAdmin },
  defaultSort: "-createdAt",
  fields: [
    { name: "name", type: "text", label: "Имя", required: true, maxLength: 120 },
    { name: "email", type: "email", label: "Email", required: true },
    { name: "message", type: "textarea", label: "Сообщение", required: true, maxLength: 4000 },
    { name: "locale", type: "text", label: "Язык сайта", admin: { readOnly: true } },
    { name: "handled", type: "checkbox", label: "Обработано", defaultValue: false },
  ],
};

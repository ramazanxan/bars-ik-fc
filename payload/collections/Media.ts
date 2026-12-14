import type { CollectionConfig } from "payload";
import { anyone, isStaff } from "../access";

const webp = { format: "webp" as const, options: { quality: 78 } };

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Файл", plural: "Медиа" },
  admin: { group: "Контент" },
  access: { read: anyone, create: isStaff, update: isStaff, delete: isStaff },
  upload: {
    staticDir: "media",
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
    focalPoint: true,
    formatOptions: webp,
    resizeOptions: { width: 2400, withoutEnlargement: true },
    imageSizes: [
      { name: "sm", width: 400, withoutEnlargement: true, formatOptions: webp },
      { name: "md", width: 800, withoutEnlargement: true, formatOptions: webp },
      { name: "lg", width: 1600, withoutEnlargement: true, formatOptions: webp },
      // Player portraits: 3:4, full figure like a squad photo
      {
        name: "portrait",
        width: 900,
        height: 1200,
        position: "top",
        withoutEnlargement: true,
        formatOptions: webp,
      },
    ],
    adminThumbnail: "sm",
  },
  fields: [
    { name: "alt", type: "text", label: "Описание (alt)", required: true, localized: true },
    { name: "credit", type: "text", label: "Автор фото" },
  ],
};

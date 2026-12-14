"use server";

import { headers } from "next/headers";
import { routing } from "@/i18n/routing";
import { getCms } from "@/lib/cms";

export type ContactState = {
  status: "idle" | "sent" | "invalid" | "failed" | "limited";
  fields?: Partial<Record<"name" | "email" | "message", "required" | "emailInvalid" | "tooLong">>;
};

const LIMITS = { name: 120, email: 200, message: 4000 } as const;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Per-IP throttle: 3 messages per 10 minutes. In-memory, so per server instance.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 3;
const hits = new Map<string, number[]>();

function throttled(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) return true;
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return false;
}

export async function sendMessage(_prev: ContactState, form: FormData): Promise<ContactState> {
  // Honeypot: real visitors never see or fill this field.
  if (String(form.get("website") ?? "")) return { status: "sent" };

  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  const message = String(form.get("message") ?? "").trim();
  const localeRaw = String(form.get("locale") ?? "");
  const locale = routing.locales.find((l) => l === localeRaw) ?? routing.defaultLocale;

  const fields: ContactState["fields"] = {};
  if (!name) fields.name = "required";
  else if (name.length > LIMITS.name) fields.name = "tooLong";
  if (!email) fields.email = "required";
  else if (email.length > LIMITS.email || !EMAIL.test(email)) fields.email = "emailInvalid";
  if (!message) fields.message = "required";
  else if (message.length > LIMITS.message) fields.message = "tooLong";
  if (Object.keys(fields).length) return { status: "invalid", fields };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
  if (throttled(ip)) return { status: "limited" };

  try {
    const payload = await getCms();
    await payload.create({
      collection: "messages",
      data: { name, email, message, locale },
      overrideAccess: true,
    });
    return { status: "sent" };
  } catch (err) {
    console.error("[contacts] could not save message", err);
    return { status: "failed" };
  }
}

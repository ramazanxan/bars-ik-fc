"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState, useEffect, useRef } from "react";
import { sendMessage, type ContactState } from "@/app/[locale]/(site)/contacts/actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const field =
  "rounded-control border-hairline-strong bg-surface placeholder:text-text-3 w-full border px-3.5 text-[15px] aria-[invalid=true]:border-loss";

export function ContactForm() {
  const t = useTranslations("contacts");
  const locale = useLocale();
  const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, {
    status: "idle",
  });
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "sent") formRef.current?.reset();
    if (state.status === "invalid") {
      formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
    }
  }, [state]);

  const error = (name: "name" | "email" | "message") => {
    const code = state.status === "invalid" ? state.fields?.[name] : undefined;
    return code ? t(code) : null;
  };

  const rows: { name: "name" | "email" | "message"; type: string; auto?: string }[] = [
    { name: "name", type: "text", auto: "name" },
    { name: "email", type: "email", auto: "email" },
    { name: "message", type: "textarea" },
  ];

  return (
    <form ref={formRef} action={action} noValidate className="grid gap-5">
      <input type="hidden" name="locale" value={locale} />
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {rows.map((r) => {
        const err = error(r.name);
        const id = `contact-${r.name}`;
        return (
          <div key={r.name}>
            <label htmlFor={id} className="mb-2 block text-sm font-medium">
              {t(r.name)}
            </label>
            {r.type === "textarea" ? (
              <textarea
                id={id}
                name={r.name}
                rows={6}
                maxLength={4000}
                aria-invalid={Boolean(err)}
                aria-describedby={err ? `${id}-err` : undefined}
                className={cn(field, "py-3")}
              />
            ) : (
              <input
                id={id}
                name={r.name}
                type={r.type}
                autoComplete={r.auto}
                maxLength={r.name === "name" ? 120 : 200}
                aria-invalid={Boolean(err)}
                aria-describedby={err ? `${id}-err` : undefined}
                className={cn(field, "h-12")}
              />
            )}
            {err ? (
              <p id={`${id}-err`} className="text-loss mt-2 text-sm">
                {err}
              </p>
            ) : null}
          </div>
        );
      })}

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? t("sending") : t("send")}
        </Button>
        <p
          role="status"
          className={cn("text-sm", state.status === "sent" ? "text-win" : "text-loss")}
        >
          {state.status === "sent"
            ? t("sent")
            : state.status === "failed"
              ? t("failed")
              : state.status === "limited"
                ? t("rateLimited")
                : ""}
        </p>
      </div>
    </form>
  );
}

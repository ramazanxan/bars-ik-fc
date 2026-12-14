"use client";

import { Check, Link2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TelegramIcon } from "@/components/ui/social-icons";

/** Share via Telegram / WhatsApp intent links, or copy the URL. No third-party scripts. */
export function ShareButtons({ url, title }: { url: string; title: string }) {
  const t = useTranslations("news");
  const [copied, setCopied] = useState(false);
  const enc = encodeURIComponent;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-text-3 mr-1 text-sm">{t("share")}</span>
      <Button asChild variant="secondary" size="sm">
        <a
          href={`https://t.me/share/url?url=${enc(url)}&text=${enc(title)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <TelegramIcon className="size-4" />
          Telegram
        </a>
      </Button>
      <Button asChild variant="secondary" size="sm">
        <a
          href={`https://wa.me/?text=${enc(`${title} ${url}`)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp
        </a>
      </Button>
      <Button variant="secondary" size="sm" onClick={copy} aria-live="polite">
        {copied ? (
          <Check className="size-4" strokeWidth={1.75} />
        ) : (
          <Link2 className="size-4" strokeWidth={1.75} />
        )}
        {copied ? t("copied") : t("copyLink")}
      </Button>
    </div>
  );
}

import { RichText as LexicalRichText } from "@payloadcms/richtext-lexical/react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type Data = ComponentProps<typeof LexicalRichText>["data"];

/** Lexical content from the CMS, styled by `.prose-bars` in globals.css. */
export function RichText({ data, className }: { data: unknown; className?: string }) {
  if (!data) return null;
  return <LexicalRichText data={data as Data} className={cn("prose-bars", className)} />;
}

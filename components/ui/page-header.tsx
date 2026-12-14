import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Top of an inner page: a band of night sky with faint snow-leopard rosettes,
 * closed by the Tian Shan ridge from the crest. One h1, an optional lead and visual.
 */
export function PageHeader({
  title,
  lead,
  children,
  aside,
  className,
}: {
  title: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
  /** Optional visual shown to the right from md up. */
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <header className="page-hero relative isolate overflow-hidden">
      <div
        className={cn(
          "container-site relative pt-28 pb-16 md:pt-36 md:pb-24",
          aside && "md:grid md:grid-cols-[1fr_auto] md:items-center md:gap-10",
          className,
        )}
      >
        <div className="animate-rise">
          <h1 className="max-w-4xl text-[clamp(2.25rem,6.5vw,5rem)] leading-[0.95] font-bold uppercase">
            {title}
          </h1>
          {lead ? <p className="text-text-2 mt-6 max-w-2xl text-lg leading-[1.6]">{lead}</p> : null}
          {children}
        </div>
        {aside ? <div className="hidden md:block">{aside}</div> : null}
      </div>
    </header>
  );
}

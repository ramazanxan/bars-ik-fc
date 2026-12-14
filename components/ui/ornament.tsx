import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

/** Tunduk — the crown of the yurt, as on the flag of Kyrgyzstan. */
export function Tunduk({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeWidth={6}
      strokeLinecap="round"
      aria-hidden="true"
      className={cn("size-10", className)}
      {...props}
    >
      <circle cx="50" cy="50" r="42" />
      <path d="M34 12 Q24 50 34 88 M50 8 L50 92 M66 12 Q76 50 66 88" />
      <path d="M12 34 Q50 24 88 34 M8 50 L92 50 M12 66 Q50 76 88 66" />
    </svg>
  );
}

const RAYS = 40;

/** Small flag of Kyrgyzstan for match cards. */
export function KgFlag({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 60 40" aria-hidden="true" className={cn("h-5 w-auto", className)} {...props}>
      <rect width="60" height="40" fill="var(--brand-red)" />
      <g transform="translate(30 20) scale(0.17)">
        <g fill="var(--brand-gold)">
          {Array.from({ length: RAYS }, (_, i) => (i * 360) / RAYS).map((a) => (
            <path key={a} d="M-4 -36 L0 -92 L4 -36 Z" transform={`rotate(${a})`} />
          ))}
          <circle r="36" />
        </g>
        <circle r="26" fill="none" stroke="var(--brand-red)" strokeWidth="7" />
      </g>
    </svg>
  );
}

/** Ram-horn (кочкор мүйүз) motif used in shyrdak felt carpets. */
export function RamHorn({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 60 30"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M30 26 C30 14 39 7 47 10 C55 13 55 24 48 26 C43 27 40 22 43 19" />
      <path d="M30 26 C30 14 21 7 13 10 C5 13 5 24 12 26 C17 27 20 22 17 19" />
    </svg>
  );
}

/** Hairline divider with a ram-horn in the middle. */
export function OrnamentDivider({ className }: { className?: string }) {
  return (
    <div className={cn("text-text-3 flex items-center gap-4", className)} aria-hidden="true">
      <span className="bg-hairline-strong h-px flex-1" />
      <RamHorn className="h-4 w-8" />
      <span className="bg-hairline-strong h-px flex-1" />
    </div>
  );
}

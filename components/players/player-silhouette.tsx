import { cn } from "@/lib/utils";

/**
 * Placeholder until a real photo is uploaded: a faceless standing figure in the club kit
 * on a dusk pitch, in the same 3:4 frame the photos use.
 */
export function PlayerSilhouette({
  number,
  className,
}: {
  number?: number | null;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 300 400"
      role="img"
      aria-hidden="true"
      className={cn("block h-full w-full", className)}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="ps-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#16202b" />
          <stop offset="0.62" stopColor="#121a23" />
          <stop offset="0.62" stopColor="#13261f" />
          <stop offset="1" stopColor="#0f1d18" />
        </linearGradient>
      </defs>
      <rect width="300" height="400" fill="url(#ps-sky)" />
      <path d="M0 262 H300" stroke="#ffffff" strokeOpacity="0.06" />
      <ellipse cx="150" cy="372" rx="62" ry="8" fill="#000" opacity="0.35" />
      {/* legs + boots */}
      <path d="M128 258 L122 352 L136 352 L146 262 Z" fill="#2a3644" />
      <path d="M154 262 L164 352 L178 352 L172 258 Z" fill="#2a3644" />
      <path d="M121 318 h16 v34 h-16z M163 318 h16 v34 h-16z" fill="#47a4e3" opacity="0.9" />
      <path d="M116 352 h24 v9 h-26z M160 352 h24 l2 9 h-26z" fill="#0b1016" />
      {/* shorts */}
      <path d="M118 216 h64 l6 50 h-32 l-6 -14 l-6 14 h-32 z" fill="#142235" />
      {/* jersey */}
      <path
        d="M112 118 q38 -14 76 0 l30 20 l-12 40 l-14 -6 l0 48 h-84 l0 -48 l-14 6 l-12 -40 z"
        fill="#47a4e3"
      />
      <path
        d="M138 112 q12 10 24 0"
        stroke="#0b1016"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
      {/* arms */}
      <path d="M206 176 l12 -4 l10 66 l-12 4 z M94 176 l-12 -4 l-10 66 l12 4 z" fill="#2a3644" />
      {/* neck + head, no face */}
      <rect x="142" y="94" width="16" height="20" rx="6" fill="#2a3644" />
      <ellipse cx="150" cy="76" rx="22" ry="26" fill="#2a3644" />
      {number != null ? (
        <text
          x="150"
          y="190"
          textAnchor="middle"
          fontFamily="var(--font-heading), sans-serif"
          fontWeight="600"
          fontSize="44"
          fill="#0b1016"
        >
          {number}
        </text>
      ) : null}
    </svg>
  );
}

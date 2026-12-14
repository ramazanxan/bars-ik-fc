import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const badgeVariants = cva(
  "inline-flex h-6 items-center gap-1.5 rounded-tag px-2 text-xs font-medium whitespace-nowrap",
  {
    variants: {
      variant: {
        neutral: "bg-raised text-text-2",
        outline: "border border-hairline-strong text-text-2",
        live: "bg-live text-white",
      },
    },
    defaultVariants: { variant: "neutral" },
  },
);

export type BadgeProps = ComponentProps<"span"> & VariantProps<typeof badgeVariants>;

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

/** Category label: a small dot plus text, no pill. */
export function CategoryDot({
  className,
  color = "var(--brand-sky)",
  children,
}: {
  className?: string;
  color?: string;
  children: React.ReactNode;
}) {
  return (
    <span className={cn("text-text-2 inline-flex items-center gap-2 text-xs", className)}>
      <span className="size-1.5 rounded-full" style={{ background: color }} aria-hidden="true" />
      {children}
    </span>
  );
}

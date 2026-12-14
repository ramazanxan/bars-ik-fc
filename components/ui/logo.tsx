import Image from "next/image";
import { cn } from "@/lib/utils";

export function Logo({ className, label = "Барс" }: { className?: string; label?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Image
        src="/brand/bars-crest-256.webp"
        alt=""
        width={32}
        height={32}
        className="size-8"
        priority
      />
      <span className="font-display text-[17px] leading-none font-semibold">{label}</span>
    </span>
  );
}

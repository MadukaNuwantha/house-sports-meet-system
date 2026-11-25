"use client";

import { useApp } from "@/lib/store";
import { house } from "@/components/ui/house";
import { OUR_HOUSE } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

/** The house crest from House profile, or the house's first letter when there is none. */
export function SchoolLogo({ size = 36, className, logo, name }: { size?: number; className?: string; logo?: string | null; name?: string }) {
  const { profile } = useApp();
  const src = logo === undefined ? profile.logo : logo;
  const label = name ?? profile.houseName;
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element -- user-uploaded data URL
    <img src={src} alt={`${label} crest`} width={size} height={size} className={cn("shrink-0 rounded-lg object-contain", className)} style={{ width: size, height: size }} />
  ) : (
    <span
      aria-hidden
      className={cn("flex shrink-0 items-center justify-center rounded-lg font-bold text-white", className)}
      style={{ width: size, height: size, fontSize: size * 0.45, background: house(OUR_HOUSE).colour }}
    >
      {(label.trim()[0] ?? "H").toUpperCase()}
    </span>
  );
}

"use client";

import { HOUSES, type HouseId } from "@hss/shared";
import { useApp } from "@/lib/store";
import { OUR_HOUSE } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const house = (id: HouseId) => HOUSES.find((h) => h.id === id)!;

/** House names, using the name set in House profile for our own house. */
export function useHouseName() {
  const { profile } = useApp();
  return (id: HouseId) => (id === OUR_HOUSE ? profile.houseName : house(id).name);
}

export function HouseDot({ id, className }: { id: HouseId; className?: string }) {
  return <span className={cn("inline-block size-2.5 shrink-0 rounded-full", className)} style={{ background: house(id).colour }} />;
}

export function HouseBadge({ id, className }: { id: HouseId; className?: string }) {
  const name = useHouseName()(id);
  const colour = house(id).colour;
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium", className)}
      style={{ background: `color-mix(in oklab, ${colour} 12%, transparent)`, color: colour }}
    >
      <span className="size-1.5 rounded-full" style={{ background: colour }} />
      {name}
    </span>
  );
}

export function HouseCrest({ id, size = 40 }: { id: HouseId; size?: number }) {
  const name = useHouseName()(id);
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-lg font-semibold text-white"
      style={{ background: house(id).colour, width: size, height: size, fontSize: size * 0.42 }}
    >
      {name[0]}
    </span>
  );
}

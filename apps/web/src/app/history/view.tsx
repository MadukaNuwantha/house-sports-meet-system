"use client";

import Link from "next/link";
import { HOUSES, type HouseId } from "@hss/shared";
import { ChevronRight, Trophy } from "lucide-react";
import { useApp } from "@/lib/store";
import { HISTORY, OFFICIALS } from "@/lib/mock-data";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/misc";
import { HouseBadge, house, useHouseName } from "@/components/ui/house";
import { ordinal } from "@/lib/utils";

const position = (points: Record<HouseId, number>, id: HouseId) => HOUSES.map((h) => h.id as HouseId).sort((a, b) => points[b] - points[a]).indexOf(id) + 1;

export function HistoryView() {
  const { houseId } = useApp();
  const name = useHouseName()(houseId);
  const titles = HISTORY.filter((x) => x.champion === houseId);
  const best = Math.max(...HISTORY.map((y) => y.points[houseId]));

  return (
    <>
      <PageHeader crumbs={[{ label: "History" }, { label: "Year archive" }]} title="Year archive" subtitle={`${name}'s sports meets, year by year`} />
      <div className="mb-6 grid gap-6 sm:grid-cols-3">
        <Card className="flex items-center gap-4 p-5">
          <Trophy className="size-8" style={{ color: house(houseId).colour }} strokeWidth={1.5} />
          <div><p className="text-sm text-fg-muted">Championships</p><p className="text-2xl font-semibold text-fg">{titles.length}</p></div>
        </Card>
        <Card className="p-5"><p className="text-sm text-fg-muted">Last title</p><p className="text-2xl font-semibold text-fg">{titles[0]?.year ?? "–"}</p></Card>
        <Card className="p-5"><p className="text-sm text-fg-muted">Best points total</p><p className="text-2xl font-semibold text-fg">{best} <span className="text-sm font-normal text-fg-muted">pts</span></p></Card>
      </div>
      <Card>
        <CardHeader title="Past meets" count={HISTORY.length} />
        <div className="px-3 pb-3">
          {HISTORY.map((y) => {
            const pos = position(y.points, houseId);
            return (
              <Link key={y.year} href={`/history/${y.year}`} className="flex items-center gap-4 rounded-lg border-t border-border px-2 py-4 first:border-0 hover:bg-muted/50">
                <span className="w-14 text-lg font-semibold text-fg tabular-nums">{y.year}</span>
                <div className="flex-1">
                  <p className="font-medium text-fg">
                    {ordinal(pos)} place · {y.points[houseId]} pts
                  </p>
                  <p className="mt-0.5 text-sm text-fg-muted">House mistress: {OFFICIALS[y.year][houseId].mistress}</p>
                </div>
                {y.champion === houseId ? (
                  <Badge tone="warning"><Trophy className="size-3" /> Champions</Badge>
                ) : (
                  <span className="hidden items-center gap-2 text-sm text-fg-muted sm:flex">Won by <HouseBadge id={y.champion} /></span>
                )}
                {y.digitized ? <Badge tone="success">Digitized</Badge> : <Badge>Summary only</Badge>}
                <ChevronRight className="size-4 text-fg-subtle" />
              </Link>
            );
          })}
        </div>
      </Card>
    </>
  );
}

"use client";

import { notFound } from "next/navigation";
import { HOUSES, type HouseId } from "@hss/shared";
import { Crown, ScanLine } from "lucide-react";
import { useApp } from "@/lib/store";
import { HISTORY, OFFICIALS } from "@/lib/mock-data";
import { Card, CardHeader } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, PageHeader, Table } from "@/components/ui/misc";
import { HouseCrest, house, useHouseName } from "@/components/ui/house";
import { ordinal } from "@/lib/utils";

export function YearDetail({ year }: { year: number }) {
  const { houseId, canRecord } = useApp();
  const houseName = useHouseName();
  const y = HISTORY.find((x) => x.year === year);
  if (!y) notFound();
  const ranked = HOUSES.map((h) => h.id as HouseId).sort((a, b) => y.points[b] - y.points[a]);
  const o = OFFICIALS[year][houseId];

  return (
    <>
      <PageHeader crumbs={[{ label: "Year archive", href: "/history" }, { label: String(year) }]} title={`Sports Meet ${year}`} subtitle={`${new Date(y.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })} · ${y.venue}`} />
      <div className="mb-6 grid gap-6 md:grid-cols-3">
        {ranked.map((id, i) => (
          <Card key={id} className="relative overflow-hidden p-5" style={id === houseId ? { boxShadow: `0 0 0 2px ${house(id).colour}, var(--card-shadow)` } : undefined}>
            <div className="absolute inset-x-0 top-0 h-1" style={{ background: house(id).colour }} />
            <div className="flex items-center justify-between"><HouseCrest id={id} />{i === 0 && <Crown className="size-5 text-amber-500" />}</div>
            <p className="mt-3 text-sm text-fg-muted">{ordinal(i + 1)} place</p>
            <p className="font-semibold text-fg">{houseName(id)}{id === houseId && <span className="ml-1.5 text-xs font-normal text-fg-muted">(us)</span>}</p>
            <p className="mt-2 text-2xl font-semibold text-fg tabular-nums">{y.points[id]} <span className="text-sm font-normal text-fg-muted">pts</span></p>
          </Card>
        ))}
      </div>
      <Card className="mb-6">
        <CardHeader title={`${houseName(houseId)} officials ${year}`} />
        <Table>
          <thead><tr><th>Role</th><th>Name</th></tr></thead>
          <tbody>
            {[["House mistress", o.mistress], ["Captain (boys)", o.captainBoys], ["Captain (girls)", o.captainGirls], ["Vice captain", o.viceCaptain]].map(([r, n]) => (
              <tr key={r}><td className="text-fg-muted">{r}</td><td className="font-medium text-fg">{n}</td></tr>
            ))}
          </tbody>
        </Table>
      </Card>
      <Card>
        <CardHeader title="Our event results" />
        <EmptyState icon={<ScanLine className="size-5" />} title={y.digitized ? "Results being reviewed" : "Not digitized yet"}>
          <p className="mb-4">Take photos of the {year} results book and upload them. The system reads the handwriting and fills in each event.</p>
          {canRecord && <ButtonLink href="/digitize" variant="primary">Digitize {year} books</ButtonLink>}
        </EmptyState>
      </Card>
    </>
  );
}

"use client";

import { AGE_GROUPS, HOUSES } from "@hss/shared";
import { Crown } from "lucide-react";
import { useApp } from "@/lib/store";
import { useStandings } from "@/lib/selectors";
import { pointsFor } from "@/lib/points";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader, Table } from "@/components/ui/misc";
import { HouseCrest, HouseDot, house, useHouseName } from "@/components/ui/house";
import { ordinal } from "@/lib/utils";

export function LeaderboardView() {
  const { events, eventById } = useApp();
  const { results, points, isArchive, year, houseId } = useApp();
  const houseName = useHouseName();
  const table = useStandings();
  const leader = table[0]?.points ?? 0;

  return (
    <>
      <PageHeader crumbs={[{ label: "Sports meet" }, { label: "Standings" }]} title={`Standings ${year}`} subtitle={isArchive ? "Final standings" : <Badge tone="live">Live standings</Badge>} />
      <div className="mb-6 grid gap-6 md:grid-cols-3">
        {table.map((s, i) => (
          <Card key={s.houseId} className="relative overflow-hidden p-6" style={s.houseId === houseId ? { boxShadow: `0 0 0 2px ${house(s.houseId).colour}, var(--card-shadow)` } : undefined}>
            <div className="absolute inset-x-0 top-0 h-1" style={{ background: house(s.houseId).colour }} />
            <div className="flex items-start justify-between">
              <HouseCrest id={s.houseId} size={48} />
              {i === 0 && <Crown className="size-6 text-amber-500" />}
            </div>
            <p className="mt-4 text-sm text-fg-muted">{ordinal(i + 1)} place</p>
            <p className="text-xl font-semibold text-fg">{houseName(s.houseId)}{s.houseId === houseId && <span className="ml-2 align-middle text-xs font-medium text-fg-muted">(our house)</span>}</p>
            <p className="mt-3"><span className="text-4xl font-semibold text-fg tabular-nums">{s.points}</span> <span className="text-fg-muted">pts</span></p>
            {i > 0 && <p className="mt-1 text-xs text-fg-muted">{leader - s.points} behind leader</p>}
            {!isArchive && (
              <div className="mt-4 flex gap-4 text-sm text-fg-muted">
                <span>{s.firsts} gold</span><span>{s.seconds} silver</span><span>{s.thirds} bronze</span>
              </div>
            )}
          </Card>
        ))}
      </div>

      {!isArchive && (
        <Card>
          <CardHeader title="Points by age group" />
          <Table>
            <thead><tr><th>Age group</th>{HOUSES.map((h) => <th key={h.id}><span className="flex items-center gap-2"><HouseDot id={h.id} />{houseName(h.id)}</span></th>)}<th>Events done</th></tr></thead>
            <tbody>
              {AGE_GROUPS.map((ag) => {
                const rs = results.filter((r) => eventById(r.eventId)?.ageGroup === ag.code);
                const total = events.filter((e) => e.ageGroup === ag.code).length;
                const done = new Set(rs.map((r) => r.eventId)).size;
                const by = HOUSES.map((h) => rs.filter((r) => r.houseId === h.id).reduce((a, r) => a + pointsFor(r, eventById(r.eventId), points), 0));
                const best = Math.max(...by);
                return (
                  <tr key={ag.code}>
                    <td className="font-medium text-fg">{ag.label}</td>
                    {by.map((p, i) => <td key={i} className={`tabular-nums ${p === best && p > 0 ? "font-semibold text-fg" : "text-fg-muted"}`}>{p}</td>)}
                    <td className="text-fg-muted tabular-nums">{done}/{total}</td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </Card>
      )}
    </>
  );
}

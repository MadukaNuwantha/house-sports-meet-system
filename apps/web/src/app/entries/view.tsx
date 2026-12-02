"use client";

import { useState } from "react";
import { AGE_GROUPS } from "@hss/shared";
import { useApp } from "@/lib/store";
import { eligibleStudents } from "@/lib/mock-data";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState, PageHeader, Progress, Select } from "@/components/ui/misc";
import { house, useHouseName } from "@/components/ui/house";
import { CaptainBanner, PendingApprovals } from "@/components/entries/approvals";

export function EntriesView() {
  const { events } = useApp();
  const { houseId, entries, saveEntry, isArchive, year, isCaptain, submitted, submitEntries } = useApp();
  const houseName = useHouseName()(houseId);
  const [ag, setAg] = useState(AGE_GROUPS[0].code);

  const mine = entries.filter((e) => e.houseId === houseId);
  const pct = (mine.length / events.length) * 100;
  const slotsOf = (id: string) => (events.find((e) => e.id === id)?.type === "relay" ? 4 : 1);
  const complete = mine.filter((m) => m.studentIds.length >= slotsOf(m.eventId));
  const ready = complete.filter((m) => !submitted.includes(m.eventId)).map((m) => m.eventId);
  const waiting = complete.filter((m) => submitted.includes(m.eventId)).length;

  if (isArchive)
    return (
      <>
        <PageHeader crumbs={[{ label: "Sports meet" }, { label: "Entries" }]} title="Entries" />
        <Card><EmptyState title={`Entries for ${year} are archived`}>Entries can only be changed for the current meet.</EmptyState></Card>
      </>
    );

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Sports meet" }, { label: "Entries" }]}
        title="Event entries"
        subtitle={`Choose who competes for ${houseName} in each event.`}
      />

      {isCaptain ? <CaptainBanner ready={ready.length} waiting={waiting} onSend={() => submitEntries(ready)} /> : <PendingApprovals />}

      <Card className="mb-6 p-5">
        <div className="mb-2 flex justify-between text-sm"><span className="font-medium text-fg">{houseName} entries</span><span className="text-fg-muted">{mine.length} / {events.length} events</span></div>
        <Progress value={pct} color={house(houseId).colour} />
      </Card>

      <div className="mb-4 flex flex-wrap gap-2">
        {AGE_GROUPS.map((a) => {
          const evs = events.filter((e) => e.ageGroup === a.code);
          const missing = evs.filter((e) => !mine.some((m) => m.eventId === e.id)).length;
          return (
            <button
              key={a.code}
              onClick={() => setAg(a.code)}
              className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition ${ag === a.code ? "border-accent bg-accent-soft font-medium text-accent" : "border-border bg-card text-fg-muted hover:text-fg"}`}
            >
              {a.code}
              {missing > 0 && <span className="rounded bg-amber-100 px-1.5 text-xs text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">{missing}</span>}
            </button>
          );
        })}
      </div>

      {(["boys", "girls"] as const).map((g) => (
        <Card key={g} className="mb-6">
          <CardHeader title={`${AGE_GROUPS.find((a) => a.code === ag)!.label} · ${g === "boys" ? "Boys" : "Girls"}`} />
          <div className="px-5 pb-3">
            {events.filter((e) => e.ageGroup === ag && e.gender === g).map((e) => {
              const pool = eligibleStudents(e, houseId);
              const entry = mine.find((m) => m.eventId === e.id);
              const slots = e.type === "relay" ? 4 : 1;
              const ids = entry?.studentIds ?? [];
              return (
                <div key={e.id} className="flex flex-wrap items-center gap-3 border-b border-border py-3 last:border-0">
                  <div className="w-40">
                    <p className="font-medium text-fg">{e.name}</p>
                    <p className="text-sm text-fg-muted capitalize">{e.type}{slots > 1 ? ` · team of ${slots}` : ""}</p>
                  </div>
                  <div className="flex flex-1 flex-wrap gap-2">
                    {Array.from({ length: slots }).map((_, i) => (
                      <Select
                        key={i}
                        value={ids[i] ?? ""}
                        onChange={(ev) => {
                          const next = [...ids];
                          next[i] = ev.target.value;
                          saveEntry({ eventId: e.id, houseId, studentIds: next.filter(Boolean) });
                        }}
                        className="w-full min-w-48 sm:w-auto"
                      >
                        <option value="">Select student…</option>
                        {pool.map((s) => (
                          <option key={s.id} value={s.id} disabled={ids.includes(s.id) && ids[i] !== s.id}>
                            {s.fullName} · Gr {s.grade}
                          </option>
                        ))}
                      </Select>
                    ))}
                  </div>
                  {ids.length >= slots ? (isCaptain ? (submitted.includes(e.id) ? <Badge tone="accent">Waiting for approval</Badge> : <Badge tone="warning">Not sent yet</Badge>) : <Badge tone="success">Entered</Badge>) : ids.length ? <Badge tone="warning">Incomplete</Badge> : <Badge tone="warning">Missing</Badge>}
                </div>
              );
            })}
          </div>
        </Card>
      ))}
    </>
  );
}

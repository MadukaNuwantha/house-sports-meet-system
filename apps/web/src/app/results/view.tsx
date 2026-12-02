"use client";

import { useState } from "react";
import { AGE_GROUPS, HOUSES, type HouseId, type Result } from "@hss/shared";
import { Check, Medal } from "lucide-react";
import { useApp } from "@/lib/store";
import { eventLabel, studentById } from "@/lib/mock-data";
import { pointsFor } from "@/lib/points";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, Input, PageHeader, Select } from "@/components/ui/misc";
import { HouseBadge, useHouseName } from "@/components/ui/house";
import { cn, ordinal } from "@/lib/utils";

type Row = { houseId: HouseId | ""; studentId: string; performance: string };

export function ResultsView() {
  const { events, eventById } = useApp();
  const { results, entries, saveResults, points, canRecord, isArchive, year, houseId } = useApp();
  const houseName = useHouseName();
  const [ag, setAg] = useState("all");
  const [selected, setSelected] = useState<string>(events.find((e) => !results.some((r) => r.eventId === e.id))?.id ?? events[0].id);
  const [draft, setDraft] = useState<Record<string, Row[]>>({});
  const [saved, setSaved] = useState<string | null>(null);

  if (isArchive)
    return (
      <>
        <PageHeader crumbs={[{ label: "Sports meet" }, { label: "Results" }]} title="Results" />
        <Card><EmptyState title={`Detailed ${year} results not digitized yet`}>Upload photos of the {year} results book in Digitize to fill this in.</EmptyState></Card>
      </>
    );

  const event = eventById(selected)!;
  const existing = results.filter((r) => r.eventId === selected).sort((a, b) => a.place - b.place);
  const base: Row[] = [0, 1, 2].map((i) => ({ houseId: existing[i]?.houseId ?? "", studentId: existing[i]?.studentId ?? "", performance: existing[i]?.performance ?? "" }));
  const rows: Row[] = draft[selected] ?? base;
  const setRow = (i: number, patch: Partial<Row>) =>
    setDraft((d) => ({ ...d, [selected]: (d[selected] ?? base).map((r, j) => (j === i ? { ...r, ...patch } : r)) }));
  const valid = rows.every((r) => r.houseId) && new Set(rows.map((r) => r.houseId)).size === rows.length;
  const list = events.filter((e) => ag === "all" || e.ageGroup === ag);

  function save() {
    const out: Result[] = rows.map((r, i) => ({
      eventId: selected,
      place: i + 1,
      houseId: r.houseId as HouseId,
      studentId: event.type === "relay" || r.houseId !== houseId ? undefined : r.studentId || undefined,
      performance: r.performance || undefined,
    }));
    saveResults(selected, out);
    setDraft((d) => {
      const rest = { ...d };
      delete rest[selected];
      return rest;
    });
    setSaved(selected);
  }

  const nextEvent = events.find((e) => e.id !== selected && !results.some((r) => r.eventId === e.id) && (ag === "all" || e.ageGroup === ag));
  const missing = rows.some((r) => !r.houseId)
    ? "Choose a house for 1st, 2nd and 3rd place to save."
    : !valid
      ? "Each place needs a different house."
      : null;

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Sports meet" }, { label: "Results" }]}
        title="Results"
        subtitle={canRecord ? "Pick an event, record 1st–3rd, and save. Points and standings update instantly." : "Results recorded by the house in-charge and teachers."}
      />
      <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <Card className="order-2 flex max-h-[70vh] flex-col lg:order-1">
          <div className="border-b border-border p-3">
            <Select value={ag} onChange={(e) => setAg(e.target.value)} className="w-full">
              <option value="all">All age groups</option>
              {AGE_GROUPS.map((a) => <option key={a.code} value={a.code}>{a.label}</option>)}
            </Select>
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            {list.map((e) => {
              const done = results.some((r) => r.eventId === e.id);
              return (
                <button
                  key={e.id}
                  onClick={() => setSelected(e.id)}
                  className={cn("flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm", selected === e.id ? "bg-accent-soft text-accent" : "text-fg hover:bg-muted")}
                >
                  <span className="truncate">{eventLabel(e)}</span>
                  {done ? <Check className="size-4 shrink-0 text-emerald-500" /> : <span className="size-2 shrink-0 rounded-full bg-fg-subtle/40" />}
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="order-1 lg:order-2">
          <CardHeader
            title={eventLabel(event)}
            action={existing.length ? <Badge tone="success">Recorded</Badge> : <Badge>Awaiting results</Badge>}
          />
          <div className="px-5 pb-5">
            {rows.map((r, i) => {
              const entry = entries.find((x) => x.eventId === selected && x.houseId === r.houseId);
              const pts = r.houseId ? pointsFor({ eventId: selected, place: i + 1, houseId: r.houseId }, event, points) : 0;
              return (
                <div key={i} className="flex flex-wrap items-center gap-3 border-b border-border py-4 last:border-0">
                  <span className={cn("flex size-10 items-center justify-center rounded-full text-sm font-semibold", ["bg-amber-100 text-amber-700", "bg-slate-200 text-slate-700", "bg-orange-100 text-orange-700"][i])}>
                    {ordinal(i + 1)}
                  </span>
                  {canRecord ? (
                    <>
                      <Select value={r.houseId} onChange={(e) => setRow(i, { houseId: e.target.value as HouseId, studentId: "" })}>
                        <option value="">House…</option>
                        {HOUSES.map((h) => <option key={h.id} value={h.id}>{houseName(h.id)}</option>)}
                      </Select>
                      {event.type !== "relay" && r.houseId === houseId && (
                        <Select value={r.studentId} onChange={(e) => setRow(i, { studentId: e.target.value })} disabled={!r.houseId} className="min-w-52">
                          <option value="">Competitor…</option>
                          {(entry?.studentIds ?? []).map((id) => <option key={id} value={id}>{studentById(id)?.fullName}</option>)}
                        </Select>
                      )}
                      <Input placeholder={event.type === "field" ? "Distance e.g. 5.42m" : "Time e.g. 12.81s"} value={r.performance} onChange={(e) => setRow(i, { performance: e.target.value })} className="w-44" />
                    </>
                  ) : r.houseId ? (
                    <span className="flex items-center gap-2"><HouseBadge id={r.houseId} /> <span className="text-fg">{studentById(r.studentId)?.fullName ?? (r.houseId === houseId ? "House team" : "")}</span> <span className="text-fg-muted">{r.performance}</span></span>
                  ) : (
                    <span className="text-fg-subtle">Not recorded</span>
                  )}
                  <span className="ml-auto text-sm text-fg-muted tabular-nums">{r.houseId ? `+${pts} pts` : ""}</span>
                </div>
              );
            })}
            {canRecord && (
              <div className="mt-4 flex items-center justify-end gap-3">
                {saved === selected && <span className="flex items-center gap-1.5 text-sm text-emerald-600"><Medal className="size-4" /> Saved · standings updated</span>}
                {canRecord && missing && <span className="text-sm text-amber-700 dark:text-amber-300">{missing}</span>}
                <Button variant="primary" disabled={!valid} onClick={save}>Save results</Button>
                {saved === selected && nextEvent && <Button variant="outline" onClick={() => { setSelected(nextEvent.id); setSaved(null); }}>Next event: {eventLabel(nextEvent)} →</Button>}
              </div>
            )}
          </div>
        </Card>
      </div>
    </>
  );
}

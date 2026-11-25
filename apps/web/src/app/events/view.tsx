"use client";

import { useMemo, useState } from "react";
import { AGE_GROUPS, type EventType, type Gender, type SportsEvent } from "@hss/shared";
import { ChevronDown, Pencil, Plus, Trash2 } from "lucide-react";
import { useApp } from "@/lib/store";
import { studentById } from "@/lib/mock-data";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, Input, PageHeader, Select, Table } from "@/components/ui/misc";
import { HouseBadge } from "@/components/ui/house";
import { cn } from "@/lib/utils";
import { DeleteEventDialog, EventEditor, type EventDefinition } from "./editor";

const TYPE_LABEL: Record<EventType, string> = { track: "Track", field: "Field", relay: "Relay" };
const GENDERS: Gender[] = ["boys", "girls"];

/** Group the flat per-category events into one row per event name. */
function groupEvents(events: SportsEvent[]) {
  const map = new Map<string, SportsEvent[]>();
  for (const e of events) map.set(e.name, [...(map.get(e.name) ?? []), e]);
  return [...map.entries()].map(([name, items]) => ({ name, type: items[0].type, items }));
}

function summary(items: SportsEvent[]) {
  return GENDERS.map((g) => {
    const groups = AGE_GROUPS.filter((a) => items.some((e) => e.ageGroup === a.code && e.gender === g)).map((a) => a.code);
    if (!groups.length) return null;
    return { g, groups };
  }).filter(Boolean) as { g: Gender; groups: string[] }[];
}

export function EventsView() {
  const { events, results, entries, isArchive, year, isInCharge, houseId } = useApp();
  const [q, setQ] = useState("");
  const [type, setType] = useState("all");
  const [open, setOpen] = useState<string | null>(null);
  const [editing, setEditing] = useState<EventDefinition | "new" | null>(null);
  const [deleting, setDeleting] = useState<{ name: string; categories: number } | null>(null);

  const groups = useMemo(() => groupEvents(events), [events]);
  const rows = groups.filter((g) => (type === "all" || g.type === type) && (q === "" || g.name.toLowerCase().includes(q.toLowerCase())));

  if (isArchive)
    return (
      <>
        <PageHeader crumbs={[{ label: "Sports meet" }, { label: "Events" }]} title="Events" />
        <Card><EmptyState title={`No event list for ${year} yet`}>Past event lists appear here after digitizing that year&apos;s books.</EmptyState></Card>
      </>
    );

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Sports meet" }, { label: "Events" }]}
        title="Events"
        subtitle={`${groups.length} events · ${events.length} age group categories`}
        actions={isInCharge && <Button variant="primary" onClick={() => setEditing("new")}><Plus className="size-4" /> New event</Button>}
      />

      <Card>
        <div className="flex flex-wrap gap-2 border-b border-border p-4">
          <Input placeholder="Search events…" value={q} onChange={(e) => setQ(e.target.value)} className="w-56" />
          <Select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="all">All types</option>
            <option value="track">Track</option>
            <option value="field">Field</option>
            <option value="relay">Relay</option>
          </Select>
          {!isInCharge && <span className="self-center text-sm text-fg-muted">Events are managed by the house in-charge.</span>}
          <span className="ml-auto self-center text-sm text-fg-muted">{rows.length} events</span>
        </div>

        {rows.length === 0 && <EmptyState title="No events found">{isInCharge ? "Create one with “New event”." : undefined}</EmptyState>}

        {rows.map((g) => {
          const done = g.items.filter((e) => results.some((r) => r.eventId === e.id)).length;
          const isOpen = open === g.name;
          return (
            <div key={g.name} className="border-b border-border last:border-0">
              <div className="flex flex-wrap items-center gap-4 px-5 py-4">
                <button onClick={() => setOpen(isOpen ? null : g.name)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                  <ChevronDown className={cn("size-4 shrink-0 text-fg-muted transition", !isOpen && "-rotate-90")} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-fg">{g.name}</span>
                      <Badge>{TYPE_LABEL[g.type]}</Badge>
                    </div>
                    <div className="mt-1.5 flex flex-col gap-1">
                      {summary(g.items).map(({ g: gender, groups: ags }) => (
                        <div key={gender} className="flex flex-wrap items-center gap-1">
                          <span className="w-12 text-xs text-fg-muted">{gender === "boys" ? "Boys" : "Girls"}</span>
                          {ags.map((a) => <span key={a} className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-medium text-fg-muted">{a}</span>)}
                        </div>
                      ))}
                    </div>
                  </div>
                </button>
                <span className="text-sm text-fg-muted tabular-nums">{done}/{g.items.length} completed</span>
                {isInCharge && (
                  <div className="flex gap-1">
                    <Button variant="ghost" className="px-2.5" aria-label={`Edit ${g.name}`} onClick={() => setEditing({ name: g.name, type: g.type, categories: g.items.map((e) => ({ ageGroup: e.ageGroup, gender: e.gender })) })}>
                      <Pencil className="size-4" /> Edit
                    </Button>
                    <Button variant="ghost" className="px-2.5 hover:text-red-600" aria-label={`Delete ${g.name}`} onClick={() => setDeleting({ name: g.name, categories: g.items.length })}>
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                )}
              </div>

              {isOpen && (
                <div className="border-t border-border bg-muted/30">
                  <Table>
                    <thead><tr><th>Category</th><th>Our entry</th><th>Winner</th><th>Status</th></tr></thead>
                    <tbody>
                      {[...g.items]
                        .sort((a, b) => AGE_GROUPS.findIndex((x) => x.code === a.ageGroup) - AGE_GROUPS.findIndex((x) => x.code === b.ageGroup) || a.gender.localeCompare(b.gender))
                        .map((e) => {
                          const win = results.find((r) => r.eventId === e.id && r.place === 1);
                          const n = entries.filter((x) => x.eventId === e.id).length;
                          return (
                            <tr key={e.id}>
                              <td className="font-medium text-fg">{e.ageGroup} {e.gender === "boys" ? "Boys" : "Girls"}</td>
                              <td className={n === 0 ? "text-amber-600" : "text-fg-muted"}>{n ? "Entered" : "No one yet"}</td>
                              <td>
                                {win ? (
                                  <span className="flex items-center gap-2"><HouseBadge id={win.houseId} /><span className="text-fg-muted">{studentById(win.studentId)?.fullName ?? (win.houseId === houseId ? "House team" : "")} {win.performance && `· ${win.performance}`}</span></span>
                                ) : <span className="text-fg-subtle">–</span>}
                              </td>
                              <td>{win ? <Badge tone="success">Completed</Badge> : <Badge>Scheduled</Badge>}</td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </Table>
                </div>
              )}
            </div>
          );
        })}
      </Card>

      {editing && (
        <EventEditor initial={editing === "new" ? null : editing} onClose={() => setEditing(null)} />
      )}
      {deleting && <DeleteEventDialog {...deleting} onClose={() => setDeleting(null)} />}
    </>
  );
}

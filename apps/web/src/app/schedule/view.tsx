"use client";

import { useState } from "react";
import { CalendarPlus, Clock, FileDown, MapPin, Pencil, Printer, Trash2 } from "lucide-react";
import { useApp } from "@/lib/store";
import { SCHEDULE, type ScheduleItem } from "@/lib/mock-data";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { DateBadge, EmptyState, PageHeader } from "@/components/ui/misc";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { ScheduleDialog } from "./schedule-dialog";
import { PrintDialog } from "./print-dialog";

export const longDate = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
export const catLabel = (c: { ageGroup: string; gender: string }) => `${c.ageGroup} ${c.gender === "boys" ? "Boys" : "Girls"}`;
const ROUND_TONE = { Heats: "accent", "Semi-final": "warning", Final: "success" } as const;

export function ScheduleView() {
  const { isInCharge, isArchive, year } = useApp();
  const toast = useToast();
  const days = [...new Set(SCHEDULE.map((s) => s.date))].sort();
  const [day, setDay] = useState(days.find((d) => d >= "2026-11-14") ?? days[0]);
  const [editing, setEditing] = useState<ScheduleItem | "new" | null>(null);
  const [removing, setRemoving] = useState<ScheduleItem | null>(null);
  const [printing, setPrinting] = useState(false);
  const items = SCHEDULE.filter((s) => s.date === day).sort((a, b) => a.time.localeCompare(b.time));

  if (isArchive)
    return (
      <>
        <PageHeader crumbs={[{ label: "Sports meet" }, { label: "Schedule" }]} title="Meet schedule" />
        <Card><EmptyState title={`No schedule for ${year}`}>Schedules are kept for the current meet only.</EmptyState></Card>
      </>
    );

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Sports meet" }, { label: "Schedule" }]}
        title="Meet schedule"
        subtitle={isInCharge ? "Plan which events run on which day. Everyone in the house can see it and print the competitor list." : "When each event runs. Print or download the competitor list for any day."}
        actions={
          <>
            <Button onClick={() => setPrinting(true)}><Printer className="size-4" /> Print or download</Button>
            {isInCharge && <Button variant="primary" onClick={() => setEditing("new")}><CalendarPlus className="size-4" /> Add to schedule</Button>}
          </>
        }
      />

      <div className="mb-6 flex gap-3 overflow-x-auto pb-1">
        {days.map((d) => {
          const n = SCHEDULE.filter((s) => s.date === d).length;
          const past = d < "2026-11-14";
          return (
            <button
              key={d}
              onClick={() => setDay(d)}
              className={cn(
                "flex shrink-0 items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition",
                day === d ? "border-accent bg-accent-soft" : "border-border bg-card hover:bg-muted",
              )}
            >
              <DateBadge date={d} />
              <span>
                <span className="block text-sm font-medium text-fg">{new Date(d + "T00:00:00").toLocaleDateString("en-GB", { weekday: "long" })}</span>
                <span className="block text-xs text-fg-muted">{n} events{past ? " · done" : ""}</span>
              </span>
            </button>
          );
        })}
      </div>

      <Card>
        <CardHeader title={longDate(day)} count={items.length} action={<Button variant="outline" className="h-8" onClick={() => setPrinting(true)}><FileDown className="size-4" /> Print / PDF</Button>} />
        <div className="px-5 pb-3">
          {items.map((s) => (
            <div key={s.id} className="flex flex-wrap items-start gap-4 border-b border-border py-4 last:border-0">
              <span className="flex w-16 items-center gap-1.5 pt-0.5 text-sm font-semibold text-fg tabular-nums"><Clock className="size-4 text-fg-muted" />{s.time}</span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-fg">{s.eventName}</span>
                  <Badge tone={ROUND_TONE[s.round]}>{s.round}</Badge>
                  <span className="flex items-center gap-1 text-xs text-fg-muted"><MapPin className="size-3.5" />{s.venue}</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {s.categories.map((c) => <span key={catLabel(c)} className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-medium text-fg-muted">{catLabel(c)}</span>)}
                </div>
              </div>
              {isInCharge && (
                <div className="flex gap-1">
                  <Button variant="ghost" className="h-8 px-2.5" aria-label={`Edit ${s.eventName} ${s.round}`} onClick={() => setEditing(s)}><Pencil className="size-4" /></Button>
                  <Button variant="ghost" className="h-8 px-2.5 hover:text-red-600" aria-label={`Remove ${s.eventName} ${s.round}`} onClick={() => setRemoving(s)}><Trash2 className="size-4" /></Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>

      {editing && <ScheduleDialog item={editing === "new" ? undefined : editing} defaultDate={day} onClose={() => setEditing(null)} />}
      {printing && <PrintDialog initialDay={day} days={days} onClose={() => setPrinting(false)} />}
      {removing && (
        <Dialog
          size="sm"
          title={`Remove ${removing.eventName} ${removing.round.toLowerCase()}?`}
          onClose={() => setRemoving(null)}
          footer={<><Button onClick={() => setRemoving(null)}>Cancel</Button><Button variant="primary" className="bg-red-600 text-white" onClick={() => { toast("Removed from schedule"); setRemoving(null); }}>Remove</Button></>}
        >
          <p className="text-sm text-fg-muted">It will disappear from everyone&apos;s schedule for {longDate(removing.date)}. The event itself and its entries stay.</p>
        </Dialog>
      )}
    </>
  );
}

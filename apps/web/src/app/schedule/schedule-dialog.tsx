"use client";

import { useMemo, useState } from "react";
import { AGE_GROUPS, type Gender } from "@hss/shared";
import { useApp } from "@/lib/store";
import type { ScheduleItem } from "@/lib/mock-data";
import { Dialog, Field } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/misc";
import { useToast } from "@/components/ui/toast";
import { catLabel } from "./view";

const key = (c: { ageGroup: string; gender: string }) => `${c.ageGroup}:${c.gender}`;

/** UI only: pick an event, round, date/time and which age groups run in that slot. */
export function ScheduleDialog({ item, defaultDate, onClose }: { item?: ScheduleItem; defaultDate: string; onClose: () => void }) {
  const { events } = useApp();
  const toast = useToast();
  const names = useMemo(() => [...new Set(events.map((e) => e.name))], [events]);
  const [eventName, setEventName] = useState(item?.eventName ?? "");
  const [round, setRound] = useState<string>(item?.round ?? "Heats");
  const [date, setDate] = useState(item?.date ?? defaultDate);
  const [time, setTime] = useState(item?.time ?? "08:00");
  const [venue, setVenue] = useState(item?.venue ?? "Main track");
  const [picked, setPicked] = useState<Set<string>>(new Set(item?.categories.map(key) ?? []));
  const [touched, setTouched] = useState(false);

  // Only the categories this event actually runs in can be scheduled.
  const available = events
    .filter((e) => e.name === eventName)
    .map((e) => ({ ageGroup: e.ageGroup, gender: e.gender as Gender }))
    .sort((a, b) => AGE_GROUPS.findIndex((x) => x.code === a.ageGroup) - AGE_GROUPS.findIndex((x) => x.code === b.ageGroup) || a.gender.localeCompare(b.gender));

  const errors = {
    event: !eventName ? "Choose an event." : null,
    date: !date ? "Choose a date." : null,
    time: !time ? "Choose a start time." : null,
    cats: picked.size === 0 ? "Pick at least one age group." : null,
  };
  const err = (k: keyof typeof errors) => (touched ? errors[k] : null);
  const toggle = (k: string) => setPicked((p) => { const n = new Set(p); if (n.has(k)) n.delete(k); else n.add(k); return n; });

  return (
    <Dialog
      title={item ? "Edit schedule slot" : "Add to schedule"}
      description="Everyone will see this on the schedule."
      onClose={onClose}
      onSubmit={(e) => {
        e.preventDefault();
        setTouched(true);
        if (Object.values(errors).some(Boolean)) return;
        toast(item ? "Schedule updated" : `${eventName} ${round.toLowerCase()} added to the schedule`);
        onClose();
      }}
      footer={<><Button type="button" onClick={onClose}>Cancel</Button><Button type="submit" variant="primary">{item ? "Save changes" : "Add to schedule"}</Button></>}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Event" error={err("event")}>
          <Select value={eventName} onChange={(e) => { setEventName(e.target.value); setPicked(new Set()); }} className="w-full">
            <option value="">Select event…</option>
            {names.map((n) => <option key={n}>{n}</option>)}
          </Select>
        </Field>
        <Field label="Round">
          <Select value={round} onChange={(e) => setRound(e.target.value)} className="w-full">
            <option>Heats</option>
            <option>Semi-final</option>
            <option>Final</option>
          </Select>
        </Field>
        <Field label="Date" error={err("date")}>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full" />
        </Field>
        <Field label="Start time" error={err("time")}>
          <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-full" />
        </Field>
        <Field label="Venue" className="sm:col-span-2">
          <Input value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="e.g. Main track" className="w-full" />
        </Field>
      </div>

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-medium text-fg">Age groups in this slot</span>
          {available.length > 0 && (
            <div className="flex gap-3 text-xs">
              <button type="button" className="text-accent hover:underline" onClick={() => setPicked(new Set(available.map(key)))}>Select all</button>
              <button type="button" className="text-fg-muted hover:underline" onClick={() => setPicked(new Set())}>Clear</button>
            </div>
          )}
        </div>
        {!eventName ? (
          <p className="rounded-lg bg-muted p-3 text-sm text-fg-muted">Choose an event first.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {available.map((c) => {
              const on = picked.has(key(c));
              return (
                <button
                  type="button"
                  key={key(c)}
                  onClick={() => toggle(key(c))}
                  aria-pressed={on}
                  className={on ? "rounded-md border border-accent bg-accent-soft px-2 py-1 text-xs font-medium text-accent" : "rounded-md border border-border px-2 py-1 text-xs text-fg-muted hover:bg-muted"}
                >
                  {catLabel(c)}
                </button>
              );
            })}
          </div>
        )}
        {err("cats") && <p className="mt-1 text-xs text-red-600">{err("cats")}</p>}
      </div>
    </Dialog>
  );
}

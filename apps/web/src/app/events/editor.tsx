"use client";

import { useEffect, useState } from "react";
import { AGE_GROUPS, type EventType, type Gender } from "@hss/shared";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/misc";
import { cn } from "@/lib/utils";

const GENDERS: { id: Gender; label: string }[] = [
  { id: "boys", label: "Boys" },
  { id: "girls", label: "Girls" },
];
const k = (ageGroup: string, gender: Gender) => `${ageGroup}:${gender}`;

/** One event (e.g. "100m") offered in several age group × gender categories. */
export interface EventDefinition {
  name: string;
  type: EventType;
  categories: { ageGroup: string; gender: Gender }[];
}

/** UI only: the form validates and closes, but nothing is saved yet. */
export function EventEditor({ initial, onClose }: { initial: EventDefinition | null; onClose: () => void }) {
  const onCancel = onClose;
  const [name, setName] = useState(initial?.name ?? "");
  const [type, setType] = useState<EventType>(initial?.type ?? "track");
  const [cats, setCats] = useState<Set<string>>(new Set(initial?.categories.map((c) => k(c.ageGroup, c.gender)) ?? []));
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  const toggle = (keys: string[], on?: boolean) =>
    setCats((prev) => {
      const next = new Set(prev);
      const turnOn = on ?? !keys.every((x) => next.has(x));
      keys.forEach((x) => (turnOn ? next.add(x) : next.delete(x)));
      return next;
    });

  const trimmed = name.trim();
  const nameError = !trimmed ? "Enter an event name." : null;
  const catError = cats.size === 0 ? "Select at least one age group." : null;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (nameError || catError) return;
    onClose();
  }

  const allKeys = AGE_GROUPS.flatMap((a) => GENDERS.map((g) => k(a.code, g.id)));

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 sm:items-center" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <form onSubmit={submit} className="w-full max-w-lg rounded-xl border border-border bg-card shadow-xl" role="dialog" aria-modal="true" aria-labelledby="event-editor-title">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 id="event-editor-title" className="text-[15px] font-semibold text-fg">{initial ? `Edit ${initial.name}` : "New event"}</h2>
          <button type="button" onClick={onCancel} className="rounded-lg p-1 text-fg-muted hover:bg-muted" aria-label="Close"><X className="size-5" /></button>
        </div>

        <div className="space-y-5 px-5 py-5">
          <div className="grid grid-cols-[1fr_140px] gap-3">
            <label className="text-sm">
              <span className="mb-1 block text-fg-muted">Event name</span>
              <Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. 100m, Long Jump" className={cn("w-full", touched && nameError && "border-red-400")} />
              {touched && nameError && <span className="mt-1 block text-xs text-red-600">{nameError}</span>}
            </label>
            <label className="text-sm">
              <span className="mb-1 block text-fg-muted">Type</span>
              <Select value={type} onChange={(e) => setType(e.target.value as EventType)} className="w-full">
                <option value="track">Track</option>
                <option value="field">Field</option>
                <option value="relay">Relay</option>
              </Select>
            </label>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-fg">Who can compete?</span>
              <div className="flex gap-3 text-xs">
                <button type="button" className="py-1 text-accent hover:underline" onClick={() => toggle(AGE_GROUPS.map((a) => k(a.code, "boys")), true)}>All boys</button>
                <button type="button" className="py-1 text-accent hover:underline" onClick={() => toggle(AGE_GROUPS.map((a) => k(a.code, "girls")), true)}>All girls</button>
                <button type="button" className="py-1 text-accent hover:underline" onClick={() => toggle(allKeys, true)}>Everyone</button>
                <button type="button" className="py-1 text-fg-muted hover:underline" onClick={() => toggle(allKeys, false)}>Clear</button>
              </div>
            </div>
            <div className="overflow-hidden rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead className="bg-muted/60">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-medium text-fg-muted">Age group</th>
                    {GENDERS.map((g) => {
                      const keys = AGE_GROUPS.map((a) => k(a.code, g.id));
                      const all = keys.every((x) => cats.has(x));
                      return (
                        <th key={g.id} className="w-24 px-3 py-2 text-center text-xs font-medium text-fg-muted">
                          <label className="inline-flex cursor-pointer items-center gap-1.5">
                            <input type="checkbox" checked={all} onChange={() => toggle(keys)} className="size-3.5 accent-[var(--accent)]" />
                            {g.label}
                          </label>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {AGE_GROUPS.map((a) => (
                    <tr key={a.code} className="border-t border-border">
                      <td className="px-3 py-1.5">
                        <button type="button" onClick={() => toggle(GENDERS.map((g) => k(a.code, g.id)))} className="text-left">
                          <span className="font-medium text-fg">{a.label}</span>
                          <span className="ml-2 text-xs text-fg-muted">Gr {a.grades.join(", ")}</span>
                        </button>
                      </td>
                      {GENDERS.map((g) => (
                        <td key={g.id} className="px-3 py-1.5 text-center">
                          <input
                            type="checkbox"
                            aria-label={`${a.label} ${g.label}`}
                            checked={cats.has(k(a.code, g.id))}
                            onChange={() => toggle([k(a.code, g.id)])}
                            className="size-4 cursor-pointer accent-[var(--accent)]"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-fg-muted">{cats.size} categories selected. Each one gets its own entries and results.</p>
            {touched && catError && <p className="mt-1 text-xs text-red-600">{catError}</p>}
          </div>

        </div>

        <div className="flex justify-end gap-2 border-t border-border px-5 py-4">
          <Button type="button" onClick={onCancel}>Cancel</Button>
          <Button type="submit" variant="primary">{initial ? "Save changes" : "Create event"}</Button>
        </div>
      </form>
    </div>
  );
}

/** UI only: confirmation dialog for deleting an event. */
export function DeleteEventDialog({ name, categories, onClose }: { name: string; categories: number; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-sm rounded-xl border border-border bg-card p-5 shadow-xl" role="alertdialog" aria-modal="true">
        <h2 className="text-[15px] font-semibold text-fg">Delete {name}?</h2>
        <p className="mt-2 text-sm text-fg-muted">This removes all {categories} age group categories of this event, along with their entries and results.</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" className="bg-red-600 text-white" onClick={onClose}>Delete event</Button>
        </div>
      </div>
    </div>
  );
}

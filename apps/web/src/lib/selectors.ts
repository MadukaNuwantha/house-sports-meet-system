"use client";

import { useMemo } from "react";
import { HOUSES, type HouseId } from "@hss/shared";
import { useApp } from "./store";
import { CURRENT_YEAR, HISTORY, PENDING_ENTRIES, UPLOADS, eventLabel } from "./mock-data";
import { standings, type Standing } from "./points";

/** House standings for the selected year: live for the current year, archived totals otherwise. */
export function useStandings(): Standing[] {
  const { year, results, points, events } = useApp();
  return useMemo(() => {
    if (year === CURRENT_YEAR) return standings(results, events, points);
    const h = HISTORY.find((x) => x.year === year);
    if (!h) return [];
    return HOUSES.map((x) => ({ houseId: x.id as HouseId, points: h.points[x.id], firsts: 0, seconds: 0, thirds: 0 })).sort((a, b) => b.points - a.points);
  }, [year, results, points, events]);
}

export function useMeetProgress() {
  const { results, events } = useApp();
  const ids = new Set(events.map((e) => e.id));
  const done = new Set(results.map((r) => r.eventId).filter((id) => ids.has(id)));
  return { done: done.size, total: events.length, doneIds: done };
}

export interface Task {
  id: string;
  title: string;
  subtitle: string;
  due?: string;
  href: string;
  action: string;
}

export function useTasks(): Task[] {
  const { entries, results, events, isCaptain, canRecord } = useApp();
  return useMemo(() => {
    const tasks: Task[] = [];
    const doneIds = new Set(results.map((r) => r.eventId));

    if (canRecord && PENDING_ENTRIES.length)
      tasks.push({
        id: "approvals",
        title: `Approve ${PENDING_ENTRIES.length} entries from captains`,
        subtitle: `${[...new Set(PENDING_ENTRIES.map((p) => p.submittedBy))].join(", ")} entered students picked at selections`,
        href: "/entries",
        action: "Review",
      });

    const missing = events.filter((e) => !entries.some((x) => x.eventId === e.id));
    if (missing.length)
      tasks.push({
        id: "entries",
        title: `Enter competitors for ${missing.length} events`,
        subtitle: `${[...new Set(missing.map((e) => e.ageGroup))].join(", ")} · no one entered yet`,
        due: "5d",
        href: "/entries",
        action: isCaptain ? "Add entries" : "Open",
      });

    if (canRecord) {
      const awaiting = events.filter((e) => !doneIds.has(e.id));
      if (awaiting.length)
        tasks.push({ id: "results", title: `Record results for ${awaiting.length} events`, subtitle: `Next up: ${eventLabel(awaiting[0])}`, due: "7d", href: "/results", action: "Record" });
      const pendingUploads = UPLOADS.filter((u) => u.status === "pending");
      if (pendingUploads.length)
        tasks.push({ id: "uploads", title: `Review ${pendingUploads.length} digitized pages`, subtitle: "Photo uploads waiting for confirmation", href: "/digitize", action: "Review" });
    }
    return tasks;
  }, [entries, results, events, isCaptain, canRecord]);
}

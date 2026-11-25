"use client";

import { notFound } from "next/navigation";
import { ageGroupForGrade } from "@hss/shared";
import { useApp } from "@/lib/store";
import { CURRENT_YEAR, eventLabel, studentById } from "@/lib/mock-data";
import { pointsFor } from "@/lib/points";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState, PageHeader, Table } from "@/components/ui/misc";
import { HouseBadge } from "@/components/ui/house";
import { initials, ordinal } from "@/lib/utils";
import { useState } from "react";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StudentDialog } from "@/components/students/student-dialog";

export function StudentProfile({ id }: { id: string }) {
  const { eventById } = useApp();
  const { entries, results, points, houseId } = useApp();
  const [editing, setEditing] = useState(false);
  const s = studentById(id);
  if (!s) notFound();

  const myEntries = entries.filter((e) => e.studentIds.includes(id));
  const totalPts = myEntries.reduce((a, en) => {
    const r = results.find((x) => x.eventId === en.eventId && x.houseId === en.houseId && (x.studentId === id || !x.studentId));
    return a + (r ? pointsFor(r, eventById(en.eventId), points) : 0);
  }, 0);

  return (
    <>
      <PageHeader crumbs={[{ label: "Students", href: "/students" }, { label: s.fullName }]} title={s.fullName} subtitle={`Admission no. ${s.admissionNo}`} actions={s.houseId === houseId && <Button onClick={() => setEditing(true)}><Pencil className="size-4" /> Edit</Button>} />
      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Card>
          <CardBody className="pt-6">
            <div className="mb-5 flex items-center gap-4">
              <span className="flex size-14 items-center justify-center rounded-full bg-accent-soft text-lg font-semibold text-accent">{initials(s.fullName)}</span>
              <div>
                <p className="font-semibold text-fg">{s.fullName}</p>
                <HouseBadge id={s.houseId} />
              </div>
            </div>
            <dl className="space-y-3 text-sm">
              {[
                ["Grade", s.grade.length > 2 ? s.grade : `Grade ${s.grade}`],
                ["Age group", ageGroupForGrade(s.grade)],
                ["Gender", s.gender === "boys" ? "Boy" : "Girl"],
                [`Events in ${CURRENT_YEAR}`, myEntries.length],
                ["Points contributed", totalPts],
              ].map(([k, v]) => (
                <div key={k as string} className="flex justify-between border-b border-border pb-3 last:border-0">
                  <dt className="text-fg-muted">{k}</dt>
                  <dd className="font-medium text-fg">{v}</dd>
                </div>
              ))}
            </dl>
          </CardBody>
        </Card>
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader title={`Sports Meet ${CURRENT_YEAR}`} />
            {myEntries.length === 0 ? (
              <EmptyState title="Not entered in any events" />
            ) : (
              <Table>
                <thead><tr><th>Event</th><th>Place</th><th>Performance</th><th>Points</th></tr></thead>
                <tbody>
                  {myEntries.map((en) => {
                    const e = eventById(en.eventId)!;
                    const r = results.find((x) => x.eventId === en.eventId && x.houseId === en.houseId && (x.studentId === id || !x.studentId));
                    return (
                      <tr key={en.eventId}>
                        <td className="font-medium text-fg">{eventLabel(e)}</td>
                        <td>{r ? <Badge tone={r.place === 1 ? "warning" : "neutral"}>{ordinal(r.place)}</Badge> : results.some((x) => x.eventId === en.eventId) ? <span className="text-fg-subtle">Unplaced</span> : <span className="text-fg-subtle">Upcoming</span>}</td>
                        <td className="text-fg-muted">{r?.performance ?? "–"}</td>
                        <td className="text-fg-muted tabular-nums">{r ? pointsFor(r, e, points) : "–"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            )}
          </Card>
          <Card>
            <CardHeader title="Past years" />
            <EmptyState title="No earlier records yet">Results from past sports meets will appear here as old books are digitized.</EmptyState>
          </Card>
        </div>
      </div>
      {editing && <StudentDialog student={s} onClose={() => setEditing(false)} />}
    </>
  );
}

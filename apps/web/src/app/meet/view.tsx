"use client";

import { AGE_GROUPS } from "@hss/shared";
import { CalendarDays, MapPin, Trophy } from "lucide-react";
import { useApp } from "@/lib/store";
import { useMeetProgress } from "@/lib/selectors";
import { MEETS, HISTORY } from "@/lib/mock-data";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { BigNumber, EmptyState, PageHeader, Progress, Table } from "@/components/ui/misc";
import { HouseBadge } from "@/components/ui/house";

export function MeetOverview() {
  const { events } = useApp();
  const { isArchive, year, entries, canRecord } = useApp();
  const { done, total, doneIds } = useMeetProgress();
  const meet = MEETS[0];

  if (isArchive) {
    const h = HISTORY.find((x) => x.year === year);
    return (
      <>
        <PageHeader crumbs={[{ label: "Meet overview" }]} title={`Sports Meet ${year}`} subtitle="Archived meet" />
        <Card>
          <EmptyState icon={<Trophy className="size-5" />} title={h ? "Champion house" : "No meet recorded"}>
            {h && (
              <div className="flex flex-col items-center gap-3">
                <HouseBadge id={h.champion} className="text-sm" />
                <ButtonLink href={`/history/${year}`}>View full {year} archive</ButtonLink>
              </div>
            )}
          </EmptyState>
        </Card>
      </>
    );
  }

  const entered = new Set(entries.map((e) => e.eventId)).size;

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Sports meet" }, { label: "Overview" }]}
        title={`Sports Meet ${meet.year}`}
        subtitle={
          <span className="flex flex-wrap items-center gap-4 text-sm">
            <span className="flex items-center gap-1.5"><CalendarDays className="size-4" /> {new Date(meet.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</span>
            <span className="flex items-center gap-1.5"><MapPin className="size-4" /> {meet.venue}</span>
            <Badge tone="live">Live</Badge>
          </span>
        }
        actions={canRecord && <ButtonLink href="/results" variant="primary">Record results</ButtonLink>}
      />

      <div className="mb-6 grid gap-6 sm:grid-cols-3">
        <Card><CardHeader title="Events completed" /><CardBody><BigNumber value={done} unit={`/ ${total}`} /><Progress className="mt-3" value={(done / total) * 100} /></CardBody></Card>
        <Card><CardHeader title="Our entries" /><CardBody><BigNumber value={entered} unit={`/ ${total} events`} /><Progress className="mt-3" value={(entered / total) * 100} /></CardBody></Card>
        <Card><CardHeader title="Age groups" /><CardBody><BigNumber value={AGE_GROUPS.length} unit="U11 – U20" /></CardBody></Card>
      </div>

      <Card>
        <CardHeader title="Progress by age group" action={<ButtonLink href="/events">All events</ButtonLink>} />
        <Table>
          <thead>
            <tr><th>Age group</th><th>Grades</th><th>Events</th><th className="w-1/3">Completed</th><th></th></tr>
          </thead>
          <tbody>
            {AGE_GROUPS.map((ag) => {
              const evs = events.filter((e) => e.ageGroup === ag.code);
              const d = evs.filter((e) => doneIds.has(e.id)).length;
              return (
                <tr key={ag.code}>
                  <td className="font-medium text-fg">{ag.label}</td>
                  <td className="text-fg-muted">{ag.grades.map((g) => (g.length > 2 ? g : `Grade ${g}`)).join(", ")}</td>
                  <td className="text-fg-muted tabular-nums">{evs.length}</td>
                  <td><div className="flex items-center gap-3"><Progress value={(d / evs.length) * 100} /><span className="w-12 text-xs text-fg-muted tabular-nums">{d}/{evs.length}</span></div></td>
                  <td className="text-right">{d === evs.length ? <Badge tone="success">Done</Badge> : d === 0 ? <Badge>Not started</Badge> : <Badge tone="accent">In progress</Badge>}</td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Card>
    </>
  );
}

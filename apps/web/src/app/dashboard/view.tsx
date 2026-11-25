"use client";

import Link from "next/link";
import { CircleCheck, ClipboardList, Medal, ScanLine, UserRoundCheck } from "lucide-react";
import { HOUSES } from "@hss/shared";
import { useApp } from "@/lib/store";
import { useMeetProgress, useStandings, useTasks, type Task } from "@/lib/selectors";
import { MEETS, OFFICIALS, eventLabel, studentById, CURRENT_YEAR } from "@/lib/mock-data";
import { pointsFor } from "@/lib/points";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Button, ButtonLink } from "@/components/ui/button";
import { BigNumber, DateBadge, PageHeader, Progress } from "@/components/ui/misc";
import { HouseBadge, HouseCrest, HouseDot, house, useHouseName } from "@/components/ui/house";
import { ordinal } from "@/lib/utils";
import { useNow } from "@/lib/use-now";

function greeting(now: Date | null) {
  if (!now) return "Welcome";
  const h = now.getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

const taskIcon = (t: Task) => (t.id.startsWith("entries") ? ClipboardList : t.id === "results" ? Medal : t.id === "approvals" ? UserRoundCheck : ScanLine);

export function Dashboard() {
  const { events, eventById } = useApp();
  const { user, houseId, year, results, points, isArchive } = useApp();
  const houseName = useHouseName();
  const tasks = useTasks();
  const table = useStandings();
  const progress = useMeetProgress();
  const meet = MEETS[0];
  const max = Math.max(1, ...table.map((s) => s.points));
  const now = useNow();
  const displayName = user.name.replace(/\s([A-Z]\.\s)+/, " ");
  const recent = [...new Set(results.filter((r) => r.place === 1 && r.houseId === houseId).map((r) => r.eventId))].slice(-5).reverse();
  const today = now?.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) ?? "\u00a0";

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Dashboard" }]}
        title={`${greeting(now)}, ${displayName}`}
        subtitle={
          <>
            {today}
            <div className="text-sm">{user.title}</div>
          </>
        }
        actions={
          tasks.length > 0 && (
            <Button variant="outline" className="h-8 text-[13px]" onClick={() => document.getElementById("needs-you")?.scrollIntoView({ behavior: "smooth", block: "center" })}>
              {tasks.length} waiting on you
            </Button>
          )
        }
      />

      <Card className="mb-6 scroll-mt-24" id="needs-you">
        <CardHeader title="Needs you" count={tasks.length} />
        <div className="px-3 pb-3">
          {tasks.length === 0 && (
            <div className="flex items-center gap-3 px-2 py-4 text-sm text-fg-muted">
              <CircleCheck className="size-5 text-emerald-500" /> You&apos;re all caught up.
            </div>
          )}
          {tasks.map((t, i) => {
            const Icon = taskIcon(t);
            return (
              <div key={t.id} className={`flex items-center gap-4 px-2 py-3 ${i ? "border-t border-border" : ""}`}>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  <Icon className="size-[18px]" strokeWidth={1.75} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-medium text-fg">{t.title}</p>
                  <p className="truncate text-sm text-fg-muted">{t.subtitle}</p>
                </div>
                {t.due && <span className="hidden text-sm text-fg-subtle sm:inline">{t.due}</span>}
                <ButtonLink href={t.href} variant="outline">
                  {t.action}
                </ButtonLink>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
        <div className="flex flex-col gap-6">
            <Card>
              <CardHeader title="My house" action={<HouseBadge id={houseId} />} />
              <CardBody>
                <div className="mb-4 flex items-center gap-3">
                  <HouseCrest id={houseId} size={48} />
                  <div>
                    <p className="text-lg font-semibold text-fg">{houseName(houseId)} House</p>
                    <p className="text-sm text-fg-muted">
                      {ordinal(table.findIndex((s) => s.houseId === houseId) + 1)} place · {table.find((s) => s.houseId === houseId)?.points ?? 0} pts
                      {!isArchive && ` · ${progress.done}/${progress.total} events done`}
                    </p>
                  </div>
                </div>
                <dl className="grid grid-cols-2 gap-3 text-sm">
                  {Object.entries({
                    "House mistress": OFFICIALS[year][houseId].mistress,
                    "Captain (boys)": OFFICIALS[year][houseId].captainBoys,
                    "Captain (girls)": OFFICIALS[year][houseId].captainGirls,
                    "Vice captain": OFFICIALS[year][houseId].viceCaptain,
                  }).map(([k, v]) => (
                    <div key={k} className="rounded-lg bg-muted px-3 py-2">
                      <dt className="text-xs text-fg-muted">{k}</dt>
                      <dd className="font-medium text-fg">{v}</dd>
                    </div>
                  ))}
                </dl>
              </CardBody>
            </Card>

          <Card>
            <CardHeader title="Our recent wins" action={<Link href="/results" className="text-sm text-accent hover:underline">All results</Link>} />
            <div className="px-5 pb-4">
              {isArchive || recent.length === 0 ? (
                <p className="pb-2 text-sm text-fg-muted">No results to show for {year}.</p>
              ) : (
                recent.map((id) => {
                  const e = eventById(id)!;
                  const r = results.find((x) => x.eventId === id && x.place === 1)!;
                  return (
                    <div key={id} className="flex items-center gap-3 border-b border-border py-3 last:border-0">
                      <Medal className="size-5 shrink-0 text-amber-500" strokeWidth={1.75} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] font-medium text-fg">{eventLabel(e)}</p>
                        <p className="truncate text-sm text-fg-muted">
                          {studentById(r.studentId)?.fullName ?? "House team"} · {r.performance}
                        </p>
                      </div>
                      <HouseBadge id={r.houseId} />
                      <span className="w-12 text-right text-sm text-fg-muted tabular-nums">+{pointsFor(r, e, points)}</span>
                    </div>
                  );
                })
              )}
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader title="House standings" action={<ButtonLink href="/leaderboard" variant="primary" className="h-8">Standings</ButtonLink>} />
            <div className="px-5 pb-4">
              {table.map((s, i) => (
                <div key={s.houseId} className="border-b border-border py-3 last:border-0">
                  <div className="flex items-center gap-3">
                    <span className="w-5 text-sm text-fg-subtle tabular-nums">{i + 1}</span>
                    <HouseDot id={s.houseId} />
                    <div className="flex-1">
                      <p className="text-[15px] font-medium text-fg">{houseName(s.houseId)}</p>
                      {!isArchive && (
                        <p className="text-xs text-fg-muted">
                          {s.firsts} gold · {s.seconds} silver · {s.thirds} bronze
                        </p>
                      )}
                    </div>
                    <BigNumber value={s.points} unit="pts" />
                  </div>
                  <Progress value={(s.points / max) * 100} color={house(s.houseId).colour} className="mt-2 ml-8 w-auto" />
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="Upcoming" action={<Link href="/schedule" className="text-sm text-accent hover:underline">Full schedule</Link>} />
            <div className="px-5 pb-4">
              {[
                { date: "2026-11-18", title: "Entries close", sub: "House teachers submit final entries" },
                { date: meet.date, title: `Sports Meet ${CURRENT_YEAR} · Finals day`, sub: `${meet.venue} · ${events.length - progress.done} events remaining` },
                { date: "2026-11-28", title: "Prize giving", sub: "Certificates and house trophy" },
              ].map((u) => (
                <div key={u.title} className="flex items-center gap-3 border-b border-border py-3 last:border-0">
                  <DateBadge date={u.date} />
                  <div>
                    <p className="text-[15px] font-medium text-fg">{u.title}</p>
                    <p className="text-sm text-fg-muted">{u.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
      <p className="mt-8 text-center text-xs text-fg-subtle">
        Demo data · points use a placeholder scheme ({points.places.join("/")}, relays ×{points.relayMultiplier}) until the real one is set in Settings · {HOUSES.length} houses
      </p>
    </>
  );
}

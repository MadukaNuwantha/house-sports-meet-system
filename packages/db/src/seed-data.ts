import { count } from "drizzle-orm";
import type { PgDatabase } from "drizzle-orm/pg-core";
import type { PostgresJsQueryResultHKT } from "drizzle-orm/postgres-js";
import { AGE_GROUPS, DEFAULT_HOUSE_ROLES, GRADES, HOUSES } from "@hss/shared";
import * as s from "./schema";

/** Any Drizzle PostgreSQL database (postgres-js in the app, PGlite in tests). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyDb = PgDatabase<any, typeof s>;
export type { PostgresJsQueryResultHKT };

const OUR_HOUSE = "oswald";
const ROLE_TYPES = [
  { key: "house_mistress", label: "House mistress", kind: "staff" as const },
  { key: "captain_boys", label: "Captain (boys)", kind: "student" as const },
  { key: "captain_girls", label: "Captain (girls)", kind: "student" as const },
  { key: "vice_captain", label: "Vice captain", kind: "student" as const },
];

export interface FirstRun {
  houseName: string;
  schoolName: string;
  year: number;
  /** The one person who can sign in on day one; everyone else is added through Users. */
  inChargeEmail?: string;
  inChargeName?: string;
  /** Years to create age-group mappings for (defaults to just `year`). */
  years?: number[];
}

/** Everything a real deployment needs on day one. Safe to run twice. */
export async function seedReference(db: AnyDb, cfg: FirstRun) {
  const years = [...new Set([cfg.year, ...(cfg.years ?? [])])];
  await db.insert(s.houses).values(HOUSES.map((h) => ({ id: h.id, name: h.name, colour: h.colour, isOurs: h.id === OUR_HOUSE }))).onConflictDoNothing();
  await db.insert(s.houseProfile).values({ id: 1, houseName: cfg.houseName, schoolName: cfg.schoolName }).onConflictDoNothing();
  await db.insert(s.grades).values(GRADES.map((g, i) => ({ code: g, label: g === "Post O-Level" ? g : `Grade ${g}`, sortOrder: i }))).onConflictDoNothing();
  await db.insert(s.ageGroups).values(AGE_GROUPS.map((a, i) => ({ code: a.code, label: a.label, sortOrder: i }))).onConflictDoNothing();
  await db.insert(s.academicYears).values(years.map((year) => ({ year, isCurrent: year === cfg.year }))).onConflictDoNothing();
  await db
    .insert(s.ageGroupGrades)
    .values(years.flatMap((year) => AGE_GROUPS.flatMap((a) => a.grades.map((g) => ({ year, gradeCode: g, ageGroupCode: a.code })))))
    .onConflictDoNothing();
  await db.insert(s.houseRoleTypes).values(ROLE_TYPES).onConflictDoNothing();
  // Placeholder points scheme until the school decides (open decision 1).
  await db.insert(s.pointsRules).values([{ place: 1, points: 5 }, { place: 2, points: 3 }, { place: 3, points: 1 }]).onConflictDoNothing();
  await db.insert(s.settings).values({ key: "relay_multiplier", value: 2 }).onConflictDoNothing();
  if (cfg.inChargeEmail)
    await db.insert(s.users).values({ email: cfg.inChargeEmail.trim().toLowerCase(), name: cfg.inChargeName ?? "House in-charge", role: "house_incharge", status: "invited" }).onConflictDoNothing();
  void DEFAULT_HOUSE_ROLES;
}

/** "12.81s", "5.42m" or "2:18.00" → a number for sorting and records. */
function perfValue(text?: string): string | null {
  if (!text) return null;
  const m = text.match(/^(?:(\d+):)?(\d+(?:\.\d+)?)/);
  if (!m) return null;
  return String((m[1] ? Number(m[1]) * 60 : 0) + Number(m[2]));
}

/** Demo data for development: the same data the browser demo shows. Run after seedReference. */
export async function seedDemo(db: AnyDb) {
  // Loaded lazily so production never pulls the web app's demo data.
  const mock = await import("../../../apps/web/src/lib/mock-data");
  const ordered = <T extends { gender: string }>(rows: T[]) => rows;

  const yearRows = mock.YEARS.map((year) => ({ year, isCurrent: false }));
  await db.insert(s.academicYears).values(yearRows).onConflictDoNothing();
  await db
    .insert(s.ageGroupGrades)
    .values(mock.YEARS.flatMap((year) => AGE_GROUPS.flatMap((a) => a.grades.map((g) => ({ year, gradeCode: g, ageGroupCode: a.code })))))
    .onConflictDoNothing();

  // People
  const studentIds = new Map<string, number>();
  for (const st of ordered(mock.OUR_STUDENTS.map((x) => ({ ...x })))) {
    const [row] = await db
      .insert(s.students)
      .values({ admissionNo: st.admissionNo, fullName: st.fullName, gender: st.gender })
      .onConflictDoUpdate({ target: s.students.admissionNo, set: { fullName: st.fullName } })
      .returning({ id: s.students.id });
    studentIds.set(st.id, row.id);
    await db.insert(s.studentYears).values({ studentId: row.id, year: mock.CURRENT_YEAR, gradeCode: st.grade }).onConflictDoNothing();
  }
  for (const a of mock.ACCOUNTS)
    await db
      .insert(s.users)
      .values({ email: a.email.toLowerCase(), name: a.name, role: a.role, position: a.position ?? null, status: a.status, lastSignInAt: a.lastSignIn ? new Date(a.lastSignIn) : null })
      .onConflictDoNothing();

  // Meet, events, schedule
  const m = mock.MEETS[0];
  const [meet] = await db.insert(s.meets).values({ year: m.year, date: m.date, venue: m.venue, status: m.status }).onConflictDoUpdate({ target: s.meets.year, set: { venue: m.venue } }).returning({ id: s.meets.id });
  const defIds = new Map<string, number>();
  const defFor = async (name: string, type: "track" | "field" | "relay") => {
    const cached = defIds.get(name);
    if (cached) return cached;
    const [d] = await db.insert(s.eventDefs).values({ name, type }).onConflictDoUpdate({ target: s.eventDefs.name, set: { type } }).returning({ id: s.eventDefs.id });
    defIds.set(name, d.id);
    return d.id;
  };
  const eventIds = new Map<string, number>();
  const eventKey = (name: string, ag: string, g: string) => `${name}|${ag}|${g}`;
  for (const e of mock.INITIAL_EVENTS) {
    const eventDefId = await defFor(e.name, e.type);
    const [row] = await db
      .insert(s.events)
      .values({ meetId: meet.id, eventDefId, ageGroupCode: e.ageGroup, gender: e.gender, status: e.status })
      .onConflictDoUpdate({ target: [s.events.meetId, s.events.eventDefId, s.events.ageGroupCode, s.events.gender], set: { status: e.status } })
      .returning({ id: s.events.id });
    eventIds.set(e.id, row.id);
    eventIds.set(eventKey(e.name, e.ageGroup, e.gender), row.id);
  }
  const ROUND = { Heats: "heats", "Semi-final": "semi", Final: "final" } as const;
  const [{ c: scheduled }] = await db.select({ c: count() }).from(s.scheduleItems);
  for (const sc of scheduled ? [] : mock.SCHEDULE) {
    const [item] = await db.insert(s.scheduleItems).values({ meetId: meet.id, date: sc.date, startTime: sc.time, round: ROUND[sc.round], venue: sc.venue }).returning({ id: s.scheduleItems.id });
    const links = sc.categories.map((c) => eventIds.get(eventKey(sc.eventName, c.ageGroup, c.gender))).filter((x): x is number => !!x);
    if (links.length) await db.insert(s.scheduleItemEvents).values(links.map((eventId) => ({ scheduleItemId: item.id, eventId }))).onConflictDoNothing();
  }

  // Entries (ours only) and results (all three houses)
  for (const en of mock.INITIAL_ENTRIES) {
    const eventId = eventIds.get(en.eventId);
    if (!eventId) continue;
    const rows = en.studentIds.flatMap((sid, i) => (studentIds.has(sid) ? [{ eventId, studentId: studentIds.get(sid)!, slot: i + 1, state: "approved" as const }] : []));
    if (rows.length) await db.insert(s.entries).values(rows).onConflictDoNothing();
  }
  for (const r of mock.INITIAL_RESULTS) {
    const eventId = eventIds.get(r.eventId);
    if (!eventId) continue;
    await db
      .insert(s.results)
      .values({ eventId, houseId: r.houseId, place: r.place, studentId: r.studentId ? (studentIds.get(r.studentId) ?? null) : null, performanceText: r.performance ?? null, performanceValue: perfValue(r.performance) })
      .onConflictDoNothing();
  }

  // History
  for (const y of mock.YEARS) {
    const o = mock.OFFICIALS[y][OUR_HOUSE];
    await db
      .insert(s.houseOfficials)
      .values([
        { year: y, roleKey: "house_mistress", displayName: o.mistress },
        { year: y, roleKey: "captain_boys", displayName: o.captainBoys },
        { year: y, roleKey: "captain_girls", displayName: o.captainGirls },
        { year: y, roleKey: "vice_captain", displayName: o.viceCaptain },
      ])
      .onConflictDoNothing();
  }
  for (const h of mock.HISTORY) {
    const table = Object.entries(h.points).sort((a, b) => b[1] - a[1]);
    await db
      .insert(s.yearSummaries)
      .values(table.map(([houseId, points], i) => ({ year: h.year, houseId, points, position: i + 1, source: h.digitized ? ("digitized" as const) : ("manual" as const) })))
      .onConflictDoNothing();
  }
  const [{ c: recorded }] = await db.select({ c: count() }).from(s.records);
  for (const rec of recorded ? [] : mock.RECORDS) {
    const type = rec.event.includes("Relay") ? "relay" : ["Long Jump", "High Jump", "Shot Put"].includes(rec.event) ? "field" : "track";
    await db.insert(s.records).values({ eventDefId: await defFor(rec.event, type), ageGroupCode: rec.ageGroup, gender: rec.gender, performanceText: rec.performance, performanceValue: perfValue(rec.performance), holderName: rec.holder, year: rec.year });
  }

  // Settings from the demo (points scheme)
  await db.insert(s.settings).values({ key: "relay_multiplier", value: mock.DEFAULT_POINTS.relayMultiplier }).onConflictDoUpdate({ target: s.settings.key, set: { value: mock.DEFAULT_POINTS.relayMultiplier } });
  await db.insert(s.academicYears).values({ year: mock.CURRENT_YEAR, isCurrent: true }).onConflictDoNothing();
}

/**
 * Demo data for the frontend-first phase. Replaced by the API in the backend phase.
 * Names are generated, not real students.
 */
import {
  AGE_GROUPS,
  HOUSES,
  type Entry,
  type EventType,
  type Gender,
  type HouseId,
  type PointsScheme,
  type Result,
  type SportsEvent,
  type SportsMeet,
  type Student,
} from "@hss/shared";

/** The house this system belongs to. Other houses only appear in results and standings. */
export const OUR_HOUSE: HouseId = "oswald";

export const CURRENT_YEAR = 2026;
export const YEARS = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019];

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}
const rand = rng(42);
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)];

const BOY = ["Kavindu", "Sahan", "Dineth", "Ravindu", "Pasindu", "Nethmin", "Akila", "Tharindu", "Yasiru", "Chamod", "Isuru", "Lahiru", "Minuka", "Senuk", "Hasith", "Dulaj"];
const GIRL = ["Sanduni", "Nethmi", "Hiruni", "Dilini", "Tharushi", "Kavya", "Senuri", "Imasha", "Nadeesha", "Methmi", "Ishara", "Sachini", "Dinithi", "Vihanga", "Amaya", "Rashmi"];
const LAST = ["Perera", "Fernando", "Silva", "Jayasinghe", "Wickramasinghe", "Gunawardena", "Bandara", "Samarasinghe", "Dissanayake", "Herath", "Senanayake", "Weerasinghe", "Mendis", "Karunaratne", "Abeysekera", "Ranasinghe"];
const TEACHER = ["Mrs. N. Perera", "Mrs. S. Fernando", "Mrs. K. Jayasinghe", "Mrs. D. Silva", "Mrs. R. Herath", "Mrs. P. Mendis", "Mrs. T. Bandara", "Mrs. A. Gunawardena", "Mrs. M. Dissanayake"];

export const AGE_NUM = (code: string) => parseInt(code.slice(1), 10);

// ---------- Students ----------
export const STUDENTS: Student[] = [];
{
  let n = 1;
  for (const h of HOUSES)
    for (const ag of AGE_GROUPS)
      for (const g of ["boys", "girls"] as Gender[])
        for (let i = 0; i < 4; i++) {
          STUDENTS.push({
            id: `s${n}`,
            admissionNo: String(14000 + n * 7),
            fullName: `${pick(g === "boys" ? BOY : GIRL)} ${pick(LAST)}`,
            gender: g,
            houseId: h.id,
            grade: ag.grades[i % ag.grades.length],
          });
          n++;
        }
}
export const studentById = (id?: string) => STUDENTS.find((s) => s.id === id && s.houseId === OUR_HOUSE);
/** Our house's competitors. */
export const OUR_STUDENTS = STUDENTS.filter((s) => s.houseId === OUR_HOUSE);

// ---------- Current meet ----------
export const MEETS: SportsMeet[] = [
  { id: "m2026", year: 2026, date: "2026-11-21", venue: "College Grounds", status: "live" },
];

export const TEMPLATES: { name: string; type: EventType; minAge: number }[] = [
  { name: "100m", type: "track", minAge: 11 },
  { name: "200m", type: "track", minAge: 11 },
  { name: "400m", type: "track", minAge: 13 },
  { name: "800m", type: "track", minAge: 15 },
  { name: "Long Jump", type: "field", minAge: 11 },
  { name: "High Jump", type: "field", minAge: 13 },
  { name: "Shot Put", type: "field", minAge: 14 },
  { name: "4 × 100m Relay", type: "relay", minAge: 11 },
];

export const INITIAL_EVENTS: SportsEvent[] = [];
{
  let n = 1;
  for (const ag of AGE_GROUPS)
    for (const g of ["boys", "girls"] as Gender[])
      for (const t of TEMPLATES)
        if (AGE_NUM(ag.code) >= t.minAge)
          INITIAL_EVENTS.push({ id: `e${n++}`, meetId: "m2026", name: t.name, ageGroup: ag.code, gender: g, type: t.type, status: "scheduled" });
}
export const eventLabel = (e: SportsEvent) => `${e.name} · ${e.ageGroup} ${e.gender === "boys" ? "Boys" : "Girls"}`;

export function eligibleStudents(e: SportsEvent, houseId: HouseId) {
  const ag = AGE_GROUPS.find((a) => a.code === e.ageGroup)!;
  return STUDENTS.filter((s) => s.houseId === houseId && s.gender === e.gender && ag.grades.includes(s.grade));
}

// Entries: our house hasn't finished U14 yet (to demo "Needs you").
const ALL_ENTRIES: Entry[] = [];
INITIAL_EVENTS.forEach((e, i) => {
  for (const h of HOUSES) {
    if (h.id === OUR_HOUSE && e.ageGroup === "U14") continue;
    const pool = eligibleStudents(e, h.id);
    const studentIds = e.type === "relay" ? pool.slice(0, 4).map((s) => s.id) : [pool[i % pool.length].id];
    ALL_ENTRIES.push({ eventId: e.id, houseId: h.id, studentIds });
  }
});

function performance(e: SportsEvent, place: number) {
  const base: Record<string, number> = { "100m": 12.4, "200m": 25.8, "400m": 58.9, "800m": 138, "Long Jump": 5.4, "High Jump": 1.52, "Shot Put": 10.2, "4 × 100m Relay": 50.1 };
  const b = base[e.name] * (1 + (20 - AGE_NUM(e.ageGroup)) * 0.02);
  if (e.type === "field") return `${(b * (1 - place * 0.04)).toFixed(2)}m`;
  const t = b * (1 + place * 0.015);
  return t >= 60 ? `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, "0")}` : `${t.toFixed(2)}s`;
}

/** Our house's entries. */
export const INITIAL_ENTRIES: Entry[] = ALL_ENTRIES.filter((e) => e.houseId === OUR_HOUSE);

// Results: roughly 60% of events are finished (meet is "live").
export const INITIAL_RESULTS: Result[] = [];
INITIAL_EVENTS.forEach((e) => {
  if (rand() > 0.6 || e.ageGroup === "U14") return;
  const order = [...HOUSES.map((h) => h.id)].sort(() => rand() - 0.5);
  order.forEach((houseId, idx) => {
    const entry = ALL_ENTRIES.find((x) => x.eventId === e.id && x.houseId === houseId);
    INITIAL_RESULTS.push({
      eventId: e.id,
      place: idx + 1,
      houseId,
      // We only know the names of our own competitors.
      studentId: e.type === "relay" || houseId !== OUR_HOUSE ? undefined : entry?.studentIds[0],
      performance: performance(e, idx + 1),
    });
  });
});

/** Placeholder until the school's real points scheme is provided (editable in Settings). */
export const DEFAULT_POINTS: PointsScheme = { places: [5, 3, 1], relayMultiplier: 2 };

// ---------- House officials by year ----------
export interface HouseOfficials {
  mistress: string;
  captainBoys: string;
  captainGirls: string;
  viceCaptain: string;
}
export const OFFICIALS: Record<number, Record<HouseId, HouseOfficials>> = {};
YEARS.forEach((y, yi) => {
  OFFICIALS[y] = {} as Record<HouseId, HouseOfficials>;
  HOUSES.forEach((h, hi) => {
    OFFICIALS[y][h.id] = {
      mistress: TEACHER[(hi * 3 + Math.floor(yi / 3)) % TEACHER.length],
      captainBoys: `${pick(BOY)} ${pick(LAST)}`,
      captainGirls: `${pick(GIRL)} ${pick(LAST)}`,
      viceCaptain: `${pick([...BOY, ...GIRL])} ${pick(LAST)}`,
    };
  });
});

// ---------- History (past meets) ----------
export interface YearSummary {
  year: number;
  date: string;
  venue: string;
  points: Record<HouseId, number>;
  champion: HouseId;
  digitized: boolean;
}
export const HISTORY: YearSummary[] = YEARS.filter((y) => y < CURRENT_YEAR).map((year, i) => {
  const points = Object.fromEntries(HOUSES.map((h) => [h.id, 260 + Math.floor(rand() * 160)])) as Record<HouseId, number>;
  const champion = (Object.entries(points).sort((a, b) => b[1] - a[1])[0][0]) as HouseId;
  return { year, date: `${year}-11-${10 + (i % 15)}`, venue: "College Grounds", points, champion, digitized: i < 2 };
});

// ---------- Meet records ----------
export const RECORDS = [
  { event: "100m", ageGroup: "U20", gender: "boys" as Gender, performance: "10.92s", holder: "Sahan Perera", year: 2023 },
  { event: "400m", ageGroup: "U16", gender: "girls" as Gender, performance: "59.70s", holder: "Hiruni Bandara", year: 2019 },
  { event: "Shot Put", ageGroup: "U20", gender: "boys" as Gender, performance: "14.85m", holder: "Isuru Dissanayake", year: 2024 },
  { event: "Long Jump", ageGroup: "U14", gender: "girls" as Gender, performance: "4.88m", holder: "Methmi Herath", year: 2025 },
  { event: "200m", ageGroup: "U18", gender: "girls" as Gender, performance: "26.10s", holder: "Dinithi Perera", year: 2022 },
  { event: "4 × 100m Relay", ageGroup: "U16", gender: "boys" as Gender, performance: "47.95s", holder: "House team", year: 2021 },
]

// ---------- Digitize queue ----------
export const UPLOADS = [
  { id: "u1", title: "2019 results book, page 4", uploadedBy: OFFICIALS[CURRENT_YEAR][OUR_HOUSE].mistress, kind: "Results", status: "pending" as const, rows: 9, uncertain: 2 },
  { id: "u2", title: "2019 results book, page 5", uploadedBy: "Mr. K. Fernando", kind: "Results", status: "pending" as const, rows: 11, uncertain: 1 },
  { id: "u3", title: "2020 house list", uploadedBy: OFFICIALS[CURRENT_YEAR][OUR_HOUSE].mistress, kind: "House list", status: "pending" as const, rows: 24, uncertain: 4 },
  { id: "u4", title: "2024 results book, page 1", uploadedBy: "Mr. K. Fernando", kind: "Results", status: "confirmed" as const, rows: 12, uncertain: 0 },
]

// ---------- Demo users ----------
// ---------- Demo user accounts (signed in with Google) ----------
export type AccountRole = "house_incharge" | "house_teacher" | "student_captain";
export interface Account {
  id: string;
  name: string;
  email: string;
  role: AccountRole;
  /** Student captains only, e.g. "Sports Captain (Girls)". */
  position?: string;
  /** "invited" = added but hasn't signed in yet. */
  status: "active" | "invited";
  lastSignIn?: string;
  addedBy: string;
}

export const ROLE_LABEL: Record<AccountRole, string> = {
  house_incharge: "House in-charge",
  house_teacher: "House teacher",
  student_captain: "Student captain",
};

export const CAPTAIN_POSITIONS = [
  "House Captain (Boys)",
  "House Captain (Girls)",
  "Vice Captain",
  "Sports Captain (Boys)",
  "Sports Captain (Girls)",
] as const;

/** What to show as someone's role: the captain position, or the role name. */
export const roleTitle = (a: { role: AccountRole; position?: string }) => a.position ?? ROLE_LABEL[a.role];

const demoEmail = (name: string) =>
  `${name.replace(/^(Mr|Mrs|Ms)\.\s*/, "").toLowerCase().split(/[.\s]+/).filter(Boolean).join(".")}.demo@gmail.com`;

const IC = OFFICIALS[CURRENT_YEAR][OUR_HOUSE];

export const ACCOUNTS: Account[] = [
  { id: "ic", name: IC.mistress, email: demoEmail(IC.mistress), role: "house_incharge", status: "active", lastSignIn: "2026-11-14", addedBy: "System setup" },
  { id: "t1", name: "Mr. K. Fernando", email: demoEmail("Mr. K. Fernando"), role: "house_teacher", status: "active", lastSignIn: "2026-11-12", addedBy: IC.mistress },
  { id: "t2", name: "Ms. H. Kumari", email: demoEmail("Ms. H. Kumari"), role: "house_teacher", status: "invited", addedBy: IC.mistress },
  { id: "cb", name: IC.captainBoys, email: demoEmail(IC.captainBoys), role: "student_captain", position: "House Captain (Boys)", status: "active", lastSignIn: "2026-11-11", addedBy: IC.mistress },
  { id: "cg", name: IC.captainGirls, email: demoEmail(IC.captainGirls), role: "student_captain", position: "House Captain (Girls)", status: "invited", addedBy: IC.mistress },
  { id: "sg", name: "Tharushi Mendis", email: demoEmail("Tharushi Mendis"), role: "student_captain", position: "Sports Captain (Girls)", status: "active", lastSignIn: "2026-11-13", addedBy: IC.mistress },
];
export const accountById = (id: string) => ACCOUNTS.find((a) => a.id === id);

// ---------- Meet schedule (published by the house in-charge) ----------
export interface ScheduleItem {
  id: string;
  date: string;
  time: string;
  eventName: string;
  round: "Heats" | "Semi-final" | "Final";
  categories: { ageGroup: string; gender: Gender }[];
  venue: string;
}

const cats = (groups: string[], genders: Gender[] = ["boys", "girls"]) => groups.flatMap((ageGroup) => genders.map((gender) => ({ ageGroup, gender })));

export const SCHEDULE: ScheduleItem[] = [
  { id: "sc1", date: "2026-11-13", time: "08:00", eventName: "100m", round: "Heats", categories: cats(["U11", "U12", "U13", "U14"]), venue: "Main track" },
  { id: "sc2", date: "2026-11-13", time: "09:30", eventName: "200m", round: "Heats", categories: cats(["U11", "U12", "U13", "U14"]), venue: "Main track" },
  { id: "sc3", date: "2026-11-13", time: "11:00", eventName: "Long Jump", round: "Heats", categories: cats(["U11", "U12", "U13"]), venue: "Jumping pit" },
  { id: "sc4", date: "2026-11-16", time: "08:00", eventName: "100m", round: "Heats", categories: cats(["U15", "U16", "U18", "U20"]), venue: "Main track" },
  { id: "sc5", date: "2026-11-16", time: "09:30", eventName: "400m", round: "Heats", categories: cats(["U15", "U16", "U18", "U20"]), venue: "Main track" },
  { id: "sc6", date: "2026-11-16", time: "11:00", eventName: "Shot Put", round: "Final", categories: cats(["U16", "U18", "U20"], ["boys"]), venue: "Throwing area" },
  { id: "sc7", date: "2026-11-21", time: "08:30", eventName: "100m", round: "Final", categories: cats(["U11", "U12", "U13", "U14", "U15", "U16", "U18", "U20"]), venue: "Main track" },
  { id: "sc8", date: "2026-11-21", time: "10:00", eventName: "4 × 100m Relay", round: "Final", categories: cats(["U14", "U16", "U20"]), venue: "Main track" },
];

// ---------- Entries submitted by student captains, waiting for approval ----------
export interface PendingEntry {
  id: string;
  submittedBy: string;
  event: string;
  students: string[];
  submitted: string;
}
const grade8 = (g: Gender) => OUR_STUDENTS.filter((s) => s.gender === g && s.grade === "8").map((s) => s.fullName);
export const PENDING_ENTRIES: PendingEntry[] = [
  { id: "p1", submittedBy: "Tharushi Mendis", event: "100m · U14 Girls", students: grade8("girls").slice(0, 3), submitted: "Today, 2:10 pm" },
  { id: "p2", submittedBy: "Tharushi Mendis", event: "Long Jump · U14 Girls", students: grade8("girls").slice(1, 3), submitted: "Today, 2:12 pm" },
  { id: "p3", submittedBy: IC.captainBoys, event: "200m · U14 Boys", students: grade8("boys").slice(0, 3), submitted: "Yesterday" },
];

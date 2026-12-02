import { date, index, integer, numeric, pgTable, serial, text, time, timestamp, unique, uniqueIndex, primaryKey } from "drizzle-orm/pg-core";
import { academicYears, ageGroups, houses } from "./settings";
import { students, users } from "./people";

export const meets = pgTable("meets", {
  id: serial("id").primaryKey(),
  year: integer("year").notNull().unique().references(() => academicYears.year, { onDelete: "restrict" }),
  date: date("date").notNull(),
  venue: text("venue").notNull(),
  status: text("status", { enum: ["upcoming", "live", "completed"] }).notNull().default("upcoming"),
});

/** An event defined once, e.g. "100m". */
export const eventDefs = pgTable("event_defs", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  type: text("type", { enum: ["track", "field", "relay"] }).notNull(),
});

/** One "category": an event offered to one age group and gender in one meet. */
export const events = pgTable(
  "events",
  {
    id: serial("id").primaryKey(),
    meetId: integer("meet_id").notNull().references(() => meets.id, { onDelete: "restrict" }),
    eventDefId: integer("event_def_id").notNull().references(() => eventDefs.id, { onDelete: "restrict" }),
    ageGroupCode: text("age_group_code").notNull().references(() => ageGroups.code, { onDelete: "restrict" }),
    gender: text("gender", { enum: ["boys", "girls"] }).notNull(),
    status: text("status", { enum: ["scheduled", "completed"] }).notNull().default("scheduled"),
  },
  (t) => [unique("events_category").on(t.meetId, t.eventDefId, t.ageGroupCode, t.gender), index("events_meet").on(t.meetId)],
);

export const scheduleItems = pgTable(
  "schedule_items",
  {
    id: serial("id").primaryKey(),
    meetId: integer("meet_id").notNull().references(() => meets.id, { onDelete: "restrict" }),
    date: date("date").notNull(),
    startTime: time("start_time").notNull(),
    round: text("round", { enum: ["heats", "semi", "final"] }).notNull(),
    venue: text("venue").notNull(),
  },
  (t) => [index("schedule_items_meet_date").on(t.meetId, t.date)],
);

export const scheduleItemEvents = pgTable(
  "schedule_item_events",
  {
    scheduleItemId: integer("schedule_item_id").notNull().references(() => scheduleItems.id, { onDelete: "cascade" }),
    eventId: integer("event_id").notNull().references(() => events.id, { onDelete: "restrict" }),
  },
  (t) => [primaryKey({ columns: [t.scheduleItemId, t.eventId] })],
);

/** Draft → submitted → approved / rejected. Only approved entries count in printouts. */
export const entries = pgTable(
  "entries",
  {
    id: serial("id").primaryKey(),
    eventId: integer("event_id").notNull().references(() => events.id, { onDelete: "restrict" }),
    studentId: integer("student_id").notNull().references(() => students.id, { onDelete: "restrict" }),
    /** Relay running order; 1 for individual events. */
    slot: integer("slot").notNull().default(1),
    state: text("state", { enum: ["draft", "submitted", "approved", "rejected"] }).notNull().default("draft"),
    submittedBy: integer("submitted_by").references(() => users.id, { onDelete: "restrict" }),
    submittedAt: timestamp("submitted_at", { withTimezone: true }),
    decidedBy: integer("decided_by").references(() => users.id, { onDelete: "restrict" }),
    decidedAt: timestamp("decided_at", { withTimezone: true }),
    rejectReason: text("reject_reason"),
  },
  (t) => [unique("entries_event_student").on(t.eventId, t.studentId), index("entries_event").on(t.eventId)],
);

/** studentId is null for rival houses and for relays. */
export const results = pgTable(
  "results",
  {
    id: serial("id").primaryKey(),
    eventId: integer("event_id").notNull().references(() => events.id, { onDelete: "restrict" }),
    houseId: text("house_id").notNull().references(() => houses.id, { onDelete: "restrict" }),
    place: integer("place").notNull(),
    studentId: integer("student_id").references(() => students.id, { onDelete: "restrict" }),
    performanceText: text("performance_text"),
    performanceValue: numeric("performance_value"),
  },
  (t) => [
    unique("results_event_place").on(t.eventId, t.place),
    unique("results_event_house").on(t.eventId, t.houseId),
    index("results_event").on(t.eventId),
  ],
);

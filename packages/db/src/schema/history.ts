import { integer, jsonb, numeric, pgTable, primaryKey, real, serial, text, timestamp, index } from "drizzle-orm/pg-core";
import { academicYears, ageGroups, houses } from "./settings";
import { students, users } from "./people";
import { eventDefs } from "./meet";

/** For years where only totals survive and there is no event detail. */
export const yearSummaries = pgTable(
  "year_summaries",
  {
    year: integer("year").notNull().references(() => academicYears.year, { onDelete: "restrict" }),
    houseId: text("house_id").notNull().references(() => houses.id, { onDelete: "restrict" }),
    points: integer("points").notNull(),
    position: integer("position").notNull(),
    source: text("source", { enum: ["digitized", "manual"] }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.year, t.houseId] })],
);

export const records = pgTable("records", {
  id: serial("id").primaryKey(),
  eventDefId: integer("event_def_id").notNull().references(() => eventDefs.id, { onDelete: "restrict" }),
  ageGroupCode: text("age_group_code").notNull().references(() => ageGroups.code, { onDelete: "restrict" }),
  gender: text("gender", { enum: ["boys", "girls"] }).notNull(),
  performanceText: text("performance_text").notNull(),
  performanceValue: numeric("performance_value"),
  holderName: text("holder_name").notNull(),
  studentId: integer("student_id").references(() => students.id, { onDelete: "restrict" }),
  year: integer("year").notNull(),
});

export const sourceDocuments = pgTable("source_documents", {
  id: serial("id").primaryKey(),
  year: integer("year").references(() => academicYears.year, { onDelete: "restrict" }),
  kind: text("kind", { enum: ["results", "house_list", "entry_sheet"] }).notNull(),
  fileKey: text("file_key").notNull(),
  uploadedBy: integer("uploaded_by").notNull().references(() => users.id, { onDelete: "restrict" }),
  status: text("status", { enum: ["uploaded", "extracting", "needs_review", "confirmed", "failed"] }).notNull().default("uploaded"),
  model: text("model"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const extractedRows = pgTable("extracted_rows", {
  id: serial("id").primaryKey(),
  documentId: integer("document_id").notNull().references(() => sourceDocuments.id, { onDelete: "cascade" }),
  raw: jsonb("raw").notNull(),
  matchedStudentId: integer("matched_student_id").references(() => students.id, { onDelete: "restrict" }),
  confidence: real("confidence"),
  status: text("status", { enum: ["pending", "confirmed", "rejected"] }).notNull().default("pending"),
  edited: jsonb("edited"),
});

export const auditLog = pgTable(
  "audit_log",
  {
    id: serial("id").primaryKey(),
    at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
    userId: integer("user_id").references(() => users.id, { onDelete: "restrict" }),
    action: text("action").notNull(),
    entity: text("entity").notNull(),
    entityId: text("entity_id"),
    before: jsonb("before"),
    after: jsonb("after"),
  },
  (t) => [index("audit_log_at").on(t.at)],
);

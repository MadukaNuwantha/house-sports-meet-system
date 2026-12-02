import { boolean, index, integer, pgTable, primaryKey, serial, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { academicYears, grades, houseRoleTypes } from "./settings";

export const students = pgTable(
  "students",
  {
    id: serial("id").primaryKey(),
    admissionNo: text("admission_no").notNull().unique(),
    fullName: text("full_name").notNull(),
    gender: text("gender", { enum: ["boys", "girls"] }).notNull(),
    /** Optional, and kept out of API responses that don't need it. */
    dateOfBirth: text("date_of_birth"),
    active: boolean("active").notNull().default(true),
  },
  // Name matching for the digitize pipeline needs the pg_trgm extension (created in the first migration).
  (t) => [index("students_full_name_trgm").using("gin", sql`${t.fullName} gin_trgm_ops`)],
);

/** One grade per student per year. Starting a new year adds rows; it never overwrites. */
export const studentYears = pgTable(
  "student_years",
  {
    studentId: integer("student_id").notNull().references(() => students.id, { onDelete: "restrict" }),
    year: integer("year").notNull().references(() => academicYears.year, { onDelete: "restrict" }),
    gradeCode: text("grade_code").notNull().references(() => grades.code, { onDelete: "restrict" }),
  },
  (t) => [primaryKey({ columns: [t.studentId, t.year] })],
);

export const users = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    email: text("email").notNull(),
    name: text("name").notNull(),
    role: text("role", { enum: ["house_incharge", "house_teacher", "student_captain"] }).notNull(),
    position: text("position"),
    /** invited → active on first sign-in; disabled keeps "added by" and audit rows meaningful. */
    status: text("status", { enum: ["invited", "active", "disabled"] }).notNull().default("invited"),
    lastSignInAt: timestamp("last_sign_in_at", { withTimezone: true }),
    addedBy: integer("added_by"),
    studentId: integer("student_id").references(() => students.id, { onDelete: "restrict" }),
  },
  (t) => [uniqueIndex("users_email_lower").on(sql`lower(${t.email})`)],
);

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("sessions_user").on(t.userId)],
);

export const houseOfficials = pgTable(
  "house_officials",
  {
    year: integer("year").notNull().references(() => academicYears.year, { onDelete: "restrict" }),
    roleKey: text("role_key").notNull().references(() => houseRoleTypes.key, { onDelete: "restrict" }),
    displayName: text("display_name").notNull(),
    userId: integer("user_id").references(() => users.id, { onDelete: "restrict" }),
    studentId: integer("student_id").references(() => students.id, { onDelete: "restrict" }),
  },
  (t) => [primaryKey({ columns: [t.year, t.roleKey] })],
);

import { boolean, integer, jsonb, pgTable, primaryKey, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

/** Single row: the house's identity (name, school, crest, brand colours). */
export const houseProfile = pgTable("house_profile", {
  id: integer("id").primaryKey().default(1),
  houseName: text("house_name").notNull(),
  schoolName: text("school_name").notNull(),
  logoKey: text("logo_key"),
  brand: jsonb("brand"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** All three school houses: results and standings involve rivals. Exactly one is ours. */
export const houses = pgTable(
  "houses",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    colour: text("colour").notNull(),
    isOurs: boolean("is_ours").notNull().default(false),
  },
  (t) => [uniqueIndex("houses_one_ours").on(t.isOurs).where(sql`${t.isOurs}`)],
);

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
});

export const pointsRules = pgTable("points_rules", {
  place: integer("place").primaryKey(),
  points: integer("points").notNull(),
});

export const academicYears = pgTable(
  "academic_years",
  {
    year: integer("year").primaryKey(),
    isCurrent: boolean("is_current").notNull().default(false),
  },
  (t) => [uniqueIndex("academic_years_one_current").on(t.isCurrent).where(sql`${t.isCurrent}`)],
);

export const grades = pgTable("grades", {
  code: text("code").primaryKey(),
  label: text("label").notNull(),
  sortOrder: integer("sort_order").notNull(),
});

export const ageGroups = pgTable("age_groups", {
  code: text("code").primaryKey(),
  label: text("label").notNull(),
  sortOrder: integer("sort_order").notNull(),
});

/** Grade → age group mapping, per year, so a change never rewrites history. */
export const ageGroupGrades = pgTable(
  "age_group_grades",
  {
    year: integer("year").notNull().references(() => academicYears.year, { onDelete: "restrict" }),
    gradeCode: text("grade_code").notNull().references(() => grades.code, { onDelete: "restrict" }),
    ageGroupCode: text("age_group_code").notNull().references(() => ageGroups.code, { onDelete: "restrict" }),
  },
  (t) => [primaryKey({ columns: [t.year, t.gradeCode] })],
);

export const houseRoleTypes = pgTable("house_role_types", {
  key: text("key").primaryKey(),
  label: text("label").notNull(),
  kind: text("kind", { enum: ["staff", "student"] }).notNull(),
});

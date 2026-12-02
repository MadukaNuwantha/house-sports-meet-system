import { z } from "zod";
import { GRADES, HOUSES } from "./constants";

/**
 * Validation shared by the browser and the API: one set of rules, written once.
 * More input schemas are added with each backend phase; these cover the core vocabulary.
 */
export const genderSchema = z.enum(["boys", "girls"]);
export const eventTypeSchema = z.enum(["track", "field", "relay"]);
export const roleSchema = z.enum(["house_incharge", "house_teacher", "student_captain"]);
export const userStatusSchema = z.enum(["invited", "active", "disabled"]);
export const entryStateSchema = z.enum(["draft", "submitted", "approved", "rejected"]);
export const roundSchema = z.enum(["heats", "semi", "final"]);
export const houseIdSchema = z.enum(HOUSES.map((h) => h.id) as [string, ...string[]]);
export const gradeSchema = z.enum(GRADES);

const email = z.string().trim().toLowerCase().pipe(z.email("That doesn't look like an email address."));

export const createUserSchema = z.object({
  name: z.string().trim().min(1, "Enter a name."),
  email,
  role: roleSchema,
  position: z.string().trim().min(1).optional(),
});
export type CreateUserInput = z.infer<typeof createUserSchema>;

export const createStudentSchema = z.object({
  admissionNo: z.string().trim().min(1, "Enter the admission number."),
  fullName: z.string().trim().min(1, "Enter a name."),
  gender: genderSchema,
  grade: gradeSchema,
});
export type CreateStudentInput = z.infer<typeof createStudentSchema>;

/** Up to three places, each a different house. */
export const resultsSchema = z
  .array(z.object({ place: z.number().int().min(1), houseId: houseIdSchema, studentId: z.number().int().optional(), performance: z.string().trim().optional() }))
  .min(1)
  .refine((rows) => new Set(rows.map((r) => r.houseId)).size === rows.length, "Each place needs a different house.")
  .refine((rows) => new Set(rows.map((r) => r.place)).size === rows.length, "Each place can only be used once.");

export const updateUserSchema = z
  .object({
    name: z.string().trim().min(1, "Enter a name."),
    role: roleSchema,
    position: z.string().trim().min(1).nullable(),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, "Nothing to change.");
export type UpdateUserInput = z.infer<typeof updateUserSchema>;

export const googleSignInSchema = z.object({ idToken: z.string().min(10) });

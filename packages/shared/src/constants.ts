export const HOUSES = [
  { id: "leslie", name: "Leslie", colour: "#2563eb" },
  { id: "oswald", name: "Oswald", colour: "#ea580c" },
  { id: "nicholas", name: "Nicholas", colour: "#16a34a" },
] as const;

export type HouseId = (typeof HOUSES)[number]["id"];

/** Ordered list of class levels. Post O-Level sits between Grade 11 and Grade 12. */
export const GRADES = [
  "3", "4", "5", "6", "7", "8", "9", "10", "11", "Post O-Level", "12", "13",
] as const;

export type Grade = (typeof GRADES)[number];

/** Default grade → age group mapping. Editable in Settings later. */
export const AGE_GROUPS: { code: string; label: string; grades: Grade[] }[] = [
  { code: "U11", label: "Under 11", grades: ["3", "4"] },
  { code: "U12", label: "Under 12", grades: ["5", "6"] },
  { code: "U13", label: "Under 13", grades: ["7"] },
  { code: "U14", label: "Under 14", grades: ["8"] },
  { code: "U15", label: "Under 15", grades: ["9"] },
  { code: "U16", label: "Under 16", grades: ["10"] },
  { code: "U18", label: "Under 18", grades: ["11", "Post O-Level"] },
  { code: "U20", label: "Under 20", grades: ["12", "13"] },
];

export function ageGroupForGrade(grade: Grade): string | undefined {
  return AGE_GROUPS.find((g) => g.grades.includes(grade))?.code;
}

/** Next class level at end-of-year promotion; undefined means the student leaves school. */
export function nextGrade(grade: Grade): Grade | undefined {
  const i = GRADES.indexOf(grade);
  return GRADES[i + 1];
}

/**
 * @deprecated Old whole-school vocabulary. The Oswald House roles are `roleSchema` in schemas.ts
 * (house_incharge, house_teacher, student_captain). Replace this in phase B1.
 */
export const USER_ROLES = ["school", "house"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const DEFAULT_HOUSE_ROLES = [
  "House Mistress",
  "House Master",
  "House Captain",
  "Vice Captain",
  "Sports Captain",
] as const;

export const MEET_STATUSES = ["upcoming", "live", "completed"] as const;
export type MeetStatus = (typeof MEET_STATUSES)[number];

import type { Grade, HouseId, MeetStatus, UserRole } from "./constants";

export type Gender = "boys" | "girls";
export type EventType = "track" | "field" | "relay";

export interface Student {
  id: string;
  admissionNo: string;
  fullName: string;
  gender: Gender;
  houseId: HouseId;
  grade: Grade;
}

export interface Staff {
  id: string;
  fullName: string;
  role: UserRole;
  houseId?: HouseId;
}

export interface HouseRoleAssignment {
  houseId: HouseId;
  year: number;
  role: string;
  personName: string;
  personType: "staff" | "student";
}

export interface SportsMeet {
  id: string;
  year: number;
  date: string;
  venue: string;
  status: MeetStatus;
}

export interface SportsEvent {
  id: string;
  meetId: string;
  name: string;
  ageGroup: string;
  gender: Gender;
  type: EventType;
  status: "scheduled" | "completed";
}

export interface Result {
  eventId: string;
  place: number;
  houseId: HouseId;
  /** Empty for relays (the house team is the competitor). */
  studentId?: string;
  performance?: string;
}

export interface Entry {
  eventId: string;
  houseId: HouseId;
  studentIds: string[];
}

export interface PointsScheme {
  /** Points for 1st, 2nd, 3rd … */
  places: number[];
  relayMultiplier: number;
}

/** A person who can sign in, as the API returns them. */
export interface UserDto {
  id: number;
  name: string;
  email: string;
  role: "house_incharge" | "house_teacher" | "student_captain";
  position: string | null;
  status: "invited" | "active" | "disabled";
  /** ISO date (yyyy-mm-dd) of the last sign-in, if any. */
  lastSignIn: string | null;
  addedBy: string | null;
}

/** Who is signed in (GET /me). */
export type MeDto = Pick<UserDto, "id" | "name" | "email" | "role" | "position">;

/** Every API error has this shape; `code` is stable for the UI to switch on. */
export interface ApiError {
  code: string;
  message: string;
}

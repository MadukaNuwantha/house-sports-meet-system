import type { z } from "zod";
import { AppError } from "./errors";

/** Validate untrusted input; the first problem becomes a plain 400. */
export function parse<T extends z.ZodType>(schema: T, input: unknown): z.infer<T> {
  const r = schema.safeParse(input);
  if (!r.success) throw new AppError(400, "invalid", r.error.issues[0]?.message ?? "Invalid input.");
  return r.data;
}

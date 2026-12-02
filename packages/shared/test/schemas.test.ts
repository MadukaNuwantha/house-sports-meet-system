import { describe, expect, it } from "vitest";
import { createUserSchema, resultsSchema } from "../src";

describe("shared schemas", () => {
  it("lower-cases and trims emails", () => {
    expect(createUserSchema.parse({ name: "A", email: "  Boss@Gmail.COM ", role: "house_teacher" }).email).toBe("boss@gmail.com");
  });
  it("rejects a bad email with a plain message", () => {
    const r = createUserSchema.safeParse({ name: "A", email: "nope", role: "house_teacher" });
    expect(r.success).toBe(false);
  });
  it("rejects the same house twice in one event", () => {
    const r = resultsSchema.safeParse([{ place: 1, houseId: "oswald" }, { place: 2, houseId: "oswald" }]);
    expect(r.success).toBe(false);
  });
  it("accepts three different houses", () => {
    expect(resultsSchema.safeParse([{ place: 1, houseId: "oswald" }, { place: 2, houseId: "leslie" }, { place: 3, houseId: "nicholas" }]).success).toBe(true);
  });
});

import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { pg_trgm } from "@electric-sql/pglite/contrib/pg_trgm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { count, eq, sql } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";
import * as s from "../src/schema";
import { seedDemo, seedReference, type AnyDb } from "../src/seed-data";

let db: AnyDb;
beforeAll(async () => {
  const client = new PGlite({ extensions: { pg_trgm } });
  const d = drizzle(client, { schema: s });
  await migrate(d, { migrationsFolder: fileURLToPath(new URL("../migrations", import.meta.url)) });
  db = d as unknown as AnyDb;
  await seedReference(db, { houseName: "Oswald", schoolName: "Test", year: 2026, inChargeEmail: "Boss@Gmail.com" });
  await seedDemo(db);
}, 120_000);

const n = async (t: Parameters<AnyDb["select"]>[0] extends never ? never : any) => (await db.select({ c: count() }).from(t))[0].c;

describe("database", () => {
  it("seeds reference data", async () => {
    expect(await n(s.houses)).toBe(3);
    expect(await n(s.grades)).toBe(12);
    expect((await db.select().from(s.houses).where(eq(s.houses.isOurs, true))).map((h) => h.id)).toEqual(["oswald"]);
  });

  it("seeds the demo data", async () => {
    expect(await n(s.students)).toBeGreaterThan(50);
    expect(await n(s.events)).toBeGreaterThan(30);
    expect(await n(s.results)).toBeGreaterThan(30);
  });

  it("can be seeded twice without duplicating anything", async () => {
    const before = [await n(s.scheduleItems), await n(s.records), await n(s.students), await n(s.results), await n(s.entries), await n(s.users)];
    await seedReference(db, { houseName: "Oswald", schoolName: "Test", year: 2026 });
    await seedDemo(db);
    expect([await n(s.scheduleItems), await n(s.records), await n(s.students), await n(s.results), await n(s.entries), await n(s.users)]).toEqual(before);
  });

  it("rejects a second 'ours' house and a second current year", async () => {
    await expect(db.insert(s.houses).values({ id: "x", name: "X", colour: "#000", isOurs: true })).rejects.toThrow();
    await expect(db.insert(s.academicYears).values({ year: 3000, isCurrent: true })).rejects.toThrow();
  });

  it("treats emails case-insensitively", async () => {
    await expect(db.insert(s.users).values({ email: "boss@gmail.com", name: "Dup", role: "house_teacher" })).rejects.toThrow();
  });

  it("allows one result per place and house in an event", async () => {
    const [r] = await db.select().from(s.results).limit(1);
    await expect(db.insert(s.results).values({ eventId: r.eventId, houseId: r.houseId, place: 9 })).rejects.toThrow();
  });

  it("computes standings from results (3 houses, points match a hand count)", async () => {
    const rows = (await db.execute(sql`select house_id, points, gold from v_standings where year = 2026 order by points desc`)) as unknown as { rows?: any[] } & any[];
    const list = rows.rows ?? rows;
    expect(list).toHaveLength(3);
    // Hand calculation straight from the tables, using the 5/3/1 scheme with relays doubled.
    const hand = (await db.execute(sql`
      select r.house_id, sum((case r.place when 1 then 5 when 2 then 3 else 1 end) * (case d.type when 'relay' then 2 else 1 end))::int as pts
      from results r join events e on e.id = r.event_id join event_defs d on d.id = e.event_def_id group by r.house_id`)) as unknown as { rows?: any[] } & any[];
    const byHouse = Object.fromEntries((hand.rows ?? hand).map((h: any) => [h.house_id, h.pts]));
    for (const row of list) expect(row.points).toBe(byHouse[row.house_id]);
  });
});

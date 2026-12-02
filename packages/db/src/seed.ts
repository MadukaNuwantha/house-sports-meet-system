import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
import { seedDemo, seedReference } from "./seed-data";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
const client = postgres(url, { max: 1 });
const db = drizzle(client, { schema });
const demo = process.argv.includes("--demo");
const year = Number(process.env.FIRST_YEAR ?? new Date().getFullYear());

await seedReference(db, {
  houseName: process.env.HOUSE_NAME ?? "Oswald",
  schoolName: process.env.SCHOOL_NAME ?? "College Sports",
  year: demo ? 2026 : year,
  inChargeEmail: process.env.FIRST_INCHARGE_EMAIL,
  inChargeName: process.env.FIRST_INCHARGE_NAME,
});
if (demo) await seedDemo(db);
await client.end();
console.log(demo ? "Reference + demo data seeded." : "Reference data seeded.");

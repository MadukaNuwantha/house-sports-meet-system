import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export * as schema from "./schema";
export type Db = ReturnType<typeof createDb>["db"];

/** Connect to PostgreSQL. Call `close()` on shutdown. */
export function createDb(url: string, max = 10) {
  const client = postgres(url, { max });
  return { db: drizzle(client, { schema }), close: () => client.end() };
}

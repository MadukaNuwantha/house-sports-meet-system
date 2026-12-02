// A real PostgreSQL server in one command, for computers without Docker.
// Data is kept in .data/pglite at the project root (git-ignored). Stop it with Ctrl+C.
// It speaks the Postgres protocol on port 5432, so the same DATABASE_URL works as with Docker.
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { pg_trgm } from "@electric-sql/pglite/contrib/pg_trgm";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

const dataDir = fileURLToPath(new URL("../../../.data/pglite", import.meta.url));
mkdirSync(dataDir, { recursive: true });
const db = await PGlite.create({ dataDir, extensions: { pg_trgm } });
await migrate(drizzle(db), { migrationsFolder: fileURLToPath(new URL("../migrations", import.meta.url)) });
const server = new PGLiteSocketServer({ db, port: Number(process.env.PGPORT ?? 5432), host: "127.0.0.1" });
await server.start();
console.log("Local database ready on localhost:5432 (migrations applied). Next: pnpm db:seed:demo");
process.on("SIGINT", async () => {
  await server.stop();
  await db.close();
  process.exit(0);
});

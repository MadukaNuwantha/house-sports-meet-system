import "reflect-metadata";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { pg_trgm } from "@electric-sql/pglite/contrib/pg_trgm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { eq } from "drizzle-orm";
import { Global, Module, type INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { schema } from "@hss/db";
import { ConfigModule } from "../src/config.module";
import { CONFIG, loadConfig } from "../src/config";
import { DB } from "../src/db.module";
import { AuthModule } from "../src/auth/auth.module";
import { UsersModule } from "../src/users/users.module";
import { GoogleVerifier } from "../src/auth/google.verifier";
import { HealthController } from "../src/health.controller";
import { ErrorFilter, AppError } from "../src/common/errors";

const ORIGIN = "http://localhost:3001";
let app: INestApplication;
let db: ReturnType<typeof drizzle<typeof schema>>;

/** Fake Google: the "token" is just the email address. */
class FakeGoogle extends GoogleVerifier {
  async verify(idToken: string) {
    if (idToken === "bad-token-value") throw new AppError(401, "bad_token", "Google sign-in didn't work. Try again.");
    return { email: idToken, name: "Someone" };
  }
}

beforeAll(async () => {
  const client = new PGlite({ extensions: { pg_trgm } });
  db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: fileURLToPath(new URL("../../../packages/db/migrations", import.meta.url)) });
  await db.insert(schema.users).values([
    { email: "Boss@gmail.com", name: "Boss", role: "house_incharge", status: "invited" },
    { email: "teacher@gmail.com", name: "Teacher", role: "house_teacher", status: "invited" },
    { email: "captain@gmail.com", name: "Captain", role: "student_captain", status: "invited" },
    { email: "gone@gmail.com", name: "Gone", role: "house_teacher", status: "disabled" },
  ]);

  @Global()
  @Module({ providers: [{ provide: DB, useValue: db }], exports: [DB] })
  class TestDb {}

  const mod = await Test.createTestingModule({ imports: [ConfigModule, TestDb, AuthModule, UsersModule], controllers: [HealthController] })
    .overrideProvider(CONFIG)
    .useValue(loadConfig({ DATABASE_URL: "x", APP_ORIGIN: ORIGIN }))
    .overrideProvider(GoogleVerifier)
    .useValue(new FakeGoogle())
    .compile();
  app = mod.createNestApplication();
  app.useGlobalFilters(new ErrorFilter());
  await app.init();
}, 120_000);
afterAll(() => app?.close());

const http = () => request(app.getHttpServer());
async function signIn(email: string) {
  const res = await http().post("/auth/google").set("Origin", ORIGIN).send({ idToken: email });
  return { res, cookie: (res.headers["set-cookie"] as unknown as string[] | undefined)?.[0]?.split(";")[0] ?? "" };
}
const as = (cookie: string) => ({ get: (u: string) => http().get(u).set("Cookie", cookie), send: (m: "post" | "patch" | "delete", u: string, b?: object) => http()[m](u).set("Cookie", cookie).set("Origin", ORIGIN).send(b) });

describe("sign-in", () => {
  it("lets an invited Gmail in (any letter case), marks them active, sets an httpOnly cookie", async () => {
    const { res } = await signIn("boss@GMAIL.com");
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ name: "Boss", role: "house_incharge" });
    const cookie = (res.headers["set-cookie"] as unknown as string[])[0];
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
    const [u] = await db.select().from(schema.users).where(eq(schema.users.name, "Boss"));
    expect(u.status).toBe("active");
    expect(u.lastSignInAt).not.toBeNull();
  });

  it("says 'no access' to an address nobody added, and to a removed person", async () => {
    for (const email of ["stranger@gmail.com", "gone@gmail.com"]) {
      const { res } = await signIn(email);
      expect(res.status).toBe(403);
      expect(res.body.code).toBe("no_access");
      expect(res.headers["set-cookie"]).toBeUndefined();
    }
  });

  it("rejects a bad Google token", async () => {
    const { res } = await signIn("bad-token-value");
    expect(res.status).toBe(401);
  });

  it("/me needs a session, and returns who you are", async () => {
    expect((await http().get("/me")).status).toBe(401);
    const { cookie } = await signIn("teacher@gmail.com");
    const me = await as(cookie).get("/me");
    expect(me.body).toMatchObject({ email: "teacher@gmail.com", role: "house_teacher" });
  });

  it("logout ends the session", async () => {
    const { cookie } = await signIn("captain@gmail.com");
    expect((await as(cookie).send("post", "/auth/logout")).status).toBe(204);
    expect((await as(cookie).get("/me")).status).toBe(401);
  });

  it("health stays public", async () => {
    expect([200, 503]).toContain((await http().get("/health")).status);
  });
});

describe("CSRF origin check", () => {
  it("refuses a state-changing call from another site, or with no Origin", async () => {
    const { cookie } = await signIn("boss@gmail.com");
    for (const origin of ["https://evil.example", undefined]) {
      const r = http().post("/users").set("Cookie", cookie);
      if (origin) r.set("Origin", origin);
      const res = await r.send({ name: "X", email: "x@gmail.com", role: "house_teacher" });
      expect(res.status).toBe(403);
      expect(res.body.code).toBe("bad_origin");
    }
  });
});

describe("who can manage users (permission table: 'Manage users')", () => {
  it("in-charge can list, add, edit and remove", async () => {
    const { cookie } = await signIn("boss@gmail.com");
    const api = as(cookie);
    const list = await api.get("/users");
    expect(list.status).toBe(200);
    expect(list.body.length).toBeGreaterThanOrEqual(4);

    const added = await api.send("post", "/users", { name: "New Teacher", email: "  New.Teacher@Gmail.com ", role: "house_teacher" });
    expect(added.status).toBe(201);
    expect(added.body).toMatchObject({ email: "new.teacher@gmail.com", status: "invited", addedBy: "Boss" });

    expect((await api.send("post", "/users", { name: "Dup", email: "NEW.teacher@gmail.com", role: "house_teacher" })).body.code).toBe("email_taken");
    expect((await api.send("post", "/users", { name: "Bad", email: "nope", role: "house_teacher" })).status).toBe(400);

    const edited = await api.send("patch", `/users/${added.body.id}`, { role: "student_captain", position: "Sports Captain (Boys)" });
    expect(edited.body).toMatchObject({ role: "student_captain", position: "Sports Captain (Boys)" });

    expect((await api.send("delete", `/users/${added.body.id}`)).status).toBe(204);
    const [row] = await db.select().from(schema.users).where(eq(schema.users.id, added.body.id));
    expect(row.status).toBe("disabled");
    const audit = await db.select().from(schema.auditLog);
    expect(audit.map((a) => a.action)).toEqual(expect.arrayContaining(["user.create", "user.update", "user.disable"]));
  });

  it.each(["teacher@gmail.com", "captain@gmail.com"])("%s is refused (403) on every users endpoint", async (email) => {
    const api = as((await signIn(email)).cookie);
    expect((await api.get("/users")).status).toBe(403);
    expect((await api.send("post", "/users", { name: "X", email: "x@gmail.com", role: "house_teacher" })).status).toBe(403);
    expect((await api.send("patch", "/users/1", { name: "Y" })).status).toBe(403);
    expect((await api.send("delete", "/users/1")).status).toBe(403);
  });

  it("signed-out callers are refused (401)", async () => {
    expect((await http().get("/users")).status).toBe(401);
  });

  it("removing a person ends their session at once", async () => {
    const boss = as((await signIn("boss@gmail.com")).cookie);
    const created = await boss.send("post", "/users", { name: "Temp", email: "temp@gmail.com", role: "house_teacher" });
    const temp = as((await signIn("temp@gmail.com")).cookie);
    expect((await temp.get("/me")).status).toBe(200);
    await boss.send("delete", `/users/${created.body.id}`);
    expect((await temp.get("/me")).status).toBe(401);
    expect((await signIn("temp@gmail.com")).res.status).toBe(403);
  });

  it("adding a removed person again brings them back as invited", async () => {
    const boss = as((await signIn("boss@gmail.com")).cookie);
    const back = await boss.send("post", "/users", { name: "Gone Again", email: "gone@gmail.com", role: "house_teacher" });
    expect(back.status).toBe(201);
    expect(back.body.status).toBe("invited");
    expect((await signIn("gone@gmail.com")).res.status).toBe(200);
  });

  it("the in-charge can't remove themselves or change their own role", async () => {
    const boss = as((await signIn("boss@gmail.com")).cookie);
    const me = (await boss.get("/me")).body;
    expect((await boss.send("delete", `/users/${me.id}`)).body.code).toBe("cannot_remove_self");
    expect((await boss.send("patch", `/users/${me.id}`, { role: "house_teacher" })).body.code).toBe("cannot_change_own_role");
  });
});

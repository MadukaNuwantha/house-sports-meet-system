import "reflect-metadata";
import { Test } from "@nestjs/testing";
import type { INestApplication } from "@nestjs/common";
import request from "supertest";
import { afterEach, describe, expect, it } from "vitest";
import { DB } from "../src/db.module";
import { HealthController } from "../src/health.controller";
import { loadConfig } from "../src/config";

async function appWith(execute: () => Promise<unknown>) {
  const mod = await Test.createTestingModule({ controllers: [HealthController], providers: [{ provide: DB, useValue: { execute } }] }).compile();
  const app = mod.createNestApplication();
  await app.init();
  return app;
}

let app: INestApplication;
afterEach(() => app?.close());

describe("GET /health", () => {
  it("is 200 when the database answers", async () => {
    app = await appWith(async () => []);
    const res = await request(app.getHttpServer()).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok", database: "up" });
  });

  it("is 503 when the database is down", async () => {
    app = await appWith(async () => { throw new Error("down"); });
    const res = await request(app.getHttpServer()).get("/health");
    expect(res.status).toBe(503);
    expect(res.body.database).toBe("down");
  });
});

describe("loadConfig", () => {
  it("applies defaults", () => {
    expect(loadConfig({ DATABASE_URL: "postgres://x" }).PORT).toBe(3002);
  });
  it("names the problem when DATABASE_URL is missing", () => {
    expect(() => loadConfig({})).toThrow(/DATABASE_URL/);
  });
});

import { Controller, Get, Inject, ServiceUnavailableException } from "@nestjs/common";
import { sql } from "drizzle-orm";
import type { Db } from "@hss/db";
import { DB } from "./db.module";
import { Public } from "./auth/auth.types";

@Controller("health")
export class HealthController {
  constructor(@Inject(DB) private readonly db: Db) {}

  /** For uptime checks. 200 when the API and the database both answer, 503 otherwise. */
  @Public()
  @Get()
  async check() {
    try {
      await this.db.execute(sql`select 1`);
      return { status: "ok", database: "up" };
    } catch {
      throw new ServiceUnavailableException({ status: "error", database: "down" });
    }
  }
}

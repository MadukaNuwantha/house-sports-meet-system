import { createHash, randomBytes } from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";
import { and, eq, gt, sql } from "drizzle-orm";
import { schema, type Db } from "@hss/db";
import type { MeDto } from "@hss/shared";
import { DB } from "../db.module";
import { AppError } from "../common/errors";
import { GoogleVerifier } from "./google.verifier";

const { users, sessions } = schema;
export const SESSION_DAYS = 14;
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

@Injectable()
export class AuthService {
  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(GoogleVerifier) private readonly google: GoogleVerifier,
  ) {}

  /** Verify the Google token, check the invite list, open a session. Returns the raw cookie token. */
  async signIn(idToken: string): Promise<{ token: string; user: MeDto }> {
    const identity = await this.google.verify(idToken);
    const [user] = await this.db.select().from(users).where(eq(sql`lower(${users.email})`, identity.email.toLowerCase())).limit(1);
    if (!user || user.status === "disabled")
      throw new AppError(403, "no_access", "This account hasn't been added. Ask your house in-charge to add this Gmail address.");

    await this.db.update(users).set({ status: "active", lastSignInAt: new Date() }).where(eq(users.id, user.id));
    const token = randomBytes(32).toString("base64url");
    await this.db.insert(sessions).values({ userId: user.id, tokenHash: hash(token), expiresAt: new Date(Date.now() + SESSION_DAYS * 86_400_000) });
    return { token, user: { id: user.id, name: user.name, email: user.email, role: user.role, position: user.position } };
  }

  /** The person behind a cookie, or null if it is unknown, expired, or the person was disabled. */
  async userForToken(token: string): Promise<MeDto | null> {
    const [row] = await this.db
      .select({ id: users.id, name: users.name, email: users.email, role: users.role, position: users.position, status: users.status })
      .from(sessions)
      .innerJoin(users, eq(users.id, sessions.userId))
      .where(and(eq(sessions.tokenHash, hash(token)), gt(sessions.expiresAt, new Date())))
      .limit(1);
    if (!row || row.status === "disabled") return null;
    return { id: row.id, name: row.name, email: row.email, role: row.role, position: row.position };
  }

  async signOut(token: string) {
    await this.db.delete(sessions).where(eq(sessions.tokenHash, hash(token)));
  }
}

import { Inject, Injectable } from "@nestjs/common";
import { and, asc, eq, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { schema, type Db } from "@hss/db";
import type { CreateUserInput, MeDto, UpdateUserInput, UserDto } from "@hss/shared";
import { DB } from "../db.module";
import { AppError } from "../common/errors";

const { users, sessions, auditLog } = schema;

@Injectable()
export class UsersService {
  constructor(@Inject(DB) private readonly db: Db) {}

  private async dto(where?: ReturnType<typeof eq>): Promise<UserDto[]> {
    const adder = alias(users, "adder");
    const rows = await this.db
      .select({ u: users, addedByName: adder.name })
      .from(users)
      .leftJoin(adder, eq(adder.id, users.addedBy))
      .where(where)
      .orderBy(asc(users.id));
    return rows.map(({ u, addedByName }) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      position: u.position,
      status: u.status,
      lastSignIn: u.lastSignInAt ? u.lastSignInAt.toISOString().slice(0, 10) : null,
      addedBy: addedByName,
    }));
  }

  list() {
    return this.dto();
  }

  private async one(id: number) {
    const [u] = await this.dto(eq(users.id, id));
    if (!u) throw new AppError(404, "not_found", "That person wasn't found.");
    return u;
  }

  private audit(by: MeDto, action: string, entityId: number, before: unknown, after: unknown) {
    return this.db.insert(auditLog).values({ userId: by.id, action, entity: "user", entityId: String(entityId), before, after });
  }

  async create(input: CreateUserInput, by: MeDto): Promise<UserDto> {
    const [existing] = await this.db.select().from(users).where(eq(sql`lower(${users.email})`, input.email)).limit(1);
    if (existing && existing.status !== "disabled") throw new AppError(409, "email_taken", "That Gmail address has already been added.");
    // Adding someone who was removed earlier brings them back as invited.
    const values = { name: input.name, role: input.role, position: input.position ?? null, status: "invited" as const, addedBy: by.id };
    const [row] = existing
      ? await this.db.update(users).set(values).where(eq(users.id, existing.id)).returning({ id: users.id })
      : await this.db.insert(users).values({ ...values, email: input.email }).returning({ id: users.id });
    await this.audit(by, existing ? "user.re_add" : "user.create", row.id, existing ?? null, values);
    return this.one(row.id);
  }

  async update(id: number, input: UpdateUserInput, by: MeDto): Promise<UserDto> {
    const before = await this.one(id);
    if (id === by.id && input.role && input.role !== before.role) throw new AppError(400, "cannot_change_own_role", "You can't change your own role.");
    await this.db.update(users).set(input).where(eq(users.id, id));
    const after = await this.one(id);
    await this.audit(by, "user.update", id, before, after);
    return after;
  }

  /** Removing a person disables them (history keeps their name) and ends every session they have. */
  async remove(id: number, by: MeDto): Promise<void> {
    if (id === by.id) throw new AppError(400, "cannot_remove_self", "You can't remove yourself.");
    const before = await this.one(id);
    await this.db.update(users).set({ status: "disabled" }).where(and(eq(users.id, id)));
    await this.db.delete(sessions).where(eq(sessions.userId, id));
    await this.audit(by, "user.disable", id, before, { status: "disabled" });
  }
}

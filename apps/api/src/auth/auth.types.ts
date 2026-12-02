import { SetMetadata } from "@nestjs/common";
import type { Request } from "express";
import type { MeDto } from "@hss/shared";

export type Role = MeDto["role"];
export const SESSION_COOKIE = "hss_session";

export interface AuthedRequest extends Request {
  user?: MeDto;
}

/** No sign-in needed (health, the sign-in call itself). */
export const Public = () => SetMetadata("public", true);
/** Only these roles may call this endpoint. Without it, any signed-in user may. */
export const Roles = (...roles: Role[]) => SetMetadata("roles", roles);

import { type CanActivate, type ExecutionContext, Inject, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { CONFIG, type Config } from "../config";
import { AppError } from "../common/errors";
import { AuthService } from "./auth.service";
import { type AuthedRequest, type Role, SESSION_COOKIE } from "./auth.types";

export function cookieFrom(header: string | undefined, name: string): string | undefined {
  for (const part of (header ?? "").split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
}

/** CSRF: browsers always send Origin on a state-changing call; it must be our own web app. */
@Injectable()
export class OriginGuard implements CanActivate {
  constructor(@Inject(CONFIG) private readonly config: Config) {}
  canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest<AuthedRequest>();
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return true;
    if (req.headers.origin !== this.config.APP_ORIGIN) throw new AppError(403, "bad_origin", "This request didn't come from the site.");
    return true;
  }
}

/** Everything needs a signed-in person unless marked @Public(). */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    @Inject(Reflector) private readonly reflector: Reflector,
    @Inject(AuthService) private readonly auth: AuthService,
  ) {}
  async canActivate(ctx: ExecutionContext) {
    if (this.reflector.getAllAndOverride<boolean>("public", [ctx.getHandler(), ctx.getClass()])) return true;
    const req = ctx.switchToHttp().getRequest<AuthedRequest>();
    const token = cookieFrom(req.headers.cookie, SESSION_COOKIE);
    const user = token ? await this.auth.userForToken(token) : null;
    if (!user) throw new AppError(401, "signed_out", "Please sign in.");
    req.user = user;
    return true;
  }
}

/** @Roles(...) limits an endpoint to those roles. This is the single place permissions are enforced. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(@Inject(Reflector) private readonly reflector: Reflector) {}
  canActivate(ctx: ExecutionContext) {
    const roles = this.reflector.getAllAndOverride<Role[] | undefined>("roles", [ctx.getHandler(), ctx.getClass()]);
    if (!roles) return true;
    const user = ctx.switchToHttp().getRequest<AuthedRequest>().user;
    if (!user || !roles.includes(user.role)) throw new AppError(403, "forbidden", "You don't have permission to do that.");
    return true;
  }
}

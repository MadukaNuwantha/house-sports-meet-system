import { Body, Controller, Get, HttpCode, Inject, Post, Req, Res } from "@nestjs/common";
import type { Response } from "express";
import { googleSignInSchema } from "@hss/shared";
import { CONFIG, type Config } from "../config";
import { parse } from "../common/zod";
import { AuthService, SESSION_DAYS } from "./auth.service";
import { type AuthedRequest, Public, SESSION_COOKIE } from "./auth.types";
import { cookieFrom } from "./guards";

@Controller()
export class AuthController {
  constructor(
    @Inject(AuthService) private readonly auth: AuthService,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  @Public()
  @Post("auth/google")
  @HttpCode(200)
  async google(@Body() body: unknown, @Res({ passthrough: true }) res: Response) {
    const { idToken } = parse(googleSignInSchema, body);
    const { token, user } = await this.auth.signIn(idToken);
    res.cookie(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: this.config.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_DAYS * 86_400_000,
    });
    return user;
  }

  @Post("auth/logout")
  @HttpCode(204)
  async logout(@Req() req: AuthedRequest, @Res({ passthrough: true }) res: Response) {
    const token = cookieFrom(req.headers.cookie, SESSION_COOKIE);
    if (token) await this.auth.signOut(token);
    res.clearCookie(SESSION_COOKIE, { path: "/" });
  }

  @Get("me")
  me(@Req() req: AuthedRequest) {
    return req.user;
  }
}

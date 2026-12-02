import { Body, Controller, Delete, Get, HttpCode, Inject, Param, ParseIntPipe, Patch, Post, Req } from "@nestjs/common";
import { createUserSchema, updateUserSchema } from "@hss/shared";
import { type AuthedRequest, Roles } from "../auth/auth.types";
import { parse } from "../common/zod";
import { UsersService } from "./users.service";

/** Managing who can sign in is the in-charge's job alone. */
@Roles("house_incharge")
@Controller("users")
export class UsersController {
  constructor(@Inject(UsersService) private readonly users: UsersService) {}

  @Get()
  list() {
    return this.users.list();
  }

  @Post()
  create(@Body() body: unknown, @Req() req: AuthedRequest) {
    return this.users.create(parse(createUserSchema, body), req.user!);
  }

  @Patch(":id")
  update(@Param("id", ParseIntPipe) id: number, @Body() body: unknown, @Req() req: AuthedRequest) {
    return this.users.update(id, parse(updateUserSchema, body), req.user!);
  }

  @Delete(":id")
  @HttpCode(204)
  remove(@Param("id", ParseIntPipe) id: number, @Req() req: AuthedRequest) {
    return this.users.remove(id, req.user!);
  }
}

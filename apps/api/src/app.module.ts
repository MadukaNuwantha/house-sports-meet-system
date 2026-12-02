import { Module } from "@nestjs/common";
import { ConfigModule } from "./config.module";
import { DbModule } from "./db.module";
import { AuthModule } from "./auth/auth.module";
import { UsersModule } from "./users/users.module";
import { HealthController } from "./health.controller";

@Module({ imports: [ConfigModule, DbModule, AuthModule, UsersModule], controllers: [HealthController] })
export class AppModule {}

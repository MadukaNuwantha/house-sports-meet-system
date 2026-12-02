import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { GoogleVerifier, RealGoogleVerifier } from "./google.verifier";
import { OriginGuard, RolesGuard, SessionGuard } from "./guards";

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    { provide: GoogleVerifier, useClass: RealGoogleVerifier },
    // Order matters: origin check, then who are you, then are you allowed.
    { provide: APP_GUARD, useClass: OriginGuard },
    { provide: APP_GUARD, useClass: SessionGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
  exports: [AuthService],
})
export class AuthModule {}

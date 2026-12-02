import { Inject, Injectable } from "@nestjs/common";
import { OAuth2Client } from "google-auth-library";
import { CONFIG, type Config } from "../config";
import { AppError } from "../common/errors";

export interface GoogleIdentity {
  email: string;
  name: string;
}

/** Turns a Google ID token into who it belongs to. Swapped for a fake in tests. */
export abstract class GoogleVerifier {
  abstract verify(idToken: string): Promise<GoogleIdentity>;
}

@Injectable()
export class RealGoogleVerifier extends GoogleVerifier {
  private readonly client = new OAuth2Client();
  constructor(@Inject(CONFIG) private readonly config: Config) {
    super();
  }

  async verify(idToken: string): Promise<GoogleIdentity> {
    // Development only: "dev:name@gmail.com" signs in as that address. Refused in production by the config.
    if (this.config.AUTH_DEV_LOGIN === "1" && idToken.startsWith("dev:")) {
      const email = idToken.slice(4).trim();
      return { email, name: email.split("@")[0] };
    }
    if (!this.config.GOOGLE_CLIENT_ID) throw new AppError(503, "google_not_configured", "Google sign-in is not set up yet.");
    try {
      const ticket = await this.client.verifyIdToken({ idToken, audience: this.config.GOOGLE_CLIENT_ID });
      const p = ticket.getPayload();
      if (!p?.email || !p.email_verified) throw new Error("unverified");
      return { email: p.email, name: p.name ?? p.email };
    } catch {
      throw new AppError(401, "bad_token", "Google sign-in didn't work. Try again.");
    }
  }
}

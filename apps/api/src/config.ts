import { z } from "zod";

/** The one place environment variables are read. The API refuses to start if this is wrong. */
const schema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().positive().default(3002),
    /** Connections kept open. Use 1 with `pnpm db:local`, which serves one connection at a time. */
    DB_POOL_MAX: z.coerce.number().int().min(1).default(10),
    DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
    /** The browser's origin (the web app). Used for the CSRF Origin check. */
    APP_ORIGIN: z.string().url().default("http://localhost:3001"),
    GOOGLE_CLIENT_ID: z.string().min(1).optional(),
    /** Development only: sign in with a token like "dev:name@gmail.com", no Google needed. */
    AUTH_DEV_LOGIN: z.enum(["0", "1"]).default("0"),
  })
  .superRefine((v, ctx) => {
    if (v.NODE_ENV !== "production") return;
    if (v.AUTH_DEV_LOGIN === "1") ctx.addIssue({ code: "custom", path: ["AUTH_DEV_LOGIN"], message: "must be 0 in production" });
    if (!v.GOOGLE_CLIENT_ID) ctx.addIssue({ code: "custom", path: ["GOOGLE_CLIENT_ID"], message: "is required in production" });
  });

export type Config = z.infer<typeof schema>;
export const CONFIG = Symbol("CONFIG");

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = schema.safeParse(env);
  if (!parsed.success) {
    const problems = parsed.error.issues.map((i) => `  ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(`Invalid environment (copy .env.example to .env at the project root):\n${problems}`);
  }
  return parsed.data;
}

/**
 * Demo mode runs on browser-only demo data with a pretend sign-in. It is ON unless
 * NEXT_PUBLIC_DEMO=0, so `pnpm dev` keeps working without a database or a Google client.
 * Switch it off (and delete this file) once the last page has moved to the API.
 */
export const DEMO = process.env.NEXT_PUBLIC_DEMO !== "0";
/** Show the "development sign-in" box (the API must have AUTH_DEV_LOGIN=1; it refuses it in production). */
export const DEV_LOGIN = process.env.NEXT_PUBLIC_DEV_LOGIN === "1";
export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";

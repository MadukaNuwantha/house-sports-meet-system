import { NextResponse, type NextRequest } from "next/server";

/**
 * Real mode only: send people with no session cookie to the login page before any page renders.
 * This is a convenience. The API is what actually enforces sign-in and roles.
 */
export function proxy(request: NextRequest) {
  if (process.env.NEXT_PUBLIC_DEMO !== "0") return NextResponse.next();
  if (request.cookies.has("hss_session")) return NextResponse.next();
  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = {
  // Everything except the landing page, login, no-access, the API, and static files.
  matcher: ["/((?!api|_next|login|no-access|favicon.ico|.*\\..*).+)"],
};

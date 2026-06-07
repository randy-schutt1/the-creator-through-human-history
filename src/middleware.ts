/**
 * App-wide password gate (HTTP Basic Auth).
 *
 * The platform has no per-user accounts yet, but it is deployed at a public URL,
 * so its editing Server Actions must not be reachable by anyone who finds it.
 * This middleware requires a single shared username/password before any route
 * (pages, API routes, Server Actions) is served.
 *
 * Configure with env vars (set in .env.local and on Vercel):
 *   APP_PASSWORD  — required to enable the gate. If unset, the gate is OFF
 *                   (convenient for pure-local dev); set it everywhere you deploy.
 *   APP_USER      — username (defaults to "admin").
 *
 * When the multi-user/scholar-reviewer auth from FUTURE_ROADMAP lands, replace
 * this with Supabase Auth.
 */
import { NextRequest, NextResponse } from "next/server";

export function middleware(req: NextRequest) {
  const password = process.env.APP_PASSWORD;
  // No password configured → gate disabled (local dev convenience).
  if (!password) return NextResponse.next();

  const expectedUser = process.env.APP_USER || "admin";
  const header = req.headers.get("authorization");

  if (header?.startsWith("Basic ")) {
    try {
      const decoded = atob(header.slice(6));
      const sep = decoded.indexOf(":");
      const user = decoded.slice(0, sep);
      const pass = decoded.slice(sep + 1);
      if (user === expectedUser && pass === password) {
        return NextResponse.next();
      }
    } catch {
      /* fall through to 401 */
    }
  }

  return new NextResponse("Authentication required.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="The Creator Through Human History", charset="UTF-8"' },
  });
}

// Run on everything except Next's static assets and the favicon.
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

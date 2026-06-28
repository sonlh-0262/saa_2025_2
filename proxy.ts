import { NextResponse, type NextRequest } from "next/server";
import { createProxyClient } from "@/lib/supabase/proxy";
import { isProtectedPath } from "@/lib/auth/route-rules";

/**
 * Next.js 16 Proxy (replaces middleware.ts).
 *
 * Responsibilities:
 * 1. Refresh the Supabase session on every matched request.
 * 2. Enforce route protection:
 *    - Authenticated user on /login → redirect /todo
 *    - Unauthenticated user on a protected path → redirect /login
 *    - All other paths → pass through with refreshed session cookies
 *
 * The response returned by createProxyClient already carries the refreshed
 * Set-Cookie headers. All redirects must copy those headers to avoid
 * session loss.
 */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { supabase, response } = createProxyClient(request);

  // getUser() validates the token server-side — do NOT use getSession() alone.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  // Authenticated user trying to reach the login page → bounce to /todo.
  if (pathname === "/login" && user) {
    const redirectUrl = new URL("/todo", request.url);
    const redirect = NextResponse.redirect(redirectUrl);
    // Copy refreshed session cookies onto the redirect response.
    response.cookies.getAll().forEach((cookie) => {
      redirect.cookies.set(cookie.name, cookie.value, { path: "/" });
    });
    return redirect;
  }

  // Unauthenticated user on a protected path → bounce to /login.
  if (isProtectedPath(pathname) && !user) {
    const redirectUrl = new URL("/login", request.url);
    const redirect = NextResponse.redirect(redirectUrl);
    response.cookies.getAll().forEach((cookie) => {
      redirect.cookies.set(cookie.name, cookie.value, { path: "/" });
    });
    return redirect;
  }

  // Pass through — return the response with refreshed session cookies.
  return response;
}

export const config = {
  matcher: [
    /*
     * Match all paths EXCEPT:
     * - _next/static  (static build assets)
     * - _next/image   (image optimization)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     * - public folder image/media assets (png, jpg, svg, ico, webp)
     */
    "/((?!_next/static|_next/image|favicon\\.ico|sitemap\\.xml|robots\\.txt|.*\\.(?:png|jpg|jpeg|svg|ico|webp)$).*)",
  ],
};

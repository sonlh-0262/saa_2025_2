/**
 * Route protection rules.
 *
 * PUBLIC_PATHS — always allowed, even for unauthenticated users.
 * PROTECTED_PREFIXES — require authentication; unauthenticated → /login.
 */

export const PUBLIC_PATHS: string[] = ["/login", "/auth/callback"];

export const PROTECTED_PREFIXES: string[] = ["/todo"];

/** Returns true if the path requires authentication. */
export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

/** Returns true if the path is explicitly public (no auth check). */
export function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));
}

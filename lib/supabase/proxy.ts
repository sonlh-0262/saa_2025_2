import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { getEnvVar } from "./env";

/**
 * Creates a Supabase client bound to a NextRequest/NextResponse cookie pair.
 * Used exclusively in proxy.ts (root) for session refresh at the edge.
 *
 * Returns both the supabase client and the mutable response so that
 * proxy.ts can copy the refreshed Set-Cookie headers onto any redirect response.
 */
export function createProxyClient(request: NextRequest) {
  // Start with a passthrough response; Supabase will mutate its cookies.
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    getEnvVar("NEXT_PUBLIC_SUPABASE_URL"),
    getEnvVar("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          // Write cookies to both the request (for upstream) and the response
          // (for the browser). This is the correct @supabase/ssr proxy pattern.
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  return { supabase, response };
}

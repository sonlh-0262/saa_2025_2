import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getEnvVar } from "./env";

/**
 * Creates a Supabase client for use in Server Components, Route Handlers,
 * and Server Actions. Uses Next.js 16 async cookies() API for session management.
 *
 * The setAll catch block is required because Server Components are read-only
 * and cannot set cookies — only Server Actions and Route Handlers can.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    getEnvVar("NEXT_PUBLIC_SUPABASE_URL"),
    getEnvVar("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // setAll is called from a Server Component — cookies cannot be
            // set during rendering. This is expected and safe to ignore.
            // The session will still be refreshed in proxy.ts.
          }
        },
      },
    }
  );
}

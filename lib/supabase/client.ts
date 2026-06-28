import { createBrowserClient } from "@supabase/ssr";
import { getEnvVar } from "./env";

/**
 * Creates a Supabase client for use in Client Components (browser).
 * Uses @supabase/ssr's browser client for cookie-based session management.
 */
export function createClient() {
  return createBrowserClient(
    getEnvVar("NEXT_PUBLIC_SUPABASE_URL"),
    getEnvVar("NEXT_PUBLIC_SUPABASE_ANON_KEY")
  );
}

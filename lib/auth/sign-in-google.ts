"use client";

import { createClient } from "@/lib/supabase/client";
import type { AuthError } from "@supabase/supabase-js";

interface SignInGoogleOptions {
  /** Full redirect URL, e.g. `${window.location.origin}/auth/callback` */
  redirectTo: string;
}

interface SignInGoogleResult {
  error: AuthError | null;
}

/**
 * Initiates the Google OAuth sign-in flow via Supabase.
 * This is a browser-client call — use only in Client Components.
 *
 * On success, Supabase redirects the browser to Google's consent screen.
 * On failure, returns the error so the caller can display an inline message.
 */
export async function signInWithGoogle(
  options: SignInGoogleOptions
): Promise<SignInGoogleResult> {
  const supabase = createClient();

  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: options.redirectTo,
    },
  });

  return { error: error ?? null };
}

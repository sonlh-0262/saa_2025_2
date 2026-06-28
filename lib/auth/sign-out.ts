"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Server Action: signs the current user out by clearing their Supabase session,
 * then redirects to the login page.
 */
export async function signOut(): Promise<never> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    // Log but do not block the redirect — the user should still leave the app.
    console.error("Supabase signOut failed:", error.message);
  }
  redirect("/login");
}

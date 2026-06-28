import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Root route. Sends the user to the right place based on auth state so there
 * is no double-hop through the proxy: authenticated → /todo, otherwise → /login.
 */
export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  redirect(user ? "/todo" : "/login");
}

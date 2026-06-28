import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * OAuth callback route handler.
 *
 * Supabase redirects here after Google consent with a short-lived `code`.
 * This handler exchanges the code for a session cookie, then sends the user
 * to their intended destination (or /todo by default).
 *
 * Security: the `next` param is validated as a relative path to prevent
 * open-redirect attacks.
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next") ?? "/todo";

  // Validate the `next` redirect target: must be relative (starts with /)
  // and must not be protocol-relative (starts with //).
  const isSafeNext =
    nextParam.startsWith("/") && !nextParam.startsWith("//");
  const safeNext = isSafeNext ? nextParam : "/todo";

  // No code present — Supabase error or user cancelled.
  if (!code) {
    return NextResponse.redirect(new URL("/login?error=oauth", origin));
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      return NextResponse.redirect(new URL("/login?error=oauth", origin));
    }

    return NextResponse.redirect(new URL(safeNext, origin));
  } catch {
    return NextResponse.redirect(new URL("/login?error=oauth", origin));
  }
}

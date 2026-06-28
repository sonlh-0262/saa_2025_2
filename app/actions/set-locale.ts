"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { isSupportedLocale, type BcpLocale } from "@/i18n/locale";

/**
 * Server Action: sets the NEXT_LOCALE cookie and revalidates the page
 * so the server re-renders with the new locale.
 *
 * Input is validated against the supported-locale allow-list to prevent
 * arbitrary cookie injection.
 */
export async function setLocale(locale: string): Promise<void> {
  if (!isSupportedLocale(locale)) {
    throw new Error(`Unsupported locale: "${locale}"`);
  }

  const validLocale: BcpLocale = locale;
  const cookieStore = await cookies();

  cookieStore.set("NEXT_LOCALE", validLocale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365, // 1 year
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  // Revalidate the login page so next-intl re-reads the cookie on the server.
  revalidatePath("/login");
}

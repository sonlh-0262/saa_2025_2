import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";
import { DEFAULT_LOCALE, isSupportedLocale, type BcpLocale } from "./locale";

/**
 * next-intl request config (App Router, cookie-based locale — no URL segment).
 * Reads the NEXT_LOCALE cookie on every server request; falls back to "vi".
 */
export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const rawLocale = cookieStore.get("NEXT_LOCALE")?.value ?? "";

  const locale: BcpLocale = isSupportedLocale(rawLocale)
    ? rawLocale
    : DEFAULT_LOCALE;

  const messages = (await import(`../messages/${locale}.json`)).default;

  return { locale, messages };
});

/**
 * Locale mapping utilities.
 *
 * The UI uses "VN" | "EN" (uppercase, matching the flag label).
 * next-intl and the NEXT_LOCALE cookie use "vi" | "en" (BCP-47).
 *
 * All conversions go through this single module to prevent type drift.
 */

export const SUPPORTED_LOCALES = ["vi", "en"] as const;
export type BcpLocale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: BcpLocale = "vi";

/** UI locale type — used by LoginHeader and LoginPage. */
export type UiLocale = "VN" | "EN";

const UI_TO_BCP: Record<UiLocale, BcpLocale> = {
  VN: "vi",
  EN: "en",
};

const BCP_TO_UI: Record<BcpLocale, UiLocale> = {
  vi: "VN",
  en: "EN",
};

/** Convert a UI locale ("VN" | "EN") to a BCP-47 locale ("vi" | "en"). */
export function uiToBcp(uiLocale: UiLocale): BcpLocale {
  return UI_TO_BCP[uiLocale];
}

/** Convert a BCP-47 locale ("vi" | "en") to a UI locale ("VN" | "EN"). */
export function bcpToUi(bcpLocale: BcpLocale): UiLocale {
  return BCP_TO_UI[bcpLocale];
}

/** Validate that a string is a supported BCP-47 locale. */
export function isSupportedLocale(value: string): value is BcpLocale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

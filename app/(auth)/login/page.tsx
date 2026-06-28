"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { LoginHeader, type Locale } from "./components/login-header";
import { LoginKeyvisual } from "./components/login-keyvisual";
import { LoginHero } from "./components/login-hero";
import { LoginFooter } from "./components/login-footer";
import { signInWithGoogle } from "@/lib/auth/sign-in-google";
import { setLocale } from "@/app/actions/set-locale";
import { bcpToUi, uiToBcp } from "@/i18n/locale";

/**
 * Login page — controller layer.
 * Wires the existing presentational components to real OAuth and i18n behavior.
 */
export default function LoginPage() {
  const t = useTranslations("login");
  const bcpLocale = useLocale();
  const searchParams = useSearchParams();
  const [isLocaleSwitching, startTransition] = useTransition();

  // Derive UI locale ("VN" | "EN") from next-intl's BCP-47 locale.
  const currentUiLocale: Locale = bcpToUi(
    bcpLocale === "en" ? "en" : "vi"
  );

  const [loading, setLoading] = useState(false);

  // Initialize error directly from searchParams to avoid setState-in-effect.
  // ?error=oauth is set by the OAuth callback route on failure (Phase 3).
  const initialError =
    searchParams.get("error") === "oauth" ? t("error") : null;
  const [error, setError] = useState<string | null>(initialError);

  async function handleLoginClick() {
    // Clear any prior error before attempting again (BR-003).
    setError(null);
    setLoading(true);

    const { error: authError } = await signInWithGoogle({
      redirectTo: `${window.location.origin}/auth/callback`,
    });

    if (authError) {
      setError(t("error"));
      setLoading(false);
    }
    // On success, Supabase redirects the browser — leave loading=true
    // so the button stays disabled until navigation completes.
  }

  function handleLocaleChange(uiLocale: Locale) {
    const bcp = uiToBcp(uiLocale);
    // Use a transition so the locale switch doesn't block the UI thread.
    startTransition(() => {
      setLocale(bcp).catch((err) =>
        console.error("Failed to set locale:", err)
      );
    });
  }

  return (
    // mm:662:14387
    <main
      className="relative w-full flex flex-col"
      style={{
        minHeight: "100vh",
        backgroundColor: "#00101A",
      }}
    >
      {/* Background layers (z-0 to z-1): fills entire viewport */}
      <LoginKeyvisual />

      {/* Header — fixed height, absolute positioned over background */}
      <LoginHeader
        locale={currentUiLocale}
        onLocaleChange={handleLocaleChange}
        busy={isLocaleSwitching}
      />

      {/* Hero — grows to fill remaining space between header and footer */}
      {/* mm:662:14393 */}
      <div
        className="relative z-[2] flex flex-col flex-1"
        style={{
          // Match Figma: 80px header + visible area = 88px top offset
          paddingTop: "80px",
          // Footer height (~91px) is accounted for with paddingBottom
          paddingBottom: "91px",
        }}
      >
        <LoginHero
          onLoginClick={handleLoginClick}
          loading={loading}
          error={error ?? undefined}
        />
      </div>

      {/* Footer — absolute at bottom */}
      <LoginFooter />
    </main>
  );
}

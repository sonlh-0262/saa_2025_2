"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { IconGoogle } from "./icon-google";

interface LoginHeroProps {
  /** Called when the user clicks "LOGIN With Google". Backend track wires OAuth. */
  onLoginClick?: () => void;
  /** When true, button shows a loading spinner and is disabled. */
  loading?: boolean;
  /** When true, button is non-interactive (e.g. during session restore). */
  disabled?: boolean;
  /**
   * Inline error message to display below the login button.
   * Rendered with role="alert" for screen reader accessibility.
   */
  error?: string;
}

// mm:662:14393
export function LoginHero({
  onLoginClick,
  loading = false,
  disabled = false,
  error,
}: LoginHeroProps) {
  const t = useTranslations("login");
  const isDisabled = loading || disabled;

  return (
    // mm:662:14393 — main content section, fills the space between header and footer
    <section
      className="flex flex-col flex-1 w-full"
      style={{
        // Figma: padding 96px top/bottom, 144px left/right
        // Responsive: reduce padding on smaller viewports
        padding: "clamp(48px, 6vw, 96px) clamp(24px, 10vw, 144px)",
        gap: "120px",
        minHeight: "calc(100vh - 80px - 91px)",
      }}
    >
      {/* mm:662:14394 — inner content frame, max 1152px centered */}
      <div
        className="flex flex-col justify-center w-full flex-1"
        style={{
          maxWidth: "1152px",
          margin: "0 auto",
          gap: "clamp(40px, 5vw, 80px)",
        }}
      >
        {/* mm:662:14395 — Key Visual: ROOT FURTHER logo image */}
        <div
          className="flex flex-col"
          style={{ gap: "24px", width: "100%" }}
        >
          {/* mm:2939:9548 */}
          <div
            style={{
              width: "min(451px, 80vw)",
              height: "clamp(100px, 17vw, 200px)",
              position: "relative",
            }}
          >
            <Image
              src="/login/root-further-logo.png"
              alt="ROOT FURTHER"
              fill
              style={{ objectFit: "contain", objectPosition: "left center" }}
              priority
            />
          </div>
        </div>

        {/* mm:662:14755 — content text + CTA */}
        <div
          className="flex flex-col"
          style={{
            gap: "24px",
            maxWidth: "496px",
            paddingLeft: "clamp(0px, 1vw, 16px)",
          }}
        >
          {/* mm:662:14753 — subtitle + tagline */}
          <p
            style={{
              fontSize: "clamp(16px, 1.4vw, 20px)",
              fontFamily: "var(--font-montserrat, Montserrat, sans-serif)",
              fontWeight: 700,
              lineHeight: "clamp(28px, 2.8vw, 40px)",
              letterSpacing: "0.5px",
              color: "rgba(255, 255, 255, 1)",
              margin: 0,
              maxWidth: "100%",
            }}
          >
            {t("subtitle")}
            <br />
            {t("tagline")}
          </p>

          {/* mm:662:14425 — login button wrapper */}
          <div className="flex flex-col" style={{ gap: "12px" }}>
            {/* mm:662:14426 */}
            <button
              type="button"
              onClick={onLoginClick}
              disabled={isDisabled}
              aria-busy={loading}
              className={[
                "flex items-center justify-start rounded-lg transition-all duration-200",
                isDisabled
                  ? "cursor-not-allowed opacity-60"
                  : [
                      "cursor-pointer",
                      "hover:shadow-[0_4px_20px_rgba(255,234,158,0.45)]",
                      "hover:-translate-y-0.5",
                      "active:translate-y-0",
                      "active:shadow-none",
                      "focus-visible:outline-none",
                      "focus-visible:ring-2",
                      "focus-visible:ring-[#FFEA9E]/70",
                    ].join(" "),
              ]
                .filter(Boolean)
                .join(" ")}
              style={{
                gap: "8px",
                width: "305px",
                maxWidth: "100%",
                height: "60px",
                padding: "16px 24px",
                backgroundColor: "rgba(255, 234, 158, 1)",
                borderRadius: "8px",
                border: "none",
              }}
            >
              {/* mm:I662:14426;186:1935 — text wrapper */}
              <span
                className="flex items-center flex-1 min-w-0"
                style={{ gap: "4px", height: "28px" }}
              >
                {/* mm:I662:14426;186:1568 */}
                <span
                  style={{
                    fontSize: "22px",
                    fontFamily: "var(--font-montserrat, Montserrat, sans-serif)",
                    fontWeight: 700,
                    lineHeight: "28px",
                    letterSpacing: "0px",
                    color: "rgba(0, 16, 26, 1)",
                    whiteSpace: "nowrap",
                  }}
                >
                  {loading ? t("loading") : t("button")}
                </span>
              </span>

              {/* mm:I662:14426;186:1766 — Google icon */}
              {!loading && (
                <IconGoogle
                  width={24}
                  height={24}
                  aria-hidden="true"
                  style={{ flexShrink: 0 }}
                />
              )}

              {/* Loading spinner (replaces icon when loading=true) */}
              {loading && (
                <span
                  className="inline-block rounded-full border-2 animate-spin"
                  style={{
                    width: "20px",
                    height: "20px",
                    flexShrink: 0,
                    borderColor: "rgba(0,16,26,0.3)",
                    borderTopColor: "rgba(0,16,26,1)",
                  }}
                  aria-hidden="true"
                />
              )}
            </button>

            {/* Inline error message — shown when login fails or ?error=oauth */}
            {error && (
              <p
                role="alert"
                style={{
                  fontSize: "14px",
                  fontFamily: "var(--font-montserrat, Montserrat, sans-serif)",
                  fontWeight: 500,
                  lineHeight: "20px",
                  color: "rgba(255, 100, 100, 1)",
                  margin: 0,
                  maxWidth: "305px",
                }}
              >
                {error}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import Image from "next/image";
import { useState } from "react";
import { IconChevronDown } from "./icon-chevron-down";

export type Locale = "VN" | "EN";

/** Flag asset per locale (see public/login/). */
const FLAG_SRC: Record<Locale, string> = {
  VN: "/login/flag-vn.png",
  EN: "/login/flag-en.png",
};
const FLAG_ALT: Record<Locale, string> = {
  VN: "Vietnam flag",
  EN: "United Kingdom flag",
};

interface LoginHeaderProps {
  /** Currently active locale. Controlled from outside. */
  locale?: Locale;
  /** Called when user selects a locale from the dropdown. Backend track wires cookie/routing. */
  onLocaleChange?: (locale: Locale) => void;
  /** True while a locale switch is in flight — disables the selector to prevent double-fire. */
  busy?: boolean;
}

// mm:662:14391
export function LoginHeader({ locale = "VN", onLocaleChange, busy = false }: LoginHeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  function handleLocaleSelect(selected: Locale) {
    setDropdownOpen(false);
    onLocaleChange?.(selected);
  }

  return (
    // mm:662:14391
    <header
      className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between"
      style={{
        height: "80px",
        // Responsive: match hero padding on small screens
        padding: "12px clamp(24px, 10vw, 144px)",
        backgroundColor: "rgba(11, 15, 18, 0.80)",
      }}
    >
      {/* mm:I662:14391;186:2166 */}
      <div
        className="flex items-center"
        style={{ width: "52px", height: "56px" }}
      >
        {/* mm:I662:14391;178:1033 */}
        <div style={{ width: "52px", height: "48px", position: "relative" }}>
          {/* mm:I662:14391;178:1033;178:1030 */}
          <Image
            src="/login/logo.png"
            alt="Sun* Annual Awards 2025"
            fill
            style={{ objectFit: "contain" }}
            priority
          />
        </div>
      </div>

      {/* mm:I662:14391;186:1601 */}
      <div
        className="relative flex items-center"
        style={{ width: "108px", height: "56px" }}
      >
        {/* mm:I662:14391;186:1696 */}
        {/* mm:I662:14391;186:1696;186:1821 */}
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={dropdownOpen}
          disabled={busy}
          onClick={() => setDropdownOpen((prev) => !prev)}
          className="flex items-center justify-between w-full h-full cursor-pointer rounded transition-colors duration-200 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 disabled:opacity-60 disabled:cursor-not-allowed"
          style={{
            padding: "16px",
            gap: "2px",
            borderRadius: "4px",
          }}
        >
          {/* mm:I662:14391;186:1696;186:1821;186:1937 */}
          <span
            className="flex items-center"
            style={{ gap: "4px", width: "53px", height: "24px" }}
          >
            {/* mm:I662:14391;186:1696;186:1821;186:1709 */}
            <span
              style={{
                width: "24px",
                height: "24px",
                position: "relative",
                display: "inline-block",
                flexShrink: 0,
              }}
            >
              <Image
                src={FLAG_SRC[locale]}
                alt={FLAG_ALT[locale]}
                fill
                style={{ objectFit: "contain" }}
              />
            </span>
            {/* mm:I662:14391;186:1696;186:1821;186:1439 */}
            <span
              style={{
                fontSize: "16px",
                fontFamily: "Montserrat, sans-serif",
                fontWeight: 700,
                lineHeight: "24px",
                letterSpacing: "0.15px",
                color: "rgba(255, 255, 255, 1)",
                textAlign: "center",
              }}
            >
              {locale}
            </span>
          </span>

          {/* mm:I662:14391;186:1696;186:1821;186:1441 */}
          <IconChevronDown
            style={{ color: "rgba(255, 255, 255, 1)", flexShrink: 0 }}
            className={`transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}
          />
        </button>

        {/* Locale dropdown */}
        {dropdownOpen && (
          <ul
            role="listbox"
            aria-label="Select language"
            className="absolute top-full right-0 mt-1 rounded shadow-lg overflow-hidden z-20"
            style={{
              backgroundColor: "rgba(11, 15, 18, 0.95)",
              border: "1px solid rgba(255,255,255,0.1)",
              minWidth: "108px",
            }}
          >
            {(["VN", "EN"] as Locale[]).map((opt) => (
              <li key={opt}>
                <button
                  role="option"
                  aria-selected={locale === opt}
                  type="button"
                  onClick={() => handleLocaleSelect(opt)}
                  className="w-full text-left px-4 py-2 cursor-pointer transition-colors duration-150 hover:bg-white/10"
                  style={{
                    fontSize: "16px",
                    fontFamily: "Montserrat, sans-serif",
                    fontWeight: 700,
                    color: "rgba(255, 255, 255, 1)",
                  }}
                >
                  {opt}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </header>
  );
}

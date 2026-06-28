"use client";

import { useTranslations } from "next-intl";

// mm:662:14447
export function LoginFooter() {
  const t = useTranslations("login");

  return (
    // mm:662:14447
    <footer
      className="absolute bottom-0 left-0 right-0 flex items-center justify-between"
      style={{
        padding: "clamp(24px, 3vw, 40px) clamp(24px, 6.25vw, 90px)",
        borderTop: "1px solid #2E3940",
      }}
    >
      {/* mm:I662:14447;342:1413 */}
      <p
        className="w-full text-center"
        style={{
          fontSize: "16px",
          fontFamily: "Montserrat Alternates, sans-serif",
          fontWeight: 700,
          lineHeight: "24px",
          color: "rgba(255, 255, 255, 1)",
          margin: 0,
        }}
      >
        {t("footer")}
      </p>
    </footer>
  );
}

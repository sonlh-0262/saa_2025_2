import { describe, it, expect } from "vitest";
import {
  uiToBcp,
  bcpToUi,
  isSupportedLocale,
  SUPPORTED_LOCALES,
  DEFAULT_LOCALE,
  type UiLocale,
  type BcpLocale,
} from "../locale";

describe("Locale Mapping — locale.ts", () => {
  describe("Constants", () => {
    it("should define SUPPORTED_LOCALES", () => {
      expect(SUPPORTED_LOCALES).toEqual(["vi", "en"]);
    });

    it("should define DEFAULT_LOCALE as 'vi'", () => {
      expect(DEFAULT_LOCALE).toBe("vi");
    });

    it("requirement BR-004: default locale is VN (vi in BCP)", () => {
      expect(DEFAULT_LOCALE).toBe("vi");
    });
  });

  describe("uiToBcp() — UI to BCP-47 conversion", () => {
    it("should convert VN to vi", () => {
      expect(uiToBcp("VN")).toBe("vi");
    });

    it("should convert EN to en", () => {
      expect(uiToBcp("EN")).toBe("en");
    });

    it("should return correct BCP locale for all UI locales", () => {
      const uiLocales: UiLocale[] = ["VN", "EN"];
      uiLocales.forEach((locale) => {
        const result = uiToBcp(locale);
        expect(SUPPORTED_LOCALES).toContain(result);
      });
    });

    it("should be bidirectional with bcpToUi", () => {
      const uiLocales: UiLocale[] = ["VN", "EN"];
      uiLocales.forEach((ui) => {
        const bcp = uiToBcp(ui);
        const backToUi = bcpToUi(bcp);
        expect(backToUi).toBe(ui);
      });
    });
  });

  describe("bcpToUi() — BCP-47 to UI conversion", () => {
    it("should convert vi to VN", () => {
      expect(bcpToUi("vi")).toBe("VN");
    });

    it("should convert en to EN", () => {
      expect(bcpToUi("en")).toBe("EN");
    });

    it("should return correct UI locale for all BCP locales", () => {
      const bcpLocales: BcpLocale[] = ["vi", "en"];
      bcpLocales.forEach((locale) => {
        const result = bcpToUi(locale);
        expect(["VN", "EN"]).toContain(result);
      });
    });

    it("should be bidirectional with uiToBcp", () => {
      const bcpLocales: BcpLocale[] = ["vi", "en"];
      bcpLocales.forEach((bcp) => {
        const ui = bcpToUi(bcp);
        const backToBcp = uiToBcp(ui);
        expect(backToBcp).toBe(bcp);
      });
    });
  });

  describe("isSupportedLocale() — validation", () => {
    it("should return true for supported BCP locales", () => {
      expect(isSupportedLocale("vi")).toBe(true);
      expect(isSupportedLocale("en")).toBe(true);
    });

    it("should return false for unsupported locales", () => {
      expect(isSupportedLocale("fr")).toBe(false);
      expect(isSupportedLocale("de")).toBe(false);
      expect(isSupportedLocale("VN")).toBe(false); // UI locale, not BCP
      expect(isSupportedLocale("EN")).toBe(false);
    });

    it("should return false for invalid input", () => {
      expect(isSupportedLocale("")).toBe(false);
      expect(isSupportedLocale("viet")).toBe(false);
      expect(isSupportedLocale("eng")).toBe(false);
      expect(isSupportedLocale(null as any)).toBe(false);
      expect(isSupportedLocale(undefined as any)).toBe(false);
    });

    it("should be case-sensitive", () => {
      expect(isSupportedLocale("VI")).toBe(false);
      expect(isSupportedLocale("EN")).toBe(false);
      expect(isSupportedLocale("Vi")).toBe(false);
    });

    it("should guard the type system", () => {
      const value = "vi";
      if (isSupportedLocale(value)) {
        // TypeScript should recognize value as BcpLocale here
        const result: BcpLocale = value;
        expect(result).toBe("vi");
      }
    });
  });

  describe("Round-trip conversions", () => {
    it("VN -> vi -> VN should be idempotent", () => {
      const original: UiLocale = "VN";
      const bcp = uiToBcp(original);
      const roundTrip = bcpToUi(bcp);
      expect(roundTrip).toBe(original);
    });

    it("EN -> en -> EN should be idempotent", () => {
      const original: UiLocale = "EN";
      const bcp = uiToBcp(original);
      const roundTrip = bcpToUi(bcp);
      expect(roundTrip).toBe(original);
    });

    it("vi -> VN -> vi should be idempotent", () => {
      const original: BcpLocale = "vi";
      const ui = bcpToUi(original);
      const roundTrip = uiToBcp(ui);
      expect(roundTrip).toBe(original);
    });

    it("en -> EN -> en should be idempotent", () => {
      const original: BcpLocale = "en";
      const ui = bcpToUi(original);
      const roundTrip = uiToBcp(ui);
      expect(roundTrip).toBe(original);
    });
  });

  describe("Requirement BR-004: Default locale fallback", () => {
    it("should fallback to VN (vi) when no locale is set", () => {
      // This is a constant, not a function; application code should use this
      expect(DEFAULT_LOCALE).toBe("vi");
      expect(bcpToUi(DEFAULT_LOCALE)).toBe("VN");
    });

    it("should accept vi from cookie and convert to UI VN", () => {
      const bcpFromCookie: BcpLocale = "vi";
      const uiLocale = bcpToUi(bcpFromCookie);
      expect(uiLocale).toBe("VN");
    });
  });

  describe("Integration: set-locale action flow", () => {
    it("should validate user input before setting cookie", () => {
      // Simulates: user selects "EN" in UI -> convert to "en" -> validate before cookie
      const userSelection: UiLocale = "EN";
      const bcpValue = uiToBcp(userSelection);
      const isValid = isSupportedLocale(bcpValue);
      expect(isValid).toBe(true);
      expect(bcpValue).toBe("en");
    });

    it("should reject invalid locale before setting cookie", () => {
      const invalidInput = "fr";
      const isValid = isSupportedLocale(invalidInput);
      expect(isValid).toBe(false);
    });
  });

  describe("Requirement US002 & SC-003: Language switch", () => {
    it("should support switching from VN to EN", () => {
      expect(uiToBcp("VN")).toBe("vi");
      expect(uiToBcp("EN")).toBe("en");
    });

    it("should support switching from EN back to VN", () => {
      expect(uiToBcp("EN")).toBe("en");
      expect(uiToBcp("VN")).toBe("vi");
    });

    it("SC-004: should maintain locale persistence via cookie value", () => {
      // Cookie value is BCP (vi or en), not UI locale
      const cookieValue = "en";
      expect(isSupportedLocale(cookieValue)).toBe(true);
      expect(bcpToUi(cookieValue as BcpLocale)).toBe("EN");
    });
  });
});

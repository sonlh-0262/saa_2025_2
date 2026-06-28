import { describe, it, expect } from "vitest";
import viMessages from "@/messages/vi.json";
import enMessages from "@/messages/en.json";

describe("i18n Messages — messages/*.json", () => {
  const REQUIRED_LOGIN_KEYS = [
    "subtitle",
    "tagline",
    "button",
    "footer",
    "error",
    "loading",
  ];

  describe("Vietnamese locale (vi.json)", () => {
    it("should have login section", () => {
      expect(viMessages).toHaveProperty("login");
      expect(typeof viMessages.login).toBe("object");
    });

    it("should contain all required login keys", () => {
      const loginKeys = Object.keys(viMessages.login);
      REQUIRED_LOGIN_KEYS.forEach((key) => {
        expect(loginKeys).toContain(key);
      });
    });

    it("should have non-empty values for all login keys", () => {
      REQUIRED_LOGIN_KEYS.forEach((key) => {
        const value = (viMessages.login as any)[key];
        expect(value).toBeTruthy();
        expect(typeof value).toBe("string");
        expect(value.length).toBeGreaterThan(0);
      });
    });

    it("should have Vietnamese text", () => {
      expect(viMessages.login.subtitle).toContain("SAA 2025");
      expect(viMessages.login.error).toContain("không");
    });
  });

  describe("English locale (en.json)", () => {
    it("should have login section", () => {
      expect(enMessages).toHaveProperty("login");
      expect(typeof enMessages.login).toBe("object");
    });

    it("should contain all required login keys", () => {
      const loginKeys = Object.keys(enMessages.login);
      REQUIRED_LOGIN_KEYS.forEach((key) => {
        expect(loginKeys).toContain(key);
      });
    });

    it("should have non-empty values for all login keys", () => {
      REQUIRED_LOGIN_KEYS.forEach((key) => {
        const value = (enMessages.login as any)[key];
        expect(value).toBeTruthy();
        expect(typeof value).toBe("string");
        expect(value.length).toBeGreaterThan(0);
      });
    });

    it("should have English text", () => {
      expect(enMessages.login.subtitle).toContain("SAA 2025");
      expect(enMessages.login.button).toContain("LOGIN");
    });
  });

  describe("Parity between locales", () => {
    it("should have same keys in both locales", () => {
      const viKeys = Object.keys(viMessages.login);
      const enKeys = Object.keys(enMessages.login);
      expect(viKeys).toEqual(expect.arrayContaining(enKeys));
      expect(enKeys).toEqual(expect.arrayContaining(viKeys));
    });

    it("should have subtitle key in both locales", () => {
      expect(viMessages.login).toHaveProperty("subtitle");
      expect(enMessages.login).toHaveProperty("subtitle");
    });

    it("should have tagline key in both locales", () => {
      expect(viMessages.login).toHaveProperty("tagline");
      expect(enMessages.login).toHaveProperty("tagline");
    });

    it("should have button key in both locales", () => {
      expect(viMessages.login).toHaveProperty("button");
      expect(enMessages.login).toHaveProperty("button");
    });

    it("should have footer key in both locales", () => {
      expect(viMessages.login).toHaveProperty("footer");
      expect(enMessages.login).toHaveProperty("footer");
    });

    it("should have error key in both locales", () => {
      expect(viMessages.login).toHaveProperty("error");
      expect(enMessages.login).toHaveProperty("error");
    });

    it("should have loading key in both locales", () => {
      expect(viMessages.login).toHaveProperty("loading");
      expect(enMessages.login).toHaveProperty("loading");
    });
  });

  describe("Requirement BR-003: Error message text", () => {
    it("should have consistent error message across locales", () => {
      // Error message must be shown when login fails
      expect(viMessages.login.error).toBeTruthy();
      expect(enMessages.login.error).toBeTruthy();
    });

    it("Vietnamese error message should match spec", () => {
      // Spec: "Đăng nhập không thành công. Vui lòng thử lại."
      expect(viMessages.login.error).toBe(
        "Đăng nhập không thành công. Vui lòng thử lại."
      );
    });

    it("English error message should be appropriate", () => {
      expect(enMessages.login.error).toContain("failed");
    });
  });

  describe("Requirement US001: Screen content", () => {
    it("should have title/logo text", () => {
      // "ROOT FURTHER" is from the image, but subtitle is localized
      expect(viMessages.login.subtitle).toBeTruthy();
      expect(enMessages.login.subtitle).toBeTruthy();
    });

    it("should have tagline text", () => {
      expect(viMessages.login.tagline).toBeTruthy();
      expect(enMessages.login.tagline).toBeTruthy();
    });

    it("should have button text", () => {
      expect(viMessages.login.button).toBeTruthy();
      expect(enMessages.login.button).toBeTruthy();
    });

    it("should have footer text", () => {
      expect(viMessages.login.footer).toBeTruthy();
      expect(enMessages.login.footer).toBeTruthy();
    });
  });

  describe("Requirement US002: Language selector default", () => {
    it("should have Vietnamese subtitle by default", () => {
      expect(viMessages.login.subtitle).toBe(
        "Bắt đầu hành trình của bạn cùng SAA 2025."
      );
    });

    it("should have Vietnamese footer by default", () => {
      expect(viMessages.login.footer).toBe(
        "Bản quyền thuộc về Sun* © 2025"
      );
    });
  });

  describe("Valid JSON structure", () => {
    it("should be valid JSON object for vi", () => {
      expect(viMessages).toBeDefined();
      expect(typeof viMessages).toBe("object");
      expect(!Array.isArray(viMessages)).toBe(true);
    });

    it("should be valid JSON object for en", () => {
      expect(enMessages).toBeDefined();
      expect(typeof enMessages).toBe("object");
      expect(!Array.isArray(enMessages)).toBe(true);
    });

    it("should have nested structure", () => {
      expect(viMessages.login).toBeDefined();
      expect(enMessages.login).toBeDefined();
    });
  });
});

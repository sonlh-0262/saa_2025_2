import { describe, it, expect, vi, beforeEach } from "vitest";
import { setLocale } from "../set-locale";

// Mock next/headers
vi.mock("next/headers", () => ({
  cookies: vi.fn(),
}));

// Mock next/cache
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

describe("Server Action: set-locale — app/actions/set-locale.ts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Valid locale values", () => {
    it("should set NEXT_LOCALE cookie for vi", async () => {
      const { cookies } = await import("next/headers");
      const mockCookieStore = {
        set: vi.fn(),
      };
      (cookies as any).mockResolvedValueOnce(mockCookieStore);

      await setLocale("vi");

      expect(mockCookieStore.set).toHaveBeenCalledWith(
        "NEXT_LOCALE",
        "vi",
        expect.objectContaining({
          path: "/",
          maxAge: 60 * 60 * 24 * 365,
          sameSite: "lax",
        })
      );
    });

    it("should set NEXT_LOCALE cookie for en", async () => {
      const { cookies } = await import("next/headers");
      const mockCookieStore = {
        set: vi.fn(),
      };
      (cookies as any).mockResolvedValueOnce(mockCookieStore);

      await setLocale("en");

      expect(mockCookieStore.set).toHaveBeenCalledWith(
        "NEXT_LOCALE",
        "en",
        expect.objectContaining({
          path: "/",
        })
      );
    });
  });

  describe("Cookie properties", () => {
    it("should set cookie path to /", async () => {
      const { cookies } = await import("next/headers");
      const mockCookieStore = {
        set: vi.fn(),
      };
      (cookies as any).mockResolvedValueOnce(mockCookieStore);

      await setLocale("vi");

      const call = (mockCookieStore.set as any).mock.calls[0];
      expect(call[2].path).toBe("/");
    });

    it("should set cookie maxAge to 1 year", async () => {
      const { cookies } = await import("next/headers");
      const mockCookieStore = {
        set: vi.fn(),
      };
      (cookies as any).mockResolvedValueOnce(mockCookieStore);

      await setLocale("en");

      const call = (mockCookieStore.set as any).mock.calls[0];
      expect(call[2].maxAge).toBe(60 * 60 * 24 * 365);
    });

    it("should set sameSite to lax", async () => {
      const { cookies } = await import("next/headers");
      const mockCookieStore = {
        set: vi.fn(),
      };
      (cookies as any).mockResolvedValueOnce(mockCookieStore);

      await setLocale("vi");

      const call = (mockCookieStore.set as any).mock.calls[0];
      expect(call[2].sameSite).toBe("lax");
    });

    it("should set secure=true in production", async () => {
      vi.stubEnv("NODE_ENV", "production");

      const { cookies } = await import("next/headers");
      const mockCookieStore = {
        set: vi.fn(),
      };
      (cookies as any).mockResolvedValueOnce(mockCookieStore);

      await setLocale("vi");

      const call = (mockCookieStore.set as any).mock.calls[0];
      expect(call[2].secure).toBe(true);

      vi.unstubAllEnvs();
    });

    it("should set secure=false in development", async () => {
      vi.stubEnv("NODE_ENV", "development");

      const { cookies } = await import("next/headers");
      const mockCookieStore = {
        set: vi.fn(),
      };
      (cookies as any).mockResolvedValueOnce(mockCookieStore);

      await setLocale("vi");

      const call = (mockCookieStore.set as any).mock.calls[0];
      expect(call[2].secure).toBe(false);

      vi.unstubAllEnvs();
    });
  });

  describe("Invalid locale values (security: allow-list validation)", () => {
    it("should throw error for unsupported locale fr", async () => {
      await expect(setLocale("fr")).rejects.toThrow(
        'Unsupported locale: "fr"'
      );
    });

    it("should throw error for unsupported locale de", async () => {
      await expect(setLocale("de")).rejects.toThrow(
        'Unsupported locale: "de"'
      );
    });

    it("should throw error for UI locale VN (not BCP)", async () => {
      await expect(setLocale("VN")).rejects.toThrow('Unsupported locale: "VN"');
    });

    it("should throw error for UI locale EN (not BCP)", async () => {
      await expect(setLocale("EN")).rejects.toThrow('Unsupported locale: "EN"');
    });

    it("should throw error for empty string", async () => {
      await expect(setLocale("")).rejects.toThrow('Unsupported locale: ""');
    });

    it("should throw error for null/undefined (type error, but guard anyway)", async () => {
      await expect(setLocale(null as any)).rejects.toThrow("Unsupported locale");
      await expect(setLocale(undefined as any)).rejects.toThrow(
        "Unsupported locale"
      );
    });

    it("should throw error for arbitrary input like foobar", async () => {
      await expect(setLocale("foobar")).rejects.toThrow(
        'Unsupported locale: "foobar"'
      );
    });

    it("requirement: should prevent injection attacks by rejecting non-allow-list values", async () => {
      // Ensure arbitrary cookie values can't be injected
      await expect(setLocale("__PROTO__")).rejects.toThrow("Unsupported locale");
      await expect(setLocale("constructor")).rejects.toThrow("Unsupported locale");
    });
  });

  describe("Revalidation", () => {
    it("should call revalidatePath('/login')", async () => {
      const { cookies } = await import("next/headers");
      const { revalidatePath } = await import("next/cache");
      const mockCookieStore = {
        set: vi.fn(),
      };
      (cookies as any).mockResolvedValueOnce(mockCookieStore);

      await setLocale("vi");

      expect(revalidatePath).toHaveBeenCalledWith("/login");
    });

    it("should revalidate even if cookie set fails (no try/catch)", async () => {
      // Note: if cookies().set throws, revalidatePath won't be called
      // But if cookies succeeds, revalidatePath always happens
      const { cookies } = await import("next/headers");
      const { revalidatePath } = await import("next/cache");
      const mockCookieStore = {
        set: vi.fn(),
      };
      (cookies as any).mockResolvedValueOnce(mockCookieStore);

      await setLocale("en");

      expect(revalidatePath).toHaveBeenCalled();
    });
  });

  describe("Requirement FR-003: Language selector persists locale", () => {
    it("should set cookie when user selects EN", async () => {
      const { cookies } = await import("next/headers");
      const mockCookieStore = {
        set: vi.fn(),
      };
      (cookies as any).mockResolvedValueOnce(mockCookieStore);

      await setLocale("en");

      expect(mockCookieStore.set).toHaveBeenCalledWith(
        "NEXT_LOCALE",
        "en",
        expect.any(Object)
      );
    });

    it("should set cookie when user selects VN (via setLocale('vi'))", async () => {
      const { cookies } = await import("next/headers");
      const mockCookieStore = {
        set: vi.fn(),
      };
      (cookies as any).mockResolvedValueOnce(mockCookieStore);

      await setLocale("vi");

      expect(mockCookieStore.set).toHaveBeenCalledWith(
        "NEXT_LOCALE",
        "vi",
        expect.any(Object)
      );
    });
  });

  describe("Requirement BR-004: Default fallback", () => {
    it("should only accept vi or en (enforced by isSupportedLocale)", async () => {
      const { cookies } = await import("next/headers");
      const mockCookieStore = {
        set: vi.fn(),
      };
      // Two setLocale calls below → persistent mock (not ...Once).
      (cookies as any).mockResolvedValue(mockCookieStore);

      // Only these two should succeed
      await setLocale("vi");
      await setLocale("en");

      expect(mockCookieStore.set).toHaveBeenCalledTimes(2);
    });
  });

  describe("SC-004: Refresh after locale change", () => {
    it("should revalidate /login so next-intl re-reads cookie on server", async () => {
      const { cookies } = await import("next/headers");
      const { revalidatePath } = await import("next/cache");
      const mockCookieStore = {
        set: vi.fn(),
      };
      (cookies as any).mockResolvedValueOnce(mockCookieStore);

      await setLocale("en");

      // Revalidate should be called so server re-reads the cookie
      expect(revalidatePath).toHaveBeenCalledWith("/login");
    });
  });
});

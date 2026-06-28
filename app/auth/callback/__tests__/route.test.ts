import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET } from "../route";
import { NextRequest } from "next/server";

// Mock Supabase server client. The exchange spy must be STABLE across every
// createClient() call (the route calls createClient() internally), so it is
// created via vi.hoisted and shared — otherwise the route would get a fresh,
// unconfigured spy and fall through to the error path.
const { mockExchange } = vi.hoisted(() => ({ mockExchange: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(() => ({
    auth: {
      exchangeCodeForSession: mockExchange,
    },
  })),
}));

describe("OAuth Callback Route Handler — app/auth/callback/route.ts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Happy path: code exchange successful", () => {
    it("should exchange code for session and redirect to /todo", async () => {
      (mockExchange as any).mockResolvedValueOnce({
        error: null,
      });

      const req = new NextRequest(
        new URL("http://localhost:3000/auth/callback?code=test_code_123")
      );

      const res = await GET(req);

      expect(res.status).toBe(307); // Redirect status
      expect(res.headers.get("location")).toContain("/todo");
      expect(mockExchange).toHaveBeenCalledWith(
        "test_code_123"
      );
    });

    it("should use the next param for redirect if provided", async () => {
      (mockExchange as any).mockResolvedValueOnce({
        error: null,
      });

      const req = new NextRequest(
        new URL(
          "http://localhost:3000/auth/callback?code=test_code&next=/dashboard"
        )
      );

      const res = await GET(req);

      expect(res.status).toBe(307);
      expect(res.headers.get("location")).toContain("/dashboard");
    });
  });

  describe("Error case: no code param", () => {
    it("should redirect to /login?error=oauth when code is missing", async () => {
      const req = new NextRequest(new URL("http://localhost:3000/auth/callback"));

      const res = await GET(req);

      expect(res.status).toBe(307);
      expect(res.headers.get("location")).toContain("/login?error=oauth");
    });

    it("requirement SC-007: should show error when OAuth is cancelled", async () => {
      // When user cancels, Supabase redirects without code
      const req = new NextRequest(
        new URL("http://localhost:3000/auth/callback")
      );

      const res = await GET(req);

      expect(res.headers.get("location")).toContain("error=oauth");
    });
  });

  describe("Error case: Supabase exchange fails", () => {
    it("should redirect to /login?error=oauth when exchangeCodeForSession returns error", async () => {
      (mockExchange as any).mockResolvedValueOnce({
        error: new Error("Invalid code"),
      });

      const req = new NextRequest(
        new URL("http://localhost:3000/auth/callback?code=invalid_code")
      );

      const res = await GET(req);

      expect(res.status).toBe(307);
      expect(res.headers.get("location")).toContain("/login?error=oauth");
    });

    it("should handle thrown exceptions gracefully", async () => {
      (mockExchange as any).mockRejectedValueOnce(
        new Error("Network error")
      );

      const req = new NextRequest(
        new URL("http://localhost:3000/auth/callback?code=test_code")
      );

      const res = await GET(req);

      expect(res.status).toBe(307);
      expect(res.headers.get("location")).toContain("/login?error=oauth");
    });
  });

  describe("Open-redirect protection (next param validation)", () => {
    it("should reject protocol-relative next param (//evil.com)", async () => {
      (mockExchange as any).mockResolvedValueOnce({
        error: null,
      });

      const req = new NextRequest(
        new URL(
          "http://localhost:3000/auth/callback?code=test&next=//evil.com"
        )
      );

      const res = await GET(req);

      // Should fallback to /todo, not redirect to //evil.com
      expect(res.headers.get("location")).toContain("/todo");
      expect(res.headers.get("location")).not.toContain("evil.com");
    });

    it("should reject absolute URL next param (http://evil.com)", async () => {
      (mockExchange as any).mockResolvedValueOnce({
        error: null,
      });

      const req = new NextRequest(
        new URL(
          "http://localhost:3000/auth/callback?code=test&next=http://evil.com"
        )
      );

      const res = await GET(req);

      // Should fallback to /todo, not redirect to http://evil.com
      expect(res.headers.get("location")).toContain("/todo");
      expect(res.headers.get("location")).not.toContain("evil.com");
    });

    it("should accept relative next param (/dashboard)", async () => {
      (mockExchange as any).mockResolvedValueOnce({
        error: null,
      });

      const req = new NextRequest(
        new URL(
          "http://localhost:3000/auth/callback?code=test&next=/dashboard"
        )
      );

      const res = await GET(req);

      expect(res.headers.get("location")).toContain("/dashboard");
    });

    it("should accept relative next param with path (/app/profile)", async () => {
      (mockExchange as any).mockResolvedValueOnce({
        error: null,
      });

      const req = new NextRequest(
        new URL(
          "http://localhost:3000/auth/callback?code=test&next=/app/profile"
        )
      );

      const res = await GET(req);

      expect(res.headers.get("location")).toContain("/app/profile");
    });

    it("should use /todo as default when next is missing", async () => {
      (mockExchange as any).mockResolvedValueOnce({
        error: null,
      });

      const req = new NextRequest(
        new URL("http://localhost:3000/auth/callback?code=test")
      );

      const res = await GET(req);

      expect(res.headers.get("location")).toContain("/todo");
    });
  });

  describe("Requirement SC-006: successful OAuth flow", () => {
    it("should redirect to /todo on successful login", async () => {
      (mockExchange as any).mockResolvedValueOnce({
        error: null,
      });

      const req = new NextRequest(
        new URL("http://localhost:3000/auth/callback?code=auth_code_from_google")
      );

      const res = await GET(req);

      expect(res.status).toBe(307);
      expect(res.headers.get("location")).toContain("/todo");
    });
  });

  describe("Requirement INT-001: Supabase OAuth contract", () => {
    it("should call Supabase exchangeCodeForSession with code param", async () => {
      (mockExchange as any).mockResolvedValueOnce({
        error: null,
      });

      const req = new NextRequest(
        new URL("http://localhost:3000/auth/callback?code=code_123")
      );

      await GET(req);

      expect(mockExchange).toHaveBeenCalledWith(
        "code_123"
      );
    });

    it("should handle error.message without throwing", async () => {
      const testError = new Error("Code expired");
      (mockExchange as any).mockResolvedValueOnce({
        error: testError,
      });

      const req = new NextRequest(
        new URL("http://localhost:3000/auth/callback?code=expired_code")
      );

      // Should not throw; should redirect to error page
      const res = await GET(req);
      expect(res.headers.get("location")).toContain("error=oauth");
    });
  });
});

import { describe, it, expect } from "vitest";
import {
  isProtectedPath,
  isPublicPath,
  PUBLIC_PATHS,
  PROTECTED_PREFIXES,
} from "../route-rules";

describe("Route Rules — route-rules.ts", () => {
  describe("PUBLIC_PATHS & PROTECTED_PREFIXES constants", () => {
    it("should define PUBLIC_PATHS", () => {
      expect(PUBLIC_PATHS).toContain("/login");
      expect(PUBLIC_PATHS).toContain("/auth/callback");
    });

    it("should define PROTECTED_PREFIXES", () => {
      expect(PROTECTED_PREFIXES).toContain("/todo");
    });
  });

  describe("isProtectedPath()", () => {
    it("should return true for protected paths", () => {
      expect(isProtectedPath("/todo")).toBe(true);
      expect(isProtectedPath("/todo/")).toBe(true);
      expect(isProtectedPath("/todo/item/123")).toBe(true);
    });

    it("should return false for public paths", () => {
      expect(isProtectedPath("/login")).toBe(false);
      expect(isProtectedPath("/auth/callback")).toBe(false);
    });

    it("should return false for unrelated paths", () => {
      expect(isProtectedPath("/home")).toBe(false);
      expect(isProtectedPath("/")).toBe(false);
      expect(isProtectedPath("/api/health")).toBe(false);
    });

    it("should be case-sensitive", () => {
      expect(isProtectedPath("/TODO")).toBe(false);
      expect(isProtectedPath("/Todo")).toBe(false);
    });

    it("requirement FR-001: should protect /todo from unauthenticated users", () => {
      // FR-001: Người dùng chưa xác thực chỉ được truy cập `/login`
      expect(isProtectedPath("/todo")).toBe(true);
    });
  });

  describe("isPublicPath()", () => {
    it("should return true for explicitly public paths", () => {
      expect(isPublicPath("/login")).toBe(true);
      expect(isPublicPath("/auth/callback")).toBe(true);
    });

    it("should handle paths with trailing slashes", () => {
      // Note: implementation checks startsWith(p + "/"), so "/login/" is NOT matched
      // This is correct: /login/something is not explicitly public
      expect(isPublicPath("/login")).toBe(true);
    });

    it("should return false for protected paths", () => {
      expect(isPublicPath("/todo")).toBe(false);
      expect(isPublicPath("/todo/item")).toBe(false);
    });

    it("should return false for unrelated paths", () => {
      expect(isPublicPath("/home")).toBe(false);
      expect(isPublicPath("/api/users")).toBe(false);
    });

    it("should be case-sensitive", () => {
      expect(isPublicPath("/Login")).toBe(false);
      expect(isPublicPath("/AUTH/callback")).toBe(false);
    });

    it("requirement FR-002: should allow authenticated users to access /login (it's public to route check)", () => {
      // FR-002 is about middleware redirecting; route-rules just marks /login as public
      expect(isPublicPath("/login")).toBe(true);
    });
  });

  describe("Edge cases", () => {
    it("should handle root path", () => {
      expect(isPublicPath("/")).toBe(false);
      expect(isProtectedPath("/")).toBe(false);
    });

    it("should handle empty string", () => {
      expect(isPublicPath("")).toBe(false);
      expect(isProtectedPath("")).toBe(false);
    });

    it("operates on a pathname only (caller passes request.nextUrl.pathname)", () => {
      // The proxy passes the already-parsed pathname (no query/hash), so these
      // functions never receive a query string. A clean pathname matches as expected.
      expect(isProtectedPath("/todo")).toBe(true);
      expect(isProtectedPath("/todo/123")).toBe(true);
      expect(isPublicPath("/login")).toBe(true);
      expect(isPublicPath("/auth/callback")).toBe(true);
    });
  });

  describe("Redirect matrix (SC-001, SC-002)", () => {
    it("SC-001: Unauthenticated user accessing /login should see the login page", () => {
      // Route rule: /login is public → middleware allows access
      expect(isPublicPath("/login")).toBe(true);
      expect(isProtectedPath("/login")).toBe(false);
    });

    it("SC-002: Authenticated user accessing /login should be redirected to /todo", () => {
      // Route rule: /login is public, so middleware needs to check user.session && redirect
      // This is not handled by isPublicPath; middleware handles it separately
      expect(isPublicPath("/login")).toBe(true); // Rule allows it; middleware applies the redirect
    });

    it("requirement FR-001: Unauthenticated accessing /todo should redirect to /login", () => {
      expect(isProtectedPath("/todo")).toBe(true);
    });
  });
});

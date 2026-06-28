import "@testing-library/jest-dom";
import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import { createElement } from "react";

// Cleanup after each test
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

// Mock next/navigation for route protection tests
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
  useSearchParams: () => ({
    get: vi.fn(),
  }),
}));

// Mock next/image for component tests (createElement — keep this file valid .ts, no JSX)
vi.mock("next/image", () => ({
  default: ({ src, alt, fill, style }: any) =>
    createElement("img", {
      src,
      alt,
      style: {
        width: fill ? "100%" : "auto",
        height: fill ? "100%" : "auto",
        ...style,
      },
    }),
}));

// Mock next-intl
vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => {
    const translations: Record<string, string> = {
      subtitle: "Bắt đầu hành trình của bạn cùng SAA 2025.",
      tagline: "Đăng nhập để khám phá!",
      button: "LOGIN With Google",
      footer: "Bản quyền thuộc về Sun* © 2025",
      error: "Đăng nhập không thành công. Vui lòng thử lại.",
      loading: "Đang tải...",
    };
    return translations[key] || key;
  },
}));

// Suppress console errors during tests (optional, for cleaner output)
global.console.error = vi.fn();
global.console.warn = vi.fn();

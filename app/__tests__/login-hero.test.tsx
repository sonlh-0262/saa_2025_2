import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LoginHero } from "@/app/(auth)/login/components/login-hero";

describe("Component: LoginHero — app/(auth)/login/components/login-hero.tsx", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Rendering", () => {
    it("should render the main section", () => {
      const { container } = render(<LoginHero />);
      // Unambiguous: the component renders a non-empty root element.
      expect(container.firstChild).toBeInTheDocument();
    });

    it("should render subtitle and tagline", () => {
      render(<LoginHero />);
      // Note: actual text depends on next-intl mock
      expect(screen.getByText(/Bắt đầu hành trình|Begin your journey/)).toBeInTheDocument();
    });

    it("should render the login button", () => {
      render(<LoginHero />);
      const button = screen.getByRole("button", {
        name: /LOGIN With Google|Đang tải/i,
      });
      expect(button).toBeInTheDocument();
    });

    it("should render the ROOT FURTHER logo image", () => {
      render(<LoginHero />);
      const img = screen.getByAltText("ROOT FURTHER");
      expect(img).toBeInTheDocument();
      expect(img).toHaveAttribute("src", "/login/root-further-logo.png");
    });
  });

  describe("Login button state: idle", () => {
    it("should render button enabled by default", () => {
      render(<LoginHero />);
      const button = screen.getByRole("button");
      expect(button).not.toBeDisabled();
    });

    it("should not have aria-busy when not loading", () => {
      render(<LoginHero />);
      const button = screen.getByRole("button");
      expect(button).not.toHaveAttribute("aria-busy", "true");
    });

    it("should render Google icon when not loading", () => {
      render(<LoginHero />);
      const svg = document.querySelector("svg");
      expect(svg).toBeInTheDocument();
    });

    it("requirement BR-002: button should be clickable in idle state", () => {
      const onLoginClick = vi.fn();
      render(<LoginHero onLoginClick={onLoginClick} />);
      const button = screen.getByRole("button");
      fireEvent.click(button);
      expect(onLoginClick).toHaveBeenCalledOnce();
    });
  });

  describe("Login button state: loading", () => {
    it("should disable button when loading=true", () => {
      render(<LoginHero loading={true} />);
      const button = screen.getByRole("button");
      expect(button).toBeDisabled();
    });

    it("should set aria-busy when loading=true", () => {
      render(<LoginHero loading={true} />);
      const button = screen.getByRole("button");
      expect(button).toHaveAttribute("aria-busy", "true");
    });

    it("should show loading indicator when loading=true", () => {
      render(<LoginHero loading={true} />);
      const spinner = document.querySelector(".animate-spin");
      expect(spinner).toBeInTheDocument();
    });

    it("should show loading text instead of button text when loading", () => {
      render(<LoginHero loading={true} />);
      // Mock returns "Đang tải..." for loading key
      expect(screen.getByText(/Đang tải|Loading/)).toBeInTheDocument();
    });

    it("should not render Google icon when loading", () => {
      render(<LoginHero loading={true} />);
      // SVG might still exist from loading spinner border, but not the Google icon
      const button = screen.getByRole("button");
      const icons = button.querySelectorAll("svg");
      expect(icons.length).toBeLessThanOrEqual(1); // Only the spinner, if any
    });

    it("requirement BR-002: button should not be clickable while loading", () => {
      const onLoginClick = vi.fn();
      render(<LoginHero loading={true} onLoginClick={onLoginClick} />);
      const button = screen.getByRole("button");
      fireEvent.click(button);
      expect(onLoginClick).not.toHaveBeenCalled();
    });
  });

  describe("Login button state: disabled", () => {
    it("should disable button when disabled=true", () => {
      render(<LoginHero disabled={true} />);
      const button = screen.getByRole("button");
      expect(button).toBeDisabled();
    });

    it("should apply opacity when disabled", () => {
      render(<LoginHero disabled={true} />);
      const button = screen.getByRole("button");
      expect(button.className).toContain("opacity-60");
    });

    it("should disable when loading=true OR disabled=true", () => {
      const { rerender } = render(<LoginHero disabled={true} />);
      expect(screen.getByRole("button")).toBeDisabled();

      rerender(<LoginHero loading={true} />);
      expect(screen.getByRole("button")).toBeDisabled();
    });
  });

  describe("Error display", () => {
    it("should not render error message when error is undefined", () => {
      render(<LoginHero />);
      const alert = screen.queryByRole("alert");
      expect(alert).not.toBeInTheDocument();
    });

    it("should render error message when error prop is set", () => {
      const errorMsg = "Đăng nhập không thành công. Vui lòng thử lại.";
      render(<LoginHero error={errorMsg} />);
      const alert = screen.getByRole("alert");
      expect(alert).toHaveTextContent(errorMsg);
    });

    it("should have role=alert for screen reader announcement", () => {
      render(<LoginHero error="Login failed" />);
      const alert = screen.getByRole("alert");
      expect(alert).toHaveAttribute("role", "alert");
    });

    it("requirement BR-003: should display inline error below button", () => {
      render(<LoginHero error="Test error message" />);
      const error = screen.getByText("Test error message");
      expect(error).toBeInTheDocument();
      // Error is in a <p> tag with role="alert"
      expect(error.tagName).toBe("P");
    });

    it("should render multiple errors sequentially (only one at a time)", () => {
      const { rerender } = render(<LoginHero error="Error 1" />);
      expect(screen.getByText("Error 1")).toBeInTheDocument();

      rerender(<LoginHero error="Error 2" />);
      expect(screen.queryByText("Error 1")).not.toBeInTheDocument();
      expect(screen.getByText("Error 2")).toBeInTheDocument();
    });

    it("should clear error when error prop is removed", () => {
      const { rerender } = render(<LoginHero error="Test error" />);
      expect(screen.getByText("Test error")).toBeInTheDocument();

      rerender(<LoginHero />);
      expect(screen.queryByText("Test error")).not.toBeInTheDocument();
    });

    it("SC-007: should show error message when OAuth is cancelled", () => {
      const cancellationError = "Đăng nhập không thành công. Vui lòng thử lại.";
      render(<LoginHero error={cancellationError} />);
      expect(screen.getByRole("alert")).toHaveTextContent(cancellationError);
    });
  });

  describe("User interactions", () => {
    it("should call onLoginClick when button is clicked", async () => {
      const onLoginClick = vi.fn();
      render(<LoginHero onLoginClick={onLoginClick} />);
      const button = screen.getByRole("button");
      await userEvent.click(button);
      expect(onLoginClick).toHaveBeenCalledOnce();
    });

    it("should not call onLoginClick if button is disabled", () => {
      const onLoginClick = vi.fn();
      render(<LoginHero onLoginClick={onLoginClick} loading={true} />);
      const button = screen.getByRole("button");
      fireEvent.click(button);
      expect(onLoginClick).not.toHaveBeenCalled();
    });

    it("should focus on button with keyboard", async () => {
      render(<LoginHero />);
      const button = screen.getByRole("button");
      button.focus();
      expect(button).toHaveFocus();
    });

    it("should activate button with Enter key", async () => {
      const onLoginClick = vi.fn();
      render(<LoginHero onLoginClick={onLoginClick} />);
      const button = screen.getByRole("button");
      button.focus();
      await userEvent.keyboard("{Enter}");
      expect(onLoginClick).toHaveBeenCalled();
    });
  });

  describe("Accessibility", () => {
    it("should have semantic button element", () => {
      render(<LoginHero />);
      const button = screen.getByRole("button");
      expect(button.tagName).toBe("BUTTON");
    });

    it("should have type=button on the button", () => {
      render(<LoginHero />);
      const button = screen.getByRole("button");
      expect(button).toHaveAttribute("type", "button");
    });

    it("should have focus-visible ring styles", () => {
      render(<LoginHero />);
      const button = screen.getByRole("button");
      expect(button.className).toContain("focus-visible:ring");
    });

    it("should have hover state with shadow", () => {
      render(<LoginHero />);
      const button = screen.getByRole("button");
      expect(button.className).toContain("hover:shadow");
    });

    it("should have proper color contrast", () => {
      render(<LoginHero />);
      const button = screen.getByRole("button");
      // Button is rgba(255, 234, 158, 1) background with text
      expect(button).toHaveStyle({ backgroundColor: "rgba(255, 234, 158, 1)" });
    });

    it("should have Google icon with aria-hidden when visible", () => {
      render(<LoginHero />);
      const svg = document.querySelector("svg");
      expect(svg).toHaveAttribute("aria-hidden", "true");
    });

    it("should have spinner with aria-hidden when loading", () => {
      render(<LoginHero loading={true} />);
      const spinner = document.querySelector(".animate-spin");
      expect(spinner).toHaveAttribute("aria-hidden", "true");
    });
  });

  describe("Requirement US003: Login button state machine", () => {
    it("should start in idle state (idle → enabled button)", () => {
      render(<LoginHero />);
      const button = screen.getByRole("button");
      expect(button).not.toBeDisabled();
    });

    it("should transition to loading state (idle → loading)", () => {
      const { rerender } = render(<LoginHero />);
      const button = screen.getByRole("button");
      expect(button).not.toBeDisabled();

      rerender(<LoginHero loading={true} />);
      expect(button).toBeDisabled();
    });

    it("should transition from loading to idle on error", () => {
      const { rerender } = render(<LoginHero loading={true} />);
      expect(screen.getByRole("button")).toBeDisabled();

      rerender(<LoginHero loading={false} error="Login failed" />);
      expect(screen.getByRole("button")).not.toBeDisabled();
      expect(screen.getByRole("alert")).toBeInTheDocument();
    });

    it("should return to idle after error (error → idle on retry)", async () => {
      const onLoginClick = vi.fn();
      const { rerender } = render(
        <LoginHero onLoginClick={onLoginClick} error="Login failed" />
      );

      const button = screen.getByRole("button");
      expect(button).not.toBeDisabled();

      await userEvent.click(button);
      expect(onLoginClick).toHaveBeenCalled();

      rerender(<LoginHero onLoginClick={onLoginClick} loading={true} />);
      expect(screen.getByRole("button")).toBeDisabled();
    });
  });

  describe("Requirement SM-001: Login Button Auth State", () => {
    it("should start in idle state", () => {
      render(<LoginHero />);
      const button = screen.getByRole("button");
      expect(button).not.toBeDisabled();
      expect(button).not.toHaveAttribute("aria-busy", "true");
    });

    it("should transition to loading on click (click → loading)", async () => {
      const onLoginClick = vi.fn();
      render(<LoginHero onLoginClick={onLoginClick} />);
      const button = screen.getByRole("button");
      await userEvent.click(button);
      expect(onLoginClick).toHaveBeenCalled();
    });

    it("should show disabled + loading spinner during OAuth", () => {
      render(<LoginHero loading={true} />);
      const button = screen.getByRole("button");
      expect(button).toBeDisabled();
      expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");
    });

    it("should show inline error on OAuth failure", () => {
      render(<LoginHero error="Đăng nhập không thành công. Vui lòng thử lại." />);
      expect(screen.getByRole("alert")).toBeInTheDocument();
    });
  });
});

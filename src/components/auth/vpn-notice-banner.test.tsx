/** @vitest-environment jsdom */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { VpnNoticeBanner } from "./vpn-notice-banner";

// vitest globals are off, so RTL's automatic cleanup never registers.
afterEach(() => {
  cleanup();
  sessionStorage.clear();
});

describe("VpnNoticeBanner", () => {
  it("renders the banner variant with badge and message", () => {
    render(<VpnNoticeBanner variant="banner" />);

    expect(screen.getByText("VPN Required")).toBeDefined();
    expect(screen.getByText(/turn on a VPN before/i)).toBeDefined();
    expect(
      screen.getByRole("button", { name: /dismiss vpn notice/i }),
    ).toBeDefined();
  });

  it("hides the banner for the rest of the tab session after dismiss", () => {
    const { container } = render(<VpnNoticeBanner variant="banner" />);
    fireEvent.click(screen.getByRole("button", { name: /dismiss vpn notice/i }));
    expect(container.innerHTML).toBe("");

    // Remount (e.g. revisit landing) — stays hidden via sessionStorage.
    const second = render(<VpnNoticeBanner variant="banner" />);
    expect(second.container.innerHTML).toBe("");
  });

  it("renders the inline variant near CTAs", () => {
    render(<VpnNoticeBanner variant="inline" />);
    expect(screen.getByText(/VPN required to start creating/i)).toBeDefined();
  });

  it("renders the auth variant inside sign-in forms", () => {
    render(<VpnNoticeBanner variant="auth" />);
    expect(
      screen.getByText(/make sure your VPN is connected/i),
    ).toBeDefined();
  });
});

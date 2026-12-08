/** @vitest-environment jsdom */
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import { MagicLinkForm } from "./magic-link-form";

const authMock = {
  signInWithOtp: vi.fn(),
  signInWithOAuth: vi.fn(),
};

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({ auth: authMock }),
}));

vi.mock("@/components/auth/vpn-notice-banner", () => ({
  VpnNoticeBanner: () => null,
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("MagicLinkForm", () => {
  it("shows loading state on Google button only when Sign in with Google is clicked", async () => {
    let resolveOAuth!: (val: { data: { url: string | null }; error: null }) => void;
    authMock.signInWithOAuth.mockReturnValue(
      new Promise((res) => {
        resolveOAuth = res;
      }),
    );

    render(<MagicLinkForm mode="login" />);

    const googleBtn = screen.getByRole("button", { name: /sign in with google/i });
    const emailBtn = screen.getByRole("button", { name: "Send magic link" });

    fireEvent.click(googleBtn);

    await waitFor(() =>
      expect(screen.getByRole("button", { name: /continuing with google/i })).toBeDefined(),
    );
    expect(emailBtn.textContent).toBe("Send magic link");
    expect((emailBtn as HTMLButtonElement).disabled).toBe(true);

    resolveOAuth({ data: { url: null }, error: null });
    await waitFor(() =>
      expect(screen.getByRole("button", { name: /sign in with google/i })).toBeDefined(),
    );
  });

  it("shows Sending… only on the email button when submitting email", async () => {
    let resolveOtp!: (val: { error: null }) => void;
    authMock.signInWithOtp.mockReturnValue(
      new Promise((res) => {
        resolveOtp = res;
      }),
    );

    render(<MagicLinkForm mode="login" />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "me@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send magic link" }));

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Sending…" })).toBeDefined(),
    );
    expect(
      screen.getByRole("button", { name: /sign in with google/i }),
    ).toBeDefined();

    resolveOtp({ error: null });
    await waitFor(() => expect(screen.getByRole("status")).toBeDefined());
  });
});

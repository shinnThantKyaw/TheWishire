/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { StartCreatingButton } from "./start-creating-button";

// vitest globals are off, so RTL's automatic cleanup never registers.
afterEach(cleanup);
// Clear call history between tests; implementations (promise factories) stay.
beforeEach(() => vi.clearAllMocks());

const mocks = vi.hoisted(() => {
  const push = vi.fn();
  let releaseSignIn: (() => void) | null = null;
  const signInAnonymously = vi.fn(
    () =>
      new Promise<{ error: null }>((resolve) => {
        releaseSignIn = () => resolve({ error: null });
      }),
  );
  const getUser = vi.fn(() => Promise.resolve({ data: { user: null } }));
  return {
    push,
    getUser,
    signInAnonymously,
    releaseSignIn: () => releaseSignIn?.(),
  };
});

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push }),
}));

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      getUser: mocks.getUser,
      signInAnonymously: mocks.signInAnonymously,
    },
  }),
}));

describe("StartCreatingButton", () => {
  it("shows a spinner and stays disabled while the session starts", async () => {
    render(<StartCreatingButton>Start Creating</StartCreatingButton>);

    const button = screen.getByRole("button", {
      name: /start creating/i,
    }) as HTMLButtonElement;
    fireEvent.click(button);

    // Pending anonymous sign-in → visibly busy, not silently dead.
    await waitFor(() => {
      expect(button.disabled).toBe(true);
      expect(button.getAttribute("aria-busy")).toBe("true");
    });
    expect(button.querySelector(".animate-spin")).not.toBeNull();

    // Session ready → navigate to the builder. Sign-in starts only after
    // the async getUser check, so wait for it before releasing.
    await waitFor(() => {
      expect(mocks.signInAnonymously).toHaveBeenCalledTimes(1);
    });
    mocks.releaseSignIn();
    await waitFor(() => {
      expect(mocks.push).toHaveBeenCalledWith("/dashboard/create");
    });
  });

  it("stays disabled through navigation so it cannot double-fire", async () => {
    render(<StartCreatingButton>Start Creating</StartCreatingButton>);

    const button = screen.getByRole("button", {
      name: /start creating/i,
    }) as HTMLButtonElement;
    fireEvent.click(button);

    // getUser resolves first — wait until sign-in is actually pending.
    await waitFor(() => {
      expect(mocks.signInAnonymously).toHaveBeenCalledTimes(1);
    });
    mocks.releaseSignIn();
    await waitFor(() => {
      expect(mocks.push).toHaveBeenCalledWith("/dashboard/create");
    });

    // No setLoading(false) on the success path — button must remain
    // disabled until the route change unmounts the page.
    expect(button.disabled).toBe(true);
  });
});

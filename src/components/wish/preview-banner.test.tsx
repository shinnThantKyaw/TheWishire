/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { PreviewBanner } from "./preview-banner";

afterEach(cleanup);
beforeEach(() => vi.clearAllMocks());

const mocks = vi.hoisted(() => ({
  back: vi.fn(),
  push: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ back: mocks.back, push: mocks.push }),
}));

const EDITOR_HREF = "/dashboard/create/wish-123";

describe("PreviewBanner", () => {
  it("renders the preview notice with a back button", () => {
    render(<PreviewBanner editorHref={EDITOR_HREF} />);

    expect(screen.getByText(/isn't published yet/i)).toBeDefined();
    expect(
      screen.getByRole("button", { name: /back to editor/i }),
    ).toBeDefined();
  });

  it("switches the notice copy for published wishes", () => {
    render(<PreviewBanner editorHref={EDITOR_HREF} published />);

    expect(screen.getByText(/viewing your published wish/i)).toBeDefined();
    expect(screen.queryByText(/isn't published yet/i)).toBeNull();
  });

  it("uses browser history when there is one to go back to", () => {
    // Simulate same-tab entry (editor → preview) with existing history.
    window.history.pushState({}, "", "/w/some-wish?preview=1");
    render(<PreviewBanner editorHref={EDITOR_HREF} />);

    fireEvent.click(screen.getByRole("button", { name: /back to editor/i }));

    expect(mocks.back).toHaveBeenCalledTimes(1);
    expect(mocks.push).not.toHaveBeenCalled();
  });

  it("falls back to the editor route in a fresh tab", () => {
    // jsdom shares one history across tests — pin length to 1 (fresh tab).
    Object.defineProperty(window.history, "length", {
      value: 1,
      configurable: true,
    });
    render(<PreviewBanner editorHref={EDITOR_HREF} />);

    fireEvent.click(screen.getByRole("button", { name: /back to editor/i }));

    expect(mocks.push).toHaveBeenCalledWith(EDITOR_HREF);
    expect(mocks.back).not.toHaveBeenCalled();
  });
});

/** @vitest-environment jsdom */
import { describe, it, expect, vi, beforeAll, afterEach, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup, act } from "@testing-library/react";
import { HeartCatchGame } from "./heart-catch-game";
import { copy, interpolate } from "@/config/copy";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

beforeAll(() => {
  if (!window.matchMedia) {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  }
});

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date"],
  });
});

const HEARTS = 2;
const SECONDS = 10;

const renderGame = (onComplete = vi.fn()) => {
  const utils = render(
    <HeartCatchGame
      heartsToCatch={HEARTS}
      timeLimitSeconds={SECONDS}
      spawnIntervalMs={500}
      onComplete={onComplete}
      primaryColor="#E91E63"
      foregroundColor="#1A1A1A"
    />,
  );
  return { ...utils, onComplete };
};

const startGame = () => {
  fireEvent.click(screen.getByRole("button", { name: copy.challenges.heartCatch.start }));
};

describe("HeartCatchGame", () => {
  it("shows the interpolated intro + drag hint before starting", () => {
    renderGame();
    expect(
      screen.getByText(
        interpolate(copy.challenges.heartCatch.intro, { hearts: HEARTS, seconds: SECONDS }),
      ),
    ).toBeDefined();
    expect(screen.getByText(copy.challenges.heartCatch.dragHint)).toBeDefined();
    expect(screen.queryByTestId("catcher-bar")).toBeNull();
  });

  it("renders a draggable catcher bar and non-clickable falling hearts while playing", () => {
    renderGame();
    startGame();

    expect(screen.getByTestId("catcher-bar")).toBeDefined();
    act(() => vi.advanceTimersByTime(250));

    const hearts = screen.getAllByTestId("falling-heart");
    expect(hearts.length).toBeGreaterThan(0);
    // Hearts must not be tap buttons anymore
    expect(screen.queryByRole("button", { name: "❤️" })).toBeNull();
  });

  it("moves the catcher bar when dragged across the arena", () => {
    renderGame();
    startGame();

    const arena = screen.getByRole("application");
    vi.spyOn(arena, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: 400,
      height: 360,
      right: 400,
      bottom: 360,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    fireEvent.pointerDown(arena, { clientX: 300, pointerId: 1 });
    fireEvent.pointerMove(arena, { clientX: 320, pointerId: 1 });

    const bar = screen.getByTestId("catcher-bar");
    expect(bar.style.left).toBe("80%");
  });

  it("fails when time runs out before catching enough hearts", () => {
    renderGame();
    startGame();

    act(() => vi.advanceTimersByTime((SECONDS + 1) * 1000));

    expect(screen.getByText(copy.challenges.heartCatch.timeUp)).toBeDefined();
    expect(
      screen.getByRole("button", { name: copy.challenges.heartCatch.start }),
    ).toBeDefined();
  });

  it("returns to a playable state after retrying a failed run", () => {
    renderGame();
    startGame();
    act(() => vi.advanceTimersByTime((SECONDS + 1) * 1000));

    fireEvent.click(screen.getByRole("button", { name: copy.challenges.heartCatch.start }));
    act(() => vi.advanceTimersByTime(250));

    expect(screen.getAllByTestId("falling-heart").length).toBeGreaterThan(0);
    expect(screen.queryByText(copy.challenges.heartCatch.timeUp)).toBeNull();
  });
});

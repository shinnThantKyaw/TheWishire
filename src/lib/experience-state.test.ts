// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import {
  useExperienceState,
  hasGiftChapterContent,
} from "./experience-state";

describe("useExperienceState.observeChapter", () => {
  it("sets chapterIndex without resetting giftSubScreen", () => {
    const { result } = renderHook(() => useExperienceState("scroll"));

    // Move gift chapter mid-flow (e.g. user spun the wheel)
    act(() => result.current.actions.nextGiftSubScreen());
    expect(result.current.state.giftSubScreen).toBe("main-gift");

    // Scrolling to another section must not wipe that state
    act(() => result.current.actions.observeChapter(3));
    expect(result.current.state.chapterIndex).toBe(3);
    expect(result.current.state.giftSubScreen).toBe("main-gift");
    expect(result.current.state.phase).toBe("chapters");
  });

  it("keeps progress in step with the observed chapter", () => {
    const { result } = renderHook(() => useExperienceState("scroll"));

    act(() => result.current.actions.observeChapter(2));
    // 2 of 6 chapters complete → 2/6
    expect(result.current.state.progress).toBeCloseTo(2 / 6, 5);

    act(() => result.current.actions.observeChapter(5));
    expect(result.current.state.progress).toBeCloseTo(5 / 6, 5);
  });

  it("goToChapter still resets giftSubScreen (regression guard)", () => {
    const { result } = renderHook(() => useExperienceState("click-through"));

    act(() => result.current.actions.nextGiftSubScreen());
    expect(result.current.state.giftSubScreen).toBe("main-gift");

    act(() => result.current.actions.goToChapter(1));
    expect(result.current.state.chapterIndex).toBe(1);
    expect(result.current.state.giftSubScreen).toBe("challenge");
  });
});

describe("useExperienceState skipped chapters (poem-less wishes)", () => {
  it("next jumps over the skipped chapter", () => {
    const { result } = renderHook(() =>
      useExperienceState("click-through", [2]),
    );

    act(() => result.current.actions.goToChapter(1)); // photos
    act(() => result.current.actions.next());
    expect(result.current.state.chapterIndex).toBe(3); // song, not poem
  });

  it("back jumps over the skipped chapter", () => {
    const { result } = renderHook(() =>
      useExperienceState("click-through", [2]),
    );

    act(() => result.current.actions.goToChapter(3)); // song
    act(() => result.current.actions.back());
    expect(result.current.state.chapterIndex).toBe(1); // photos, not poem
  });

  it("progress divides by the active chapter count", () => {
    const { result } = renderHook(() => useExperienceState("scroll", [2]));

    // 5 active chapters: song is position 2 → 2/5
    act(() => result.current.actions.observeChapter(3));
    expect(result.current.state.progress).toBeCloseTo(2 / 5, 5);

    // Gift is position 4 → 4/5 (sub-screens still fill the last slice)
    act(() => result.current.actions.observeChapter(5));
    expect(result.current.state.progress).toBeCloseTo(4 / 5, 5);
  });

  it("still closes out after the gift chapter", () => {
    const { result } = renderHook(() =>
      useExperienceState("click-through", [2]),
    );

    act(() => result.current.actions.goToChapter(5));
    act(() => result.current.actions.next());
    expect(result.current.state.phase).toBe("closing");
    expect(result.current.state.progress).toBe(1);
  });
});

describe("useExperienceState noMainGift / gift sub-screen skipping", () => {
  it("skips main-gift and goes directly from challenge to bonus-intro", () => {
    const { result } = renderHook(() =>
      useExperienceState("click-through", [], ["facts"], ["main-gift"]),
    );

    act(() => result.current.actions.goToChapter(5));
    expect(result.current.state.giftSubScreen).toBe("challenge");

    act(() => result.current.actions.nextGiftSubScreen());
    expect(result.current.state.giftSubScreen).toBe("bonus-intro");

    act(() => result.current.actions.nextGiftSubScreen());
    expect(result.current.state.giftSubScreen).toBe("mini-game");

    act(() => result.current.actions.nextGiftSubScreen());
    expect(result.current.state.giftSubScreen).toBe("reward-result");
  });

  it("reports hasGiftChapterContent false only when noMainGift is true and no bonus gifts exist", () => {
    expect(hasGiftChapterContent(undefined)).toBe(true);
    expect(hasGiftChapterContent({ noMainGift: true })).toBe(false);
    expect(
      hasGiftChapterContent({
        noMainGift: true,
        miniGame: {
          type: "spin-wheel",
          attempts: 1,
          items: [{ id: "1", label: "Prize", emoji: "🎁", description: "", probability: 100 }],
        },
      }),
    ).toBe(true);
  });
});

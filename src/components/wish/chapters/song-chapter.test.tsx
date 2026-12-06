/** @vitest-environment jsdom */
import { describe, it, expect, vi, beforeAll, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent, act, waitFor } from "@testing-library/react";
import { SongChapter } from "./song-chapter";
import { copy } from "@/config/copy";

afterEach(() => {
  cleanup();
  delete window.YT;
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

describe("SongChapter loading state", () => {
  const song = {
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    title: "Our Song",
    artist: "Artist",
  };

  it("shows loading overlay immediately when play is clicked before YouTube API finishes booting", () => {
    render(<SongChapter song={song} recipientNickname="ကလေး" />);

    const posterButton = screen.getByRole("button", {
      name: /Our Song ဖွင့်ရန်/,
    });
    fireEvent.click(posterButton);

    const statusNotices = screen.getAllByText(copy.chapters.song.loading);
    expect(statusNotices.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(copy.chapters.song.loadingSub)).toBeDefined();

    const controlButton = screen.getByRole("button", {
      name: copy.chapters.song.playAriaButton,
    }) as HTMLButtonElement;
    expect(controlButton.disabled).toBe(true);
  });

  it("clears loading curtain once YouTube player reports ready and playing", async () => {
    let capturedOpts: Record<string, unknown> = {};
    window.YT = {
      Player: function MockPlayer(_el: HTMLElement, opts: Record<string, unknown>) {
        capturedOpts = opts;
        return {
          playVideo: vi.fn(),
          pauseVideo: vi.fn(),
          destroy: vi.fn(),
        };
      } as never,
    };

    render(<SongChapter song={song} recipientNickname="ကလေး" />);
    fireEvent.click(screen.getByRole("button", { name: /Our Song ဖွင့်ရန်/ }));

    const events = capturedOpts.events as {
      onReady?: (e: { target?: { playVideo?: () => void } }) => void;
      onStateChange?: (e: { data: number }) => void;
    };

    act(() => {
      events.onReady?.({ target: { playVideo: vi.fn() } });
      events.onStateChange?.({ data: 1 });
    });

    await waitFor(() => {
      expect(screen.queryByText(copy.chapters.song.loadingSub)).toBeNull();
    });
    expect(
      screen.getByRole("button", { name: copy.chapters.song.pauseAria }),
    ).toBeDefined();
  });
});

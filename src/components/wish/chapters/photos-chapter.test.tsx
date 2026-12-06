/** @vitest-environment jsdom */
import { describe, it, expect, vi, beforeAll, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import { PhotosChapter } from "./photos-chapter";
import { copy } from "@/config/copy";

afterEach(cleanup);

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
  if (!globalThis.IntersectionObserver) {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
  }
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = vi.fn();
  }
});

describe("PhotosChapter video scroll discovery", () => {
  const photos = [
    { id: "p1", url: "https://cdn.example.com/1.jpg", type: "photo" as const },
  ];

  it("shows top and floating video discovery pills when photos and videoUrl both exist", () => {
    const scrollSpy = vi.fn();
    Element.prototype.scrollIntoView = scrollSpy;

    render(
      <PhotosChapter
        photos={photos}
        videoUrl="https://cdn.example.com/clip.mp4"
      />,
    );

    const topNotice = screen.getByRole("button", {
      name: new RegExp(copy.chapters.photos.videoNoticeTitle),
    });
    expect(topNotice).toBeDefined();
    expect(
      screen.getByRole("button", {
        name: new RegExp(copy.chapters.photos.videoNoticeFloating),
      }),
    ).toBeDefined();

    fireEvent.click(topNotice);
    expect(scrollSpy).toHaveBeenCalledWith({
      behavior: "smooth",
      block: "center",
    });
  });

  it("hides video scroll cues when no videoUrl is provided", () => {
    render(<PhotosChapter photos={photos} />);

    expect(
      screen.queryByText(copy.chapters.photos.videoNoticeTitle),
    ).toBeNull();
    expect(
      screen.queryByText(copy.chapters.photos.videoNoticeFloating),
    ).toBeNull();
  });
});

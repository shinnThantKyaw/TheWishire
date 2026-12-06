/** @vitest-environment jsdom */
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import { LanguageProvider } from "@/components/landing/language-provider";
import { FieldHelp } from "./field-help";

afterEach(cleanup);

const renderHelp = (props: React.ComponentProps<typeof FieldHelp>) =>
  render(
    <LanguageProvider initialLang="en">
      <FieldHelp {...props} />
    </LanguageProvider>,
  );

describe("FieldHelp", () => {
  it("renders explanation and single screenshot when opened", () => {
    renderHelp({
      title: "Wish title",
      screenshots: ["/ExampleScreenShots/WishTitle.jpg"],
      children: "Helpful explanation.",
    });

    fireEvent.click(screen.getByRole("button", { name: "Help for Wish title" }));

    expect(screen.getByText("Helpful explanation.")).toBeDefined();
    const img = screen.getByRole("img", { name: "Wish title" });
    expect(img.getAttribute("src")).toBe("/ExampleScreenShots/WishTitle.jpg");
    expect(screen.queryByRole("button", { name: "Next screenshot" })).toBeNull();
  });

  it("supports multiple screenshots with Next/Prev carousel controls", () => {
    renderHelp({
      title: "Letter",
      screenshots: [
        { src: "/ExampleScreenShots/WishLetter-1.jpg", label: "Envelope closed" },
        { src: "/ExampleScreenShots/WishLetter-2.jpg", label: "Letter opened" },
      ],
      children: "Two screenshots.",
    });

    fireEvent.click(screen.getByRole("button", { name: "Help for Letter" }));

    expect(screen.getByText("1 / 2")).toBeDefined();
    expect(screen.getByRole("img", { name: "Letter — Envelope closed" })).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Next screenshot" }));
    expect(screen.getByText("2 / 2")).toBeDefined();
    expect(screen.getByRole("img", { name: "Letter — Letter opened" })).toBeDefined();
  });

  it("opens zoomed lightbox on image click and closes on click", () => {
    renderHelp({
      title: "Song",
      screenshots: ["/ExampleScreenShots/Song.jpg"],
      children: "Song preview.",
    });

    fireEvent.click(screen.getByRole("button", { name: "Help for Song" }));
    fireEvent.click(screen.getByRole("button", { name: "Enlarge preview image" }));

    expect(screen.getByRole("dialog", { name: "Zoomed preview" })).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Close zoom" }));
    expect(screen.queryByRole("dialog", { name: "Zoomed preview" })).toBeNull();
  });
});

/** @vitest-environment jsdom */
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { LanguageProvider } from "@/components/landing/language-provider";
import { POEM_PRESETS } from "@/config/poems";
import { defaultSettings, mergeConfig, type WishConfigPatch } from "@/lib/wish-config";
import type { WishConfig } from "@/types/wish";
import type { WishRow } from "../types";
import { StoryStep } from "./story-step";

afterEach(cleanup);

const baseWish: WishRow = {
  id: "wish-1",
  userId: "user-1",
  title: "Happy Birthday",
  occasion: "birthday",
  templateId: "birthday-classic",
  recipientName: "Su",
  senderName: "Min",
  config: {},
  published: false,
  slug: "happy-birthday",
  publishedAt: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

const renderStoryStep = (initialContent: WishConfig["content"] = {}) => {
  const onUpdate = vi.fn();

  const Harness = () => {
    const [config, setConfig] = useState<WishConfig>({
      stages: [],
      content: initialContent,
      settings: defaultSettings(),
    });

    const updateConfig = (patch: WishConfigPatch) => {
      onUpdate(patch);
      setConfig((prev) => mergeConfig(prev, patch));
    };

    return (
      <LanguageProvider initialLang="en">
        <StoryStep
          wish={baseWish}
          config={config}
          updateBasics={vi.fn()}
          updateConfig={updateConfig}
          onValidityChange={vi.fn()}
          refreshWish={vi.fn(async () => {})}
        />
      </LanguageProvider>
    );
  };

  render(<Harness />);
  return { onUpdate };
};

describe("StoryStep poem inputs visibility", () => {
  it("hides poem title, author, and text inputs until the user chooses to write their own", () => {
    renderStoryStep();

    fireEvent.click(screen.getByRole("button", { name: /Add poem/i }));

    expect(screen.getByRole("radiogroup", { name: /Poem choices/i })).toBeDefined();
    expect(screen.queryByLabelText(/^Poem title$/i)).toBeNull();
    expect(screen.queryByLabelText(/^Author$/i)).toBeNull();
    expect(screen.queryByLabelText(/^Poem text$/i)).toBeNull();

    // Selecting a curated preset keeps the custom inputs hidden.
    fireEvent.click(
      screen.getByRole("radio", { name: new RegExp(POEM_PRESETS[1].author) }),
    );
    expect(screen.queryByLabelText(/^Poem title$/i)).toBeNull();
    expect(screen.queryByLabelText(/^Author$/i)).toBeNull();
    expect(screen.queryByLabelText(/^Poem text$/i)).toBeNull();

    // Choosing "Write my own poem" reveals the 3 inputs and clears the preset text.
    fireEvent.click(screen.getByRole("radio", { name: /Write my own poem/i }));
    const titleInput = screen.getByLabelText(/^Poem title$/i) as HTMLInputElement;
    const authorInput = screen.getByLabelText(/^Author$/i) as HTMLInputElement;
    const textInput = screen.getByLabelText(/^Poem text$/i) as HTMLTextAreaElement;

    expect(titleInput.value).toBe("");
    expect(authorInput.value).toBe("");
    expect(textInput.value).toBe("");
  });

  it("shows the custom inputs immediately when editing a previously saved custom poem", () => {
    renderStoryStep({
      poem: {
        id: "poem-1",
        title: "My Verse",
        author: "Min",
        text: "Roses are red",
      },
    });

    expect((screen.getByLabelText(/^Poem title$/i) as HTMLInputElement).value).toBe("My Verse");
    expect((screen.getByLabelText(/^Author$/i) as HTMLInputElement).value).toBe("Min");
    expect((screen.getByLabelText(/^Poem text$/i) as HTMLTextAreaElement).value).toBe("Roses are red");
  });

  it("keeps custom inputs hidden when editing a previously saved preset poem", () => {
    const preset = POEM_PRESETS[1];
    renderStoryStep({
      poem: {
        id: preset.id,
        title: preset.title,
        author: preset.author,
        text: preset.text,
      },
    });

    expect(screen.getByRole("radiogroup", { name: /Poem choices/i })).toBeDefined();
    expect(screen.queryByLabelText(/^Poem title$/i)).toBeNull();
    expect(screen.queryByLabelText(/^Author$/i)).toBeNull();
    expect(screen.queryByLabelText(/^Poem text$/i)).toBeNull();
  });
});

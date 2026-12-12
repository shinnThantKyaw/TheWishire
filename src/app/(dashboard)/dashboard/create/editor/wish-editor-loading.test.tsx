/** @vitest-environment jsdom */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { LanguageProvider } from "@/components/landing/language-provider";
import { WishEditorLoading } from "./wish-editor-loading";

afterEach(cleanup);

describe("WishEditorLoading", () => {
  it("renders a bilingual studio loading shell with a Back to Dashboard link", () => {
    render(
      <LanguageProvider initialLang="en">
        <WishEditorLoading />
      </LanguageProvider>,
    );

    expect(screen.getByRole("status")).toBeDefined();
    expect(screen.getByText(/Opening your wish studio/i)).toBeDefined();
    expect(screen.getByText(/Loading your wish details/i)).toBeDefined();
    const backLink = screen.getByRole("link", { name: /Back to Dashboard/i });
    expect(backLink.getAttribute("href")).toBe("/dashboard");
  });

  it("renders Myanmar copy when language is my", () => {
    render(
      <LanguageProvider initialLang="my">
        <WishEditorLoading />
      </LanguageProvider>,
    );

    expect(
      screen.getByText(/သင့် Wish အချက်အလက်များကို ဖွင့်နေပါတယ်/),
    ).toBeDefined();
  });
});

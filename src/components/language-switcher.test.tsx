/** @vitest-environment jsdom */
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { LanguageProvider } from "@/components/landing/language-provider";
import { LanguageSwitcher } from "@/components/language-switcher";

afterEach(cleanup);

describe("LanguageSwitcher", () => {
  it("shows both မြန်မာ and EN options immediately and switches on single click", () => {
    window.localStorage.removeItem("wishire_lang");
    render(
      <LanguageProvider initialLang="my">
        <LanguageSwitcher />
      </LanguageProvider>,
    );

    const group = screen.getByRole("group", { name: /language/i });
    expect(group).toBeDefined();

    const myBtn = screen.getByRole("button", { name: "မြန်မာ" });
    const enBtn = screen.getByRole("button", { name: "EN" });

    expect(myBtn.getAttribute("aria-pressed")).toBe("true");
    expect(enBtn.getAttribute("aria-pressed")).toBe("false");

    fireEvent.click(enBtn);

    expect(myBtn.getAttribute("aria-pressed")).toBe("false");
    expect(enBtn.getAttribute("aria-pressed")).toBe("true");
    expect(window.localStorage.getItem("wishire_lang")).toBe("en");
  });
});

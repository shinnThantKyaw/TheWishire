/** @vitest-environment jsdom */
import { describe, it, expect, vi, beforeAll, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor } from "@testing-library/react";
import { GiftChapter } from "./gift-chapter";
import type { GiftChallengeConfig } from "@/types/wish";

// vitest globals are off, so RTL's automatic cleanup never registers.
afterEach(cleanup);

// jsdom lacks matchMedia; motion's useReducedMotion needs it.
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
  if (!globalThis.crypto?.randomUUID) {
    vi.stubGlobal("crypto", {
      ...globalThis.crypto,
      randomUUID: () => Math.random().toString(36).slice(2),
    });
  }
  // Relative fetch URLs are unsupported outside a server; stub for jsdom.
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({ ok: false, status: 404, json: async () => ({}) }),
  );
});

const renderMainGift = () =>
  render(
    <GiftChapter
      giftSubScreen="main-gift"
      recipientName="ဂျူလီယာ"
      senderName="ကိုသျှား"
      recipientNickname="ကလေး"
      senderNickname="ကိုကို"
      onNextSubScreen={() => {}}
    />,
  );

describe("MainGiftReveal bonus teaser", () => {
  it("shows the bonus teaser message and continue button without dislike tease buttons", () => {
    renderMainGift();

    expect(
      screen.getByText(/မပြီးသေးဘူးနော်။ နောက်မှာ ဘောနပ်စ်တွေကျန်သေးတယ်။/),
    ).toBeDefined();
    expect(screen.queryByRole("button", { name: "သဘောမကျဘူး" })).toBeNull();
    expect(screen.getByRole("button", { name: /ဆက်သွားမယ်/ })).toBeDefined();
  });

  it("does not render any gift photo or /Gift.jpg fallback when no photo is added", () => {
    const { container } = renderMainGift();
    expect(container.querySelector("img")).toBeNull();
  });

  it("renders the uploaded gift photo when mainGiftPhotoIds has a photo", () => {
    const { container } = render(
      <GiftChapter
        giftSubScreen="main-gift"
        recipientName="ဂျူလီယာ"
        senderName="ကိုသျှား"
        config={{ mainGiftPhotoIds: ["https://cdn.example.com/gift.jpg"] }}
        onNextSubScreen={() => {}}
      />,
    );
    const img = container.querySelector("img");
    expect(img).not.toBeNull();
    expect(img?.getAttribute("src")).toBe("https://cdn.example.com/gift.jpg");
  });
  it("renders all 3 uploaded gift photos with carousel and thumbnail switching", async () => {
    render(
      <GiftChapter
        giftSubScreen="main-gift"
        recipientName="ဂျူလီယာ"
        senderName="ကိုသျှား"
        config={{
          mainGiftPhotoIds: [
            "https://cdn.example.com/gift-1.jpg",
            "https://cdn.example.com/gift-2.jpg",
            "https://cdn.example.com/gift-3.jpg",
          ],
        }}
        onNextSubScreen={() => {}}
      />,
    );

    expect(screen.getByText("1 / 3")).toBeDefined();
    expect(screen.getByRole("tab", { name: "View gift photo 1" })).toBeDefined();
    expect(screen.getByRole("tab", { name: "View gift photo 2" })).toBeDefined();
    expect(screen.getByRole("tab", { name: "View gift photo 3" })).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Next gift photo" }));
    expect(screen.getByText("2 / 3")).toBeDefined();

    fireEvent.click(screen.getByRole("tab", { name: "View gift photo 3" }));
    expect(screen.getByText("3 / 3")).toBeDefined();
    await waitFor(() => {
      const mainImg = screen.getByRole("img", { name: /\(3\/3\)/ });
      expect(mainImg.getAttribute("src")).toBe("https://cdn.example.com/gift-3.jpg");
    });
  });
});

describe("GiftGate challenge instruction", () => {
  const renderGate = (challenge: GiftChallengeConfig) =>
    render(
      <GiftChapter
        giftSubScreen="challenge"
        recipientName="ဂျူလီယာ"
        senderName="ကိုသျှား"
        recipientNickname="ကလေး"
        senderNickname="ကိုကို"
        config={{ challenge }}
        onNextSubScreen={() => {}}
      />,
    );

  it("shows the multiple-choice instruction for MC challenges", () => {
    renderGate({
      type: "multiple-choice",
      question: "အနီရောင်က ဘာလဲ?",
      options: ["နှင်းဆီ", "ယုန်"],
      correctIndex: 0,
    });

    expect(
      screen.getByText(/ဘာလဲသိချင်ရင် အောက်က အဖြေလေးကို မှန်အောင်ရွေးနော်/),
    ).toBeDefined();
    expect(screen.queryByText(/passcode/)).toBeNull();
  });

  it("shows the game instruction for heart-catch challenges", () => {
    renderGate({ type: "heart-catch", heartsToCatch: 8, timeLimitSeconds: 15 });

    expect(
      screen.getByText(/ဘာလဲသိချင်ရင် အောက်က အသည်းလေးတွေကို ဖမ်းပေးနော်/),
    ).toBeDefined();
    expect(screen.queryByText(/passcode/)).toBeNull();
  });

  it("keeps the passcode instruction for PIN challenges", () => {
    renderGate({ type: "pin", pin: "1609", hint: "ချစ်သူ့မွေးနေ့" });

    expect(screen.getByText(/passcode လေးကို မှန်အောင်ဖြေနော်/)).toBeDefined();
  });

  it("shows dynamic PIN digit count and slots for custom PIN lengths", () => {
    renderGate({ type: "pin", pin: "12345", hint: "Five digits" });

    expect(screen.getByText(/PIN ဂဏန်း 5 လုံး ထည့်ပါ/)).toBeDefined();
  });
});

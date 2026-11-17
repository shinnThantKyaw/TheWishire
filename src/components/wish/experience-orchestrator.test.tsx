/** @vitest-environment jsdom */
import { describe, it, expect, vi, beforeAll, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import { ExperienceOrchestrator } from "./experience-orchestrator";
import { copy } from "@/config/copy";
import type { ThemeConfig } from "@/types/template";
import type { MergedStage } from "@/types/wish";
import type { GateType, StartAction } from "@/types/experience";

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
  if (!globalThis.ResizeObserver) {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
  }
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({ ok: false, status: 404, json: async () => ({}) }),
  );
});

const theme: ThemeConfig = {
  colors: {
    primary: "#E91E63",
    secondary: "#F48FB1",
    background: "#FFF0F5",
    foreground: "#1A1A2E",
  },
  fonts: { heading: "Playfair Display", body: "Inter" },
} as ThemeConfig;

const stages: MergedStage[] = [
  {
    type: "letter",
    enabled: true,
    props: {},
    content: { photos: [], letter: "hello" },
  },
];

const renderFlow = (startAction?: StartAction, gateType?: GateType) =>
  render(
    <ExperienceOrchestrator
      stages={stages}
      theme={theme}
      senderName="ကိုသျှား"
      recipientName="ဂျူလီယာ"
      occasion="birthday"
      flowMode="click-through"
      startAction={startAction}
      gateType={gateType}
    />,
  );

/** Cut the ribbon on the introduction screen and wait for the start screen. */
const passIntroduction = async () => {
  fireEvent.click(
    screen.getByRole("button", { name: copy.introduction.cutRibbonAria }),
  );
  // handleCut: 850ms cut animation + 800ms pause before advancing
  await waitFor(
    () => {
      expect(
        screen.queryByRole("button", { name: copy.introduction.cutRibbonAria }),
      ).toBeNull();
    },
    { timeout: 5000 },
  );
};

describe("ExperienceOrchestrator start actions", () => {
  it("shows the yes/no prompt and advances on Yes", async () => {
    renderFlow({ type: "yes-no", prompt: "Ready for your surprise?" });
    await passIntroduction();

    const yes = screen.getByRole("button", { name: /Yes, I'm ready/i });
    expect(screen.getByText("Ready for your surprise?")).toBeDefined();

    fireEvent.click(yes);
    // Next phase after "start" is gift-opening
    await waitFor(() => {
      expect(
        screen.queryByRole("button", { name: /Yes, I'm ready/i }),
      ).toBeNull();
    });
  });

  it("keeps the yes/no prompt visible when Not yet is pressed", async () => {
    renderFlow({ type: "yes-no", prompt: "Ready?" });
    await passIntroduction();

    fireEvent.click(screen.getByRole("button", { name: /Not yet/i }));
    expect(
      screen.getByRole("button", { name: /Yes, I'm ready/i }),
    ).toBeDefined();
    expect(screen.getByText("Ready?")).toBeDefined();
  });
});

describe("ExperienceOrchestrator entry gates", () => {
  it("shows the ribbon cut by default", () => {
    renderFlow();
    expect(
      screen.getByRole("button", { name: copy.introduction.cutRibbonAria }),
    ).toBeDefined();
  });

  it("replaces the ribbon with the wax-seal gate and advances on tap", async () => {
    renderFlow({ type: "yes-no", prompt: "Go?" }, "wax-seal");

    const seal = screen.getByRole("button", {
      name: copy.unlock.gates["wax-seal"].hint,
    });
    expect(
      screen.queryByRole("button", { name: copy.introduction.cutRibbonAria }),
    ).toBeNull();

    fireEvent.click(seal);
    await waitFor(
      () => {
        expect(
          screen.queryByRole("button", {
            name: copy.unlock.gates["wax-seal"].hint,
          }),
        ).toBeNull();
      },
      { timeout: 5000 },
    );
    await waitFor(
      () => {
        expect(
          screen.getByRole("button", { name: /Yes, I'm ready/i }),
        ).toBeDefined();
      },
      { timeout: 3000 },
    );
  });
});

/** @vitest-environment jsdom */
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import Home from "./page";
import { LanguageProvider } from "@/components/landing/language-provider";

// Language context moved to the root layout — the test renders Home
// without a layout, so wrap it here.
const renderHome = () => render(<LanguageProvider><Home /></LanguageProvider>);

// vitest globals are off, so RTL's automatic cleanup never registers.
afterEach(cleanup);

// next/image, next/link, and useRouter need app-router context jsdom lacks.
vi.mock("next/image", () => ({
  default: ({
    src,
    alt,
    priority,
    ...rest
  }: React.ImgHTMLAttributes<HTMLImageElement> & { priority?: boolean }) => {
    void priority; // test env has no next/image optimizer — plain img instead
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt ?? ""} {...rest} />;
  },
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
    href: string;
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

// The header calls createClient() to resolve auth state; stub it so
// the test environment doesn't need NEXT_PUBLIC_SUPABASE_* env vars.
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      getUser: () => Promise.resolve({ data: { user: null } }),
      onAuthStateChange: () => ({
        data: { subscription: { unsubscribe: vi.fn() } },
      }),
    },
  }),
}));

// The header toggles the theme; the provider lives in the root layout,
// which this test doesn't render, so stub the hook.
vi.mock("next-themes", () => ({
  ThemeProvider: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
  useTheme: () => ({
    theme: "light",
    resolvedTheme: "light",
    setTheme: vi.fn(),
  }),
}));

describe("Landing page", () => {
  it("renders the headline and hero logo", () => {
    renderHome();

    expect(
      screen.getByRole("heading", { level: 1, name: /surprise/i }),
    ).toBeDefined();
    expect(
      screen.getByAltText("Wishire — surprise gift box with a letter"),
    ).toBeDefined();
  });

  it("explains the app, the audience, and the four steps", () => {
    renderHome();

    expect(
      screen.getByRole("heading", { name: "A gift that lives in a link" }),
    ).toBeDefined();
    expect(
      screen.getByRole("heading", { name: "Made for the people you care about" }),
    ).toBeDefined();
    expect(
      screen.getByRole("heading", { name: "From idea to link in four steps" }),
    ).toBeDefined();

    for (const step of [
      "Start creating",
      "Tell your story",
      "Add a surprise gate",
      "Publish & share",
    ]) {
      expect(screen.getByRole("heading", { name: step })).toBeDefined();
    }
  });

  it("links footer navigation to real routes and anchors", () => {
    renderHome();

    const footer = screen.getByRole("contentinfo");
    expect(footer.querySelector('a[href="#how"]')).not.toBeNull();
    expect(footer.querySelector('a[href="#features"]')).not.toBeNull();
    expect(footer.querySelector('a[href="/login"]')).not.toBeNull();
    expect(footer.querySelector('a[href="/signup"]')).not.toBeNull();
    expect(footer.querySelector('a[href="/dashboard"]')).not.toBeNull();
  });

  it("offers Start Creating in the header, hero, CTA band, and footer", () => {
    renderHome();

    expect(
      screen.getAllByRole("button", { name: /start creating/i }).length,
    ).toBeGreaterThanOrEqual(4);
  });
});

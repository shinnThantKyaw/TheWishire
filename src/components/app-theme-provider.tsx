"use client";

import { ThemeProvider } from "next-themes";

/**
 * next-themes wrapper that silences React19's dev warning for inline
 * scripts (Next docs: preventing-flash-before-hydration). The FOUC
 * script must be executable while the server HTML parses, but React
 * warns when a client render *creates* a script tag — so the type is
 * text/javascript on the server pass and text/plain on the client
 * pass. suppressHydrationWarning (set by next-themes on the script)
 * reconciles the attribute difference.
 *
 * The typeof window check must live in a client component: props from
 * a server component are serialized once and would be constant.
 */
export const AppThemeProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => (
  <ThemeProvider
    attribute="class"
    defaultTheme="system"
    enableSystem
    disableTransitionOnChange
    scriptProps={{
      type: typeof window === "undefined" ? "text/javascript" : "text/plain",
    }}
  >
    {children}
  </ThemeProvider>
);

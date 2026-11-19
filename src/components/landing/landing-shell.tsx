"use client";

import type { ReactNode } from "react";
import { useLandingLanguage } from "@/components/landing/language-provider";

/**
 * Page-height flex shell for the landing page. Also applies the
 * Myanmar font stack when Burmese is active: Geist has no Myanmar
 * coverage, so Padauk follows it as the fallback for Burmese glyphs.
 */
export const LandingShell = ({ children }: { children: ReactNode }) => {
  const { lang } = useLandingLanguage();

  return (
    <div
      className="flex min-h-dvh flex-col"
      style={
        lang === "my"
          ? { fontFamily: "var(--font-geist-sans), var(--font-padauk), sans-serif" }
          : undefined
      }
    >
      {children}
    </div>
  );
};

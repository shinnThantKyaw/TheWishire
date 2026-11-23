"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLandingLanguage } from "@/components/landing/language-provider";

interface ThemeToggleProps {
  className?: string;
}

/**
 * Compact light/dark switch usable on any page — ThemeProvider and
 * LanguageProvider both live in the root layout, so this works in the
 * dashboard header, auth pages, etc. The mounted gate keeps the first
 * client render identical to the server (Moon icon) even when a dark
 * preference is already stored — otherwise hydration mismatches.
 */
export const ThemeToggle = ({ className }: ThemeToggleProps) => {
  const { resolvedTheme, setTheme } = useTheme();
  const { t } = useLandingLanguage();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === "dark";
  const label = isDark ? t.nav.switchToLight : t.nav.switchToDark;

  return (
    <Button
      variant="ghost"
      size="icon-lg"
      className={cn("size-9", className)}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={label}
      title={label}
    >
      {isDark ? (
        <Sun className="size-[18px]" />
      ) : (
        <Moon className="size-[18px]" />
      )}
    </Button>
  );
};

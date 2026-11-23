"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  langLabels,
  langNames,
  landingLangs,
  type LandingLang,
} from "@/config/landing-copy";
import { useLandingLanguage } from "@/components/landing/language-provider";

interface LanguageSwitcherProps {
  className?: string;
  /** Drop the EN/မြန်မာ label below sm — for tight headers. */
  hideLabelOnMobile?: boolean;
}

/**
 * EN/မြန်မာ dropdown backed by the root-layout LanguageProvider, so the
 * choice persists across landing → dashboard → editor navigation.
 * Same behavior as the landing header's inline version (outside-click
 * and Escape close the menu).
 */
export const LanguageSwitcher = ({
  className,
  hideLabelOnMobile = false,
}: LanguageSwitcherProps) => {
  const { lang, setLang } = useLandingLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handlePick = (code: LandingLang) => {
    setLang(code);
    setOpen(false);
  };

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <Button
        variant="ghost"
        size="sm"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Language"
        onClick={() => setOpen((o) => !o)}
        className="gap-1.5 px-2.5"
      >
        <Languages className="size-4" />
        <span
          className={cn(
            "text-xs font-semibold",
            hideLabelOnMobile && "hidden sm:inline",
          )}
        >
          {langLabels[lang]}
        </span>
      </Button>
      {open && (
        <div
          role="menu"
          aria-label="Language"
          className="absolute right-0 top-[calc(100%+6px)] z-50 w-40 overflow-hidden rounded-xl border border-border/70 bg-popover p-1 shadow-lg"
        >
          {landingLangs.map((code) => (
            <button
              key={code}
              type="button"
              role="menuitemradio"
              aria-checked={lang === code}
              onClick={() => handlePick(code)}
              className={cn(
                "flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-muted",
                lang === code &&
                  "font-semibold text-rose-600 dark:text-rose-400",
              )}
            >
              {langNames[code]}
              {lang === code && <Check className="size-4" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

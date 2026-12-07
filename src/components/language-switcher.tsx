"use client";

import { Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  langLabels,
  langNames,
  type LandingLang,
} from "@/config/landing-copy";
import { useLandingLanguage } from "@/components/landing/language-provider";

const switcherLangs: readonly LandingLang[] = ["my", "en"];

interface LanguageSwitcherProps {
  className?: string;
  /** Kept for backwards compatibility; both labels always stay visible for clarity. */
  hideLabelOnMobile?: boolean;
}

/**
 * Dual segmented pill toggle (`မြန်မာ | EN`) backed by the root LanguageProvider.
 * Shows both languages side-by-side with a globe icon and rose active pill so
 * non-technical visitors recognize and switch languages in a single tap.
 */
export const LanguageSwitcher = ({
  className,
  hideLabelOnMobile: _hideLabelOnMobile = false,
}: LanguageSwitcherProps) => {
  void _hideLabelOnMobile;
  const { lang, setLang } = useLandingLanguage();

  return (
    <div
      role="group"
      aria-label="Language / ဘာသာစကား"
      title="Switch language / ဘာသာစကားပြောင်းရန်"
      className={cn(
        "inline-flex shrink-0 items-center gap-0.5 rounded-full border border-rose-200/90 bg-rose-50/90 p-0.5 shadow-xs dark:border-rose-800/70 dark:bg-rose-950/50",
        className,
      )}
    >
      <Globe
        aria-hidden
        className="ml-1.5 mr-0.5 hidden size-4 shrink-0 text-rose-500 sm:block dark:text-rose-400"
      />
      {switcherLangs.map((code) => {
        const active = lang === code;
        return (
          <button
            key={code}
            type="button"
            aria-pressed={active}
            title={langNames[code]}
            onClick={() => setLang(code)}
            className={cn(
              "inline-flex min-h-[26px] min-w-[36px] cursor-pointer items-center justify-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs leading-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/60 sm:min-h-8 sm:min-w-[48px] sm:px-3 sm:py-1 sm:text-[13px]",
              active
                ? "bg-gradient-to-r from-rose-500 to-pink-500 font-semibold text-white shadow-sm"
                : "font-medium text-rose-950/70 hover:bg-white/85 hover:text-rose-950 dark:text-rose-100/75 dark:hover:bg-rose-900/60 dark:hover:text-white",
            )}
          >
            {langLabels[code]}
          </button>
        );
      })}
    </div>
  );
};

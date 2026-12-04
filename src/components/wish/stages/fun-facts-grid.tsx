"use client";

import { motion, useReducedMotion } from "motion/react";
import { Languages } from "lucide-react";
import { copy } from "@/config/copy";
import type { FactItem } from "@/lib/fun-facts";

export type FactsLanguage = "my" | "en";

const FACT_LANGUAGE_OPTIONS: { value: FactsLanguage; label: string }[] = [
  { value: "my", label: "မြန်မာ" },
  { value: "en", label: "English" },
];

/** Returns true for bright hex colors so active pills keep crisp text contrast. */
const isLightHex = (color: string): boolean => {
  const match = /^#([0-9a-f]{6})$/i.exec(color.trim());
  if (!match) return false;
  const int = parseInt(match[1], 16);
  const r = (int >> 16) & 255;
  const g = (int >> 8) & 255;
  const b = int & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.68;
};

/** Compact segmented language switcher for toggling Myanmar / English Fun Facts. */
export const FunFactsLanguageToggle = ({
  lang,
  onChange,
  primaryColor = "#E91E63",
  foregroundColor = "#1A1A2E",
  layoutId = "fun-facts-lang-pill",
}: {
  lang: FactsLanguage;
  onChange: (next: FactsLanguage) => void;
  primaryColor?: string;
  foregroundColor?: string;
  layoutId?: string;
}) => {
  const reduceMotion = useReducedMotion();
  const activeTextColor = isLightHex(primaryColor) ? "#15191C" : "#FFFFFF";
  const usesCssVar = primaryColor.startsWith("var(");

  return (
    <div
      className="mt-3.5 inline-flex items-center gap-1 rounded-full border p-1 shadow-sm backdrop-blur-sm"
      style={{
        borderColor: usesCssVar
          ? "color-mix(in srgb, var(--wish-primary, #E91E63) 28%, transparent)"
          : `${primaryColor}35`,
        backgroundColor: usesCssVar
          ? "color-mix(in srgb, var(--wish-primary, #E91E63) 10%, transparent)"
          : `${primaryColor}12`,
      }}
      role="group"
      aria-label="Fun facts language"
    >
      <span
        className="flex items-center pl-2 pr-0.5"
        style={{ color: primaryColor, opacity: 0.85 }}
        aria-hidden="true"
      >
        <Languages className="h-3.5 w-3.5" />
      </span>
      {FACT_LANGUAGE_OPTIONS.map((option) => {
        const active = lang === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            className="relative rounded-full px-3 py-1 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2"
            style={{
              color: active ? activeTextColor : foregroundColor,
              opacity: active ? 1 : 0.72,
            }}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 420, damping: 32 }
                }
                className="absolute inset-0 rounded-full shadow-sm"
                style={{ backgroundColor: primaryColor }}
              />
            )}
            <span className="relative z-10">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
};

/** Design tokens (emoji, accent color, card gradient) keyed by fact id. */
export const FACT_DESIGN: Record<string, { emoji: string; color: string; bg: string }> = {
  zodiac: {
    emoji: "♈",
    color: "#7C4DFF",
    bg: "linear-gradient(135deg, #EDE7F6, #D1C4E9)",
  },
  birthstone: {
    emoji: "💎",
    color: "#00BCD4",
    bg: "linear-gradient(135deg, #E0F7FA, #B2EBF2)",
  },
  birthFlower: {
    emoji: "🌸",
    color: "#E91E63",
    bg: "linear-gradient(135deg, #FCE4EC, #F8BBD0)",
  },
  funFact: {
    emoji: "🎂",
    color: "#FF9800",
    bg: "linear-gradient(135deg, #FFF3E0, #FFE0B2)",
  },
  luckyColor: {
    emoji: "🎨",
    color: "#9C27B0",
    bg: "linear-gradient(135deg, #F3E5F5, #E1BEE7)",
  },
  birthdayWish: {
    emoji: "🌟",
    color: "#FF5722",
    bg: "linear-gradient(135deg, #FBE9E7, #FFCCBC)",
  },
};

const FALLBACK_DESIGN = {
  emoji: "✨",
  color: "#E91E63",
  bg: "linear-gradient(135deg, #FCE4EC, #F8BBD0)",
};

/** Shared birthdate fun-facts card grid used in ClosingScreen and FancyFactsStage. */
export const FunFactsGrid = ({
  facts,
  lang = "my",
  className = "grid gap-4 sm:grid-cols-2",
}: {
  facts?: FactItem[];
  lang?: FactsLanguage;
  className?: string;
}) => {
  const reduceMotion = useReducedMotion();
  const factItems = facts && facts.length > 0 ? facts : copy.facts.sample;

  return (
    <div className={className}>
      {factItems.map((fact, index) => {
        const design = FACT_DESIGN[fact.id] ?? FALLBACK_DESIGN;
        const localized = lang === "en" && fact.en ? fact.en : fact;
        return (
          <motion.div
            key={fact.id}
            className="group relative overflow-hidden rounded-2xl p-5 text-left shadow-sm"
            style={{ background: design.bg }}
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.15 + index * 0.08,
              type: "spring",
              stiffness: 240,
              damping: 22,
            }}
            whileHover={reduceMotion ? undefined : { scale: 1.02, y: -3 }}
          >
            <motion.div
              key={lang}
              initial={reduceMotion ? false : { opacity: 0.35, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
            >
              {/* Category badge */}
              <div
                className="mb-2.5 inline-block rounded-full px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider"
                style={{
                  backgroundColor: `${design.color}18`,
                  color: design.color,
                }}
              >
                {localized.category}
              </div>

              {/* Emoji + Title */}
              <div className="flex items-start gap-3">
                <span className="text-2xl sm:text-3xl" aria-hidden="true">
                  {design.emoji}
                </span>
                <div className="min-w-0">
                  <h3
                    className="text-sm font-bold sm:text-base"
                    style={{
                      color: "#3E2723",
                      fontFamily: "var(--wish-font-heading), Georgia, serif",
                    }}
                  >
                    {localized.title}
                  </h3>
                  <p
                    className="mt-1 text-xs leading-relaxed sm:text-sm"
                    style={{ color: "#5D4037", opacity: 0.88 }}
                  >
                    {localized.detail}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Decorative corner sparkle */}
            <div
              className="pointer-events-none absolute -bottom-2 -right-2 text-4xl opacity-10"
              style={{ transform: "rotate(15deg)" }}
              aria-hidden="true"
            >
              {design.emoji}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

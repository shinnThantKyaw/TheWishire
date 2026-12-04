"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { StageContainer } from "../stage-container";
import {
  FunFactsGrid,
  FunFactsLanguageToggle,
  type FactsLanguage,
} from "./fun-facts-grid";
import { copy } from "@/config/copy";
import type { AnimationConfig } from "@/types/template";
import type { FlowMode } from "@/types/wish";
import type { FactItem } from "@/lib/fun-facts";

interface FancyFactsStageProps {
  flowMode?: FlowMode;
  animation?: AnimationConfig;
  onAdvance: () => void;
  /** Back navigation — shown as a secondary button when provided. */
  onBack?: () => void;
  /**
   * Birthdate-derived facts from computeFunFacts(). Falls back to the
   * static sample set for the legacy stage-based flow.
   */
  facts?: FactItem[];
}

/**
 * FancyFactsStage — displays zodiac, birthstone, flowers, and fun birthday facts
 * in a beautiful card grid with staggered reveal animations.
 */
export const FancyFactsStage = ({
  flowMode = "scroll",
  animation,
  onAdvance,
  onBack,
  facts,
}: FancyFactsStageProps) => {
  const isButtonMode = flowMode === "buttons";
  const [factsLang, setFactsLang] = useState<FactsLanguage>("my");

  return (
    <StageContainer animation={animation} className="flex-col px-4 sm:px-6">
      <div className="mx-auto w-full max-w-2xl py-12">
        {/* Title */}
        <motion.div
          className="mb-10 text-center"
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
        >
          <h2
            className="text-3xl font-bold sm:text-4xl"
            style={{
              color: "var(--wish-foreground, #1A1A2E)",
              fontFamily: "var(--wish-font-heading), Georgia, serif",
            }}
          >
            ✨ A Little About You ✨
          </h2>
          <p
            className="mt-2 text-sm"
            style={{ color: "var(--wish-foreground, #1A1A2E)", opacity: 0.5 }}
          >
            {factsLang === "en" ? copy.facts.subtitleEn : copy.facts.subtitle}
          </p>
          <FunFactsLanguageToggle
            lang={factsLang}
            onChange={setFactsLang}
            primaryColor="var(--wish-primary, #E91E63)"
            foregroundColor="var(--wish-foreground, #1A1A2E)"
            layoutId="fancy-facts-lang-pill"
          />
        </motion.div>

        {/* Facts grid */}
        <FunFactsGrid facts={facts} lang={factsLang} />

        {/* Navigation buttons */}
        {!isButtonMode && (
          <motion.div
            className="mt-10 flex flex-wrap items-center justify-center gap-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            {onBack && (
              <motion.button
                onClick={onBack}
                className="rounded-full border px-6 py-3.5 text-sm font-semibold"
                style={{
                  borderColor: "color-mix(in srgb, var(--wish-foreground, #1A1A2E) 25%, transparent)",
                  color: "var(--wish-foreground, #1A1A2E)",
                }}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.97 }}
              >
                ← {copy.navigation.back}
              </motion.button>
            )}
            <motion.button
              onClick={onAdvance}
              className="relative overflow-hidden rounded-full px-10 py-3.5 text-sm font-semibold text-white shadow-lg"
              style={{
                background: "linear-gradient(135deg, var(--wish-primary, #E91E63), var(--wish-accent, #FF80AB))",
                boxShadow: "0 4px 16px rgba(233, 30, 99, 0.3)",
              }}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.97 }}
            >
              {copy.common.continue}
              <motion.span
                className="ml-2 inline-block"
                animate={{ x: [0, 4, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                →
              </motion.span>
            </motion.button>
          </motion.div>
        )}
      </div>
    </StageContainer>
  );
};

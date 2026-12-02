"use client";

import { motion } from "motion/react";
import { copy } from "@/config/copy";
import { injectNicknamesIntoText } from "@/lib/nickname-sync";
import type { CustomGifScreen } from "@/types/wish";

interface CustomGifScreenViewProps {
  screen: CustomGifScreen;
  recipientName: string;
  senderName: string;
  recipientNickname?: string;
  senderNickname?: string;
  index?: number;
  total?: number;
  onNext: () => void;
  onBack?: () => void;
  primaryColor?: string;
  secondaryColor?: string;
  backgroundColor?: string;
  foregroundColor?: string;
}

/**
 * Full-screen recipient view for a creator's custom GIF + message screen.
 * Supports centered, polaroid, and side-by-side layouts styled with the
 * wish's theme palette.
 */
export const CustomGifScreenView = ({
  screen,
  recipientName,
  senderName,
  recipientNickname,
  senderNickname,
  index = 0,
  total = 1,
  onNext,
  onBack,
  primaryColor = "#E91E63",
  secondaryColor = "#F48FB1",
  backgroundColor = "#FFF0F5",
  foregroundColor = "#1A1A2E",
}: CustomGifScreenViewProps) => {
  const rn = recipientNickname?.trim() || recipientName?.trim() || "ချစ်ရသူ";
  const sn = senderNickname?.trim() || senderName?.trim() || "ကိုကို";

  const resolvedTitle = screen.title
    ? injectNicknamesIntoText(screen.title, rn, sn)
    : undefined;
  const resolvedMessage = screen.message
    ? injectNicknamesIntoText(screen.message, rn, sn)
    : "";

  const isSplit = screen.layout === "split";
  const isPolaroid = screen.layout === "polaroid";

  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12 sm:px-6"
      style={{ backgroundColor }}
    >
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -left-28 -top-24 h-[380px] w-[380px] rounded-full"
          style={{
            background: `radial-gradient(circle, ${secondaryColor}30, transparent 70%)`,
            filter: "blur(40px)",
          }}
        />
        <div
          className="absolute -bottom-32 -right-28 h-[420px] w-[420px] rounded-full"
          style={{
            background: `radial-gradient(circle, ${primaryColor}20, transparent 70%)`,
            filter: "blur(45px)",
          }}
        />
      </div>

      <motion.div
        key={screen.id}
        className={`relative z-10 w-full ${isSplit ? "max-w-3xl" : "max-w-xl"}`}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 22 }}
      >
        {total > 1 && (
          <div className="mb-5 flex justify-center gap-1.5" aria-hidden>
            {Array.from({ length: total }).map((_, i) => (
              <span
                key={i}
                className="h-1.5 rounded-full transition-all"
                style={{
                  width: i === index ? 20 : 6,
                  backgroundColor:
                    i === index ? primaryColor : `${primaryColor}40`,
                }}
              />
            ))}
          </div>
        )}

        <div
          className={`overflow-hidden rounded-3xl border shadow-xl backdrop-blur-md ${
            isSplit
              ? "grid items-center gap-6 p-6 sm:grid-cols-2 sm:p-8"
              : "flex flex-col items-center p-6 text-center sm:p-8"
          }`}
          style={{
            backgroundColor: "rgba(255,255,255,0.82)",
            borderColor: `${primaryColor}25`,
          }}
        >
          {/* GIF visual */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.12, type: "spring", stiffness: 220, damping: 20 }}
            className={
              isPolaroid
                ? "mb-5 -rotate-1 rounded-xl bg-white p-3 pb-7 shadow-lg ring-1 ring-black/5"
                : isSplit
                  ? "flex items-center justify-center"
                  : "mb-5 flex items-center justify-center"
            }
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={screen.gifUrl}
              alt={screen.gifAlt || resolvedTitle || "Cute GIF"}
              className={
                isPolaroid
                  ? "max-h-60 w-auto rounded-md object-contain sm:max-h-64"
                  : "max-h-60 w-auto rounded-2xl object-contain shadow-sm sm:max-h-72"
              }
            />
          </motion.div>

          {/* Heading + Message */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.22, duration: 0.45 }}
            className={`space-y-3 ${isSplit ? "text-center sm:text-left" : "text-center"}`}
          >
            {resolvedTitle && (
              <h2
                className="text-2xl font-bold leading-snug sm:text-3xl"
                style={{
                  color: foregroundColor,
                  fontFamily: "var(--wish-font-heading), Georgia, serif",
                }}
              >
                {resolvedTitle}
              </h2>
            )}
            {resolvedMessage && (
              <p
                className="whitespace-pre-line text-base leading-relaxed sm:text-lg"
                style={{ color: foregroundColor, opacity: 0.85 }}
              >
                {resolvedMessage}
              </p>
            )}
          </motion.div>
        </div>

        {/* Navigation buttons */}
        <motion.div
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          {onBack && (
            <motion.button
              type="button"
              onClick={onBack}
              className="rounded-full border px-6 py-3.5 text-sm font-semibold"
              style={{
                borderColor: `color-mix(in srgb, ${foregroundColor} 25%, transparent)`,
                color: foregroundColor,
              }}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.97 }}
            >
              ← {copy.navigation.back}
            </motion.button>
          )}
          <motion.button
            type="button"
            onClick={onNext}
            className="relative overflow-hidden rounded-full px-10 py-3.5 text-sm font-semibold text-white shadow-lg"
            style={{
              background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
              boxShadow: `0 4px 16px ${primaryColor}45`,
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
      </motion.div>
    </div>
  );
};

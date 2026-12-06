"use client";

import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import type { CSSProperties, TouchEvent } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Check, ChevronLeft, ChevronRight, Clover, Download, Gamepad2, Gift, Heart, LockOpen, Play, Sparkle } from "lucide-react";
import { copy, interpolate } from "@/config/copy";
import { injectNicknamesIntoText } from "@/lib/nickname-sync";
import { getOrCreateWishPlayerId } from "@/lib/player-id";
import { WISH_SYNC_EVENT } from "@/lib/wish-sync-client";
import type { GiftSubScreen, WonReward } from "@/types/experience";
import type { GiftChapterConfig } from "@/types/wish";
import { downloadRewardTicketPng } from "@/lib/reward-ticket";
import { MultipleChoiceGate } from "../challenges/multiple-choice-gate";
import { HeartCatchGame } from "../challenges/heart-catch-game";
import { BonusMiniGames } from "./bonus-mini-games";

interface GiftChapterProps {
  giftSubScreen: GiftSubScreen;
  config?: GiftChapterConfig;
  customIntro?: string;
  customIntroSub?: string;
  customLikeQuestion?: string;
  recipientName?: string;
  senderName?: string;
  /** Casual names for sender-voice copy; fall back to the full names.
   *  senderName itself stays full-name for the ticket claim footer. */
  recipientNickname?: string;
  senderNickname?: string;
  onNextSubScreen: () => void;
  primaryColor?: string;
  foregroundColor?: string;
}

/**
 * Screen 9: Gift Chapter.
 * Multi-stage: challenge → main gift → bonus intro → mini-game → reward result
 */
export const GiftChapter = ({
  giftSubScreen,
  config,
  customIntro,
  customIntroSub,
  customLikeQuestion,
  recipientName = "",
  senderName = "",
  recipientNickname = recipientName,
  senderNickname = senderName,
  onNextSubScreen,
  primaryColor = "#E91E63",
  foregroundColor = "#1A1A2E",
}: GiftChapterProps) => {
  // Track every prize won on spin wheel & gift boxes → shown on reward-result tickets
  const [wonItems, setWonItems] = useState<WonReward[]>([]);
  // Server-restored remaining attempts: undefined while loading, null on offline/demo/preview fallback
  const [spinRemaining, setSpinRemaining] = useState<number | null | undefined>(() =>
    typeof window !== "undefined" && !window.location.pathname.split("/")[2]
      ? null
      : undefined,
  );
  const [giftBoxRemaining, setGiftBoxRemaining] = useState<number | null | undefined>(() =>
    typeof window !== "undefined" && !window.location.pathname.split("/")[2]
      ? null
      : undefined,
  );

  const handleWin = useCallback((won: WonReward) => {
    setWonItems((prev) =>
      prev.some((existing) => existing.proof.verifyToken === won.proof.verifyToken)
        ? prev
        : [...prev, won],
    );
  }, []);

  // Restore wallet & remaining bonus-game chances from server on mount and
  // re-sync immediately whenever the creator edits chances or resets rewards.
  const miniGameAttempts = config?.miniGame?.attempts;
  const giftBoxAttempts = config?.giftBoxPicking?.attempts;
  const giftBoxCount = config?.giftBoxPicking?.boxes?.length;

  useEffect(() => {
    const slug = window.location.pathname.split("/")[2];
    if (!slug) return;
    const playerId = getOrCreateWishPlayerId();
    let active = true;
    let activeController: AbortController | null = null;

    const loadRewards = async () => {
      activeController?.abort();
      const controller = new AbortController();
      activeController = controller;
      try {
        const res = await fetch(
          `/api/w/${slug}/rewards?playerId=${encodeURIComponent(playerId)}`,
          { signal: controller.signal, cache: "no-store" },
        );
        if (!active) return;
        if (!res.ok) {
          setSpinRemaining(null);
          setGiftBoxRemaining(null);
          return;
        }
        const data = (await res.json()) as {
          won: WonReward[];
          remaining: number;
          giftBoxRemaining?: number;
        };
        if (!active) return;
        setWonItems(data.won);
        setSpinRemaining(data.remaining);
        if (typeof data.giftBoxRemaining === "number") {
          setGiftBoxRemaining(data.giftBoxRemaining);
        } else {
          setGiftBoxRemaining(null);
        }
      } catch {
        if (active && !controller.signal.aborted) {
          setSpinRemaining(null);
          setGiftBoxRemaining(null);
        }
      }
    };

    void loadRewards();
    const handleSync = () => {
      void loadRewards();
    };
    window.addEventListener(WISH_SYNC_EVENT, handleSync);

    return () => {
      active = false;
      activeController?.abort();
      window.removeEventListener(WISH_SYNC_EVENT, handleSync);
    };
  }, [miniGameAttempts, giftBoxAttempts, giftBoxCount]);

  return (
    <div className="min-h-screen px-4 py-12">
      <AnimatePresence mode="wait">
        {giftSubScreen === "challenge" && (
          <GiftGate
            key="challenge"
            config={config}
            customIntro={customIntro}
            customIntroSub={customIntroSub}
            recipientName={recipientName}
            senderName={senderName}
            recipientNickname={recipientNickname}
            senderNickname={senderNickname}
            onComplete={onNextSubScreen}
            primaryColor={primaryColor}
            foregroundColor={foregroundColor}
          />
        )}
        {giftSubScreen === "main-gift" && (
          <MainGiftReveal
            key="main-gift"
            config={config}
            customLikeQuestion={customLikeQuestion}
            recipientName={recipientName}
            senderName={senderName}
            recipientNickname={recipientNickname}
            senderNickname={senderNickname}
            onComplete={onNextSubScreen}
            primaryColor={primaryColor}
            foregroundColor={foregroundColor}
          />
        )}
        {giftSubScreen === "bonus-intro" && (
          <BonusIntro
            key="bonus-intro"
            config={config}
            recipientName={recipientName}
            recipientNickname={recipientNickname}
            onComplete={onNextSubScreen}
            spinAttemptsLeft={spinRemaining}
            giftBoxAttemptsLeft={giftBoxRemaining}
            primaryColor={primaryColor}
            foregroundColor={foregroundColor}
          />
        )}
        {giftSubScreen === "mini-game" && (
          <BonusMiniGames
            key="mini-game"
            config={config}
            senderName={senderName}
            onComplete={onNextSubScreen}
            onWin={handleWin}
            initialRemaining={spinRemaining}
            onSpinRemainingChange={setSpinRemaining}
            onGiftBoxRemainingChange={setGiftBoxRemaining}
            primaryColor={primaryColor}
            foregroundColor={foregroundColor}
          />
        )}
        {giftSubScreen === "reward-result" && (
          <RewardResult
            key="reward-result"
            wonItems={wonItems}
            senderName={senderName}
            onComplete={onNextSubScreen}
            primaryColor={primaryColor}
            foregroundColor={foregroundColor}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

// ─── Gift Gate (Challenge) ──────────────────────────────

const GiftGate = ({
  config,
  customIntro,
  customIntroSub,
  recipientName,
  senderName,
  recipientNickname,
  senderNickname,
  onComplete,
  primaryColor,
  foregroundColor,
}: {
  config?: GiftChapterConfig;
  customIntro?: string;
  customIntroSub?: string;
  recipientName?: string;
  senderName?: string;
  recipientNickname?: string;
  senderNickname?: string;
  onComplete: () => void;
  primaryColor: string;
  foregroundColor: string;
}) => {
  const gate = config?.gateAction ?? { type: "tap" as const, prompt: copy.gateDefaults.gift };
  const [done, setDone] = useState(false);

  const rn = recipientNickname?.trim() || recipientName?.trim() || "ချစ်ရသူ";
  const sn = senderNickname?.trim() || senderName?.trim() || "ကိုကို";

  // Challenge-specific instruction tail
  const challengeType = config?.challenge?.type ?? "tap";
  const defaultInstruction =
    challengeType === "multiple-choice"
      ? copy.challenges.instructions.multipleChoice
      : challengeType === "heart-catch"
        ? copy.challenges.instructions.heartCatch
        : challengeType === "pin"
          ? copy.challenges.instructions.pin
          : copy.challenges.instructions.tap;

  const defaultGateText = `${copy.chapters.gift.introSubLead} ${defaultInstruction}`;
  const gateText = customIntroSub || defaultGateText;

  const handleComplete = () => {
    setDone(true);
    setTimeout(onComplete, 800);
  };

  return (
    <motion.div
      className="flex flex-col items-center py-8"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
    >
      <img
        src="/Logo/Logo.png"
        alt={copy.common.wishire}
        className="mb-4 h-14 w-14 object-contain"
        draggable={false}
      />
      <h3
        className="mb-2 text-lg font-bold"
        style={{
          fontFamily: "var(--wish-font-heading), Playfair Display, serif",
          color: foregroundColor,
        }}
      >
        {customIntro
          ? injectNicknamesIntoText(customIntro, rn, sn)
          : copy.chapters.gift.intro}
      </h3>
      <p
        className="mb-1 max-w-sm px-4 text-center text-sm leading-relaxed"
        style={{ color: foregroundColor, opacity: 0.65 }}
      >
        {injectNicknamesIntoText(gateText, rn, sn)}
      </p>

      {/* Wave 2 challenge gate — takes precedence over legacy gateAction */}
      {config?.challenge?.type === "multiple-choice" && (
        <MultipleChoiceGate
          question={config.challenge.question}
          options={config.challenge.options}
          onComplete={handleComplete}
          primaryColor={primaryColor}
          foregroundColor={foregroundColor}
        />
      )}
      {config?.challenge?.type === "heart-catch" && (
        <HeartCatchGame
          heartsToCatch={config.challenge.heartsToCatch}
          timeLimitSeconds={config.challenge.timeLimitSeconds}
          spawnIntervalMs={config.challenge.spawnIntervalMs}
          onComplete={handleComplete}
          primaryColor={primaryColor}
          foregroundColor={foregroundColor}
        />
      )}
      {config?.challenge?.type === "pin" && (
        <PinGate
          pin={config.challenge.pin}
          hint={config.challenge.hint}
          recipientName={recipientName}
          recipientNickname={recipientNickname}
          onComplete={handleComplete}
          primaryColor={primaryColor}
          foregroundColor={foregroundColor}
        />
      )}

      {/* Legacy gate (no Wave 2 challenge configured) */}
      {!config?.challenge && gate.type === "password" && (
        <PasswordGate answer={gate.answer} onComplete={handleComplete} primaryColor={primaryColor} foregroundColor={foregroundColor} />
      )}
      {!config?.challenge && gate.type === "pin" && (
        <PinGate pin={gate.pin} hint={gate.hint} recipientName={recipientName} recipientNickname={recipientNickname} onComplete={handleComplete} primaryColor={primaryColor} foregroundColor={foregroundColor} />
      )}
      {!config?.challenge && gate.type === "yes-no" && (
        <YesNoGate prompt={gate.prompt} onComplete={handleComplete} primaryColor={primaryColor} foregroundColor={foregroundColor} />
      )}
      {!config?.challenge && gate.type === "tap" && (
        <motion.button
          onClick={handleComplete}
          className="mt-4 rounded-full px-8 py-3 text-sm font-semibold text-white shadow-lg"
          style={{
            background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)`,
            boxShadow: `0 4px 16px ${primaryColor}30`,
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {gate.prompt}
        </motion.button>
      )}
    </motion.div>
  );
};

// ─── PIN Gate ───────────────────────────────────────────

const PinGate = ({
  pin,
  hint,
  recipientName,
  recipientNickname,
  onComplete,
  primaryColor,
  foregroundColor,
}: {
  pin: string;
  hint: string;
  recipientName?: string;
  recipientNickname?: string;
  onComplete: () => void;
  primaryColor: string;
  foregroundColor: string;
}) => {
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const pinLen = Math.max(1, pin.length);

  const submit = useCallback(() => {
    if (input === pin) {
      setSuccess(true);
      setSubmitting(true);
      // Overlay animation takes ~3s, then fade out
      setTimeout(onComplete, 3200);
    } else {
      setError(true);
      setTimeout(() => setError(false), 500);
      setInput("");
    }
  }, [input, pin, onComplete]);

  const handleDigit = (digit: string) => {
    if (input.length >= pinLen || success || submitting) return;
    const next = input + digit;
    setInput(next);
    if (next.length === pinLen) {
      setTimeout(() => {
        if (next === pin) {
          setSuccess(true);
          setSubmitting(true);
          setTimeout(onComplete, 3200);
        } else {
          setError(true);
          setTimeout(() => setError(false), 500);
          setInput("");
        }
      }, 150);
    }
  };

  const handleBackspace = () => {
    if (success || submitting) return;
    setInput((prev) => prev.slice(0, -1));
  };

  const slotSizeClass =
    pinLen <= 5
      ? "h-14 w-12 text-2xl"
      : pinLen <= 7
        ? "h-12 w-10 text-xl"
        : "h-10 w-8 text-base";

  return (
    <motion.div
      className="mt-6 flex flex-col items-center"
      animate={error && !prefersReducedMotion ? { x: [-8, 8, -6, 6, 0] } : {}}
      role="region"
      aria-label={copy.chapters.gift.pinChallengeAria}
    >
      {/* Hint card */}
      <motion.div
        className="mb-4 rounded-2xl px-5 py-3 text-center"
        style={{
          background: `linear-gradient(135deg, ${primaryColor}10, ${primaryColor}08)`,
          border: `1px solid ${primaryColor}20`,
        }}
        initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <p className="text-xs uppercase tracking-wider" style={{ color: primaryColor, opacity: 0.7 }}>
          {copy.chapters.gift.hint}
        </p>
        <p className="mt-1 text-sm font-medium italic" style={{ color: foregroundColor }}>
          {hint} 💕
        </p>
      </motion.div>

      {/* PIN digit length indicator badge */}
      <div
        className="mb-3 inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold"
        style={{
          borderColor: `${primaryColor}35`,
          background: `${primaryColor}12`,
          color: primaryColor,
        }}
      >
        <span>🔑 {interpolate(copy.chapters.gift.pinDigitsBadge, { count: pinLen })}</span>
        <span className="opacity-70 tabular-nums">
          ({input.length}/{pinLen})
        </span>
      </div>

      {/* PIN display */}
      <div
        className="mb-6 flex flex-wrap justify-center gap-2 sm:gap-3"
        role="group"
        aria-label={copy.chapters.gift.pinDisplayAria}
      >
        {Array.from({ length: pinLen }, (_, i) => i).map((i) => (
          <motion.div
            key={i}
            className={`flex items-center justify-center rounded-xl font-bold ${slotSizeClass}`}
            style={{
              background: input[i]
                ? `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)`
                : `${foregroundColor}08`,
              border: `2px solid ${input[i] ? primaryColor : `${foregroundColor}18`}`,
              color: input[i] ? "white" : `${foregroundColor}35`,
              boxShadow: input[i] ? `0 4px 12px ${primaryColor}30` : "none",
            }}
            animate={
              error && !prefersReducedMotion
                ? { borderColor: "#ef4444", scale: [1, 1.05, 1] }
                : success && !prefersReducedMotion
                  ? { borderColor: "#10b981", scale: [1, 1.1, 1] }
                  : {}
            }
            transition={{ duration: 0.3 }}
            aria-label={interpolate(
              input[i] ? copy.chapters.gift.digitFilledAria : copy.chapters.gift.digitEmptyAria,
              { n: i + 1 },
            )}
          >
            {input[i] ? "●" : "·"}
          </motion.div>
        ))}
      </div>

      {/* Numeric keypad */}
      <div className="grid grid-cols-3 gap-2.5" role="group" aria-label={copy.chapters.gift.keypadAria}>
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
          <motion.button
            key={digit}
            onClick={() => handleDigit(digit)}
            disabled={success || submitting}
            className="h-14 w-16 rounded-xl text-lg font-semibold transition-colors"
            style={{
              background: `${foregroundColor}06`,
              color: foregroundColor,
              border: `1px solid ${foregroundColor}10`,
            }}
            whileHover={prefersReducedMotion ? {} : { scale: 1.05, background: `${primaryColor}15` }}
            whileTap={prefersReducedMotion ? {} : { scale: 0.92 }}
            aria-label={interpolate(copy.chapters.gift.digitAria, { n: digit })}
          >
            {digit}
          </motion.button>
        ))}
        <div className="h-14 w-16" />
        <motion.button
          onClick={() => handleDigit("0")}
          disabled={success || submitting}
          className="h-14 w-16 rounded-xl text-lg font-semibold transition-colors"
          style={{
            background: `${foregroundColor}06`,
            color: foregroundColor,
            border: `1px solid ${foregroundColor}10`,
          }}
          whileHover={prefersReducedMotion ? {} : { scale: 1.05, background: `${primaryColor}15` }}
          whileTap={prefersReducedMotion ? {} : { scale: 0.92 }}
          aria-label={interpolate(copy.chapters.gift.digitAria, { n: "0" })}
        >
          0
        </motion.button>
        <motion.button
          onClick={handleBackspace}
          disabled={success || submitting}
          className="h-14 w-16 rounded-xl text-lg font-semibold transition-colors"
          style={{
            background: `${foregroundColor}06`,
            color: foregroundColor,
            border: `1px solid ${foregroundColor}10`,
          }}
          whileHover={prefersReducedMotion ? {} : { scale: 1.05, background: `${foregroundColor}12` }}
          whileTap={prefersReducedMotion ? {} : { scale: 0.92 }}
          aria-label={copy.chapters.gift.backspaceAria}
        >
          ←
        </motion.button>
      </div>

      {/* Error message */}
      <AnimatePresence>
        {error && (
          <motion.p
            className="mt-4 text-xs font-medium"
            style={{ color: "#ef4444" }}
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role="alert"
          >
            {copy.chapters.gift.wrongPin}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Success overlay — 3s dramatic reveal */}
      <AnimatePresence>
        {success && (
          <PinSuccessOverlay
            pin={pin}
            recipientName={recipientName ?? ""}
            recipientNickname={recipientNickname ?? recipientName ?? ""}
            primaryColor={primaryColor}
            foregroundColor={foregroundColor}
            prefersReducedMotion={!!prefersReducedMotion}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// ─── PIN Success Overlay (3s dramatic reveal) ──────────

const PinSuccessOverlay = ({
  pin,
  recipientName,
  recipientNickname = recipientName,
  primaryColor,
  foregroundColor,
  prefersReducedMotion,
}: {
  pin: string;
  recipientName: string;
  recipientNickname?: string;
  primaryColor: string;
  foregroundColor: string;
  prefersReducedMotion: boolean;
}) => {
  // Confetti burst behind overlay
  const burst = useMemo(
    () =>
      Array.from({ length: prefersReducedMotion ? 16 : 50 }).map((_, i, arr) => ({
        id: i,
        angle: (i / arr.length) * 360 + (i % 7) * 3,
        distance: 80 + (i % 6) * 35,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        size: 3 + (i % 4) * 2,
        delay: 0.3 + i * 0.02,
        duration: 1.8 + (i % 3) * 0.4,
      })),
    [prefersReducedMotion],
  );

  // Sparkle rain — white cores with pink glow, app theme
  const sparkleRain = useMemo(
    () =>
      Array.from({ length: prefersReducedMotion ? 6 : 18 }).map((_, i) => ({
        id: i,
        x: 5 + ((i * 11) % 90),
        delay: i * 0.12,
        duration: 2 + (i % 3) * 0.5,
        size: 2 + (i % 3) * 1.5,
      })),
    [prefersReducedMotion],
  );

  // Ambient floating hearts — romantic drift, none under reduced motion
  const hearts = useMemo(
    () =>
      prefersReducedMotion
        ? []
        : Array.from({ length: 7 }).map((_, i) => ({
            id: i,
            x: 10 + ((i * 13) % 80),
            size: 10 + (i % 3) * 4,
            opacity: 0.12 + (i % 3) * 0.07,
            delay: i * 0.9,
            duration: 8 + (i % 3) * 2,
          })),
    [prefersReducedMotion],
  );

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      role="status"
      aria-live="polite"
      aria-label={copy.chapters.gift.pinCorrectAria}
    >
      {/* Backdrop */}
      <motion.div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at center, ${primaryColor}30 0%, rgba(0,0,0,0.75) 100%)`,
          backdropFilter: "blur(8px)",
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      />

      {/* Radial light rays */}
      {!prefersReducedMotion && (
        <motion.div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{
            width: "150vmax",
            height: "150vmax",
            background: `conic-gradient(from 0deg, transparent 0deg, ${primaryColor}15 10deg, transparent 20deg, ${primaryColor}10 30deg, transparent 40deg, ${primaryColor}18 50deg, transparent 60deg, ${primaryColor}12 70deg, transparent 80deg, ${primaryColor}15 90deg, transparent 100deg, ${primaryColor}10 110deg, transparent 120deg, ${primaryColor}14 130deg, transparent 140deg, ${primaryColor}12 150deg, transparent 160deg, ${primaryColor}16 170deg, transparent 180deg, ${primaryColor}10 190deg, transparent 200deg, ${primaryColor}14 210deg, transparent 220deg, ${primaryColor}12 230deg, transparent 240deg, ${primaryColor}16 250deg, transparent 260deg, ${primaryColor}10 270deg, transparent 280deg, ${primaryColor}14 290deg, transparent 300deg, ${primaryColor}12 310deg, transparent 320deg, ${primaryColor}15 330deg, transparent 340deg, ${primaryColor}10 350deg, transparent 360deg)`,
            opacity: 0.6,
          }}
          initial={{ rotate: 0, scale: 0.3, opacity: 0 }}
          animate={{ rotate: 360, scale: 1, opacity: 0.6 }}
          transition={{
            rotate: { duration: 20, repeat: Infinity, ease: "linear" },
            scale: { duration: 1.2, delay: 0.2 },
            opacity: { duration: 1 },
          }}
        />
      )}

      {/* Confetti burst */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {burst.map((p) => (
          <motion.div
            key={p.id}
            className="absolute left-1/2 top-1/2"
            style={{
              width: p.size,
              height: p.size * 1.8,
              backgroundColor: p.color,
              borderRadius: "2px",
            }}
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0 }}
            animate={{
              x: Math.cos((p.angle * Math.PI) / 180) * p.distance,
              y: Math.sin((p.angle * Math.PI) / 180) * p.distance,
              opacity: [0, 1, 1, 0],
              rotate: 360 + CONFETTI_SPINS[p.id % CONFETTI_SPINS.length] * 720,
              scale: [0, 1.2, 1, 0.8],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              ease: [0.25, 0.46, 0.45, 0.94],
            }}
          />
        ))}
      </div>

      {/* Sparkle rain — white cores, pink glow */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {sparkleRain.map((s) => (
          <motion.div
            key={s.id}
            className="absolute rounded-full"
            style={{
              left: `${s.x}%`,
              top: "-5%",
              width: s.size,
              height: s.size,
              background: `radial-gradient(circle, #FFFFFF 0%, ${primaryColor} 100%)`,
              boxShadow: `0 0 6px #FFFFFF, 0 0 12px ${primaryColor}`,
            }}
            initial={{ y: 0, opacity: 0 }}
            animate={{ y: "100vh", opacity: [0, 1, 1, 0] }}
            transition={{
              duration: s.duration,
              delay: s.delay,
              ease: "linear",
            }}
          />
        ))}
      </div>

      {/* Ambient floating hearts */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {hearts.map((h) => (
          <motion.div
            key={h.id}
            className="absolute bottom-0"
            style={{ left: `${h.x}%` }}
            initial={{ y: "5vh", opacity: 0, rotate: -8 }}
            animate={{
              y: "-105vh",
              opacity: [0, h.opacity, h.opacity, 0],
              rotate: [-8, 8, -8],
            }}
            transition={{
              duration: h.duration,
              delay: h.delay,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            <Heart
              className="text-white"
              size={h.size}
              fill={primaryColor}
              style={{ filter: `drop-shadow(0 0 6px ${primaryColor}80)` }}
            />
          </motion.div>
        ))}
      </div>

      {/* Center content — glass card */}
      <motion.div
        className="relative z-10 flex w-full max-w-md flex-col items-center rounded-[32px] border px-8 py-10 sm:px-12"
        style={{
          borderColor: `${primaryColor}40`,
          background:
            "linear-gradient(160deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.05) 45%, " +
            `${primaryColor}14 100%)`,
          backdropFilter: "blur(16px)",
          boxShadow: `0 25px 50px -12px rgba(0,0,0,0.5), 0 0 60px ${primaryColor}25, inset 0 1px 0 rgba(255,255,255,0.25)`,
        }}
        initial={{ scale: prefersReducedMotion ? 1 : 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.3, type: "spring", stiffness: 150, damping: 15 }}
      >
        {/* Corner ticks — manuscript-style, pink ink */}
        {[
          { top: 14, left: 14, rotate: 0 },
          { top: 14, right: 14, rotate: 90 },
          { bottom: 14, right: 14, rotate: 180 },
          { bottom: 14, left: 14, rotate: 270 },
        ].map((pos, i) => (
          <svg
            key={i}
            aria-hidden
            width="18"
            height="18"
            viewBox="0 0 18 18"
            className="pointer-events-none absolute"
            style={{
              top: pos.top,
              left: pos.left,
              right: pos.right,
              bottom: pos.bottom,
              transform: `rotate(${pos.rotate}deg)`,
              opacity: 0.55,
            }}
          >
            <path
              d="M2 2 L2 8 M2 2 L8 2"
              stroke={primaryColor}
              strokeWidth="1.5"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        ))}

        {/* "The answer is" — flanked by accent rules */}
        <motion.div
          className="mb-6 flex items-center gap-3"
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <span
            className="h-px w-8 sm:w-12"
            style={{
              background: `linear-gradient(90deg, transparent, ${primaryColor})`,
            }}
          />
          <p
            className="text-[0.7rem] font-medium uppercase tracking-[0.3em]"
            style={{ color: "rgba(255,255,255,0.75)" }}
          >
            {copy.chapters.gift.answerIs}
          </p>
          <span
            className="h-px w-8 sm:w-12"
            style={{
              background: `linear-gradient(90deg, ${primaryColor}, transparent)`,
            }}
          />
        </motion.div>

        {/* PIN digits — dramatic one-by-one reveal, glass tiles */}
        <div className="mb-6 flex gap-2.5 sm:gap-3" role="presentation">
          {pin.split("").map((digit, i) => (
            <motion.div
              key={i}
              className="flex h-14 w-12 items-center justify-center rounded-2xl text-2xl font-black sm:h-16 sm:w-14 sm:text-3xl"
              style={{
                background: `linear-gradient(145deg, rgba(255,255,255,0.20), ${primaryColor}40)`,
                color: "white",
                textShadow: `0 1px 2px ${primaryColor}60`,
                boxShadow: `0 0 20px ${primaryColor}50, inset 0 1px 0 rgba(255,255,255,0.35), 0 4px 12px rgba(0,0,0,0.3)`,
                border: "1px solid rgba(255,255,255,0.25)",
                backdropFilter: "blur(6px)",
              }}
              initial={{
                opacity: 0,
                scale: prefersReducedMotion ? 1 : 0,
                rotateY: prefersReducedMotion ? 0 : 90,
              }}
              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
              transition={{
                delay: 0.7 + i * 0.25,
                type: "spring",
                stiffness: 200,
                damping: 12,
              }}
            >
              {digit}
            </motion.div>
          ))}
        </div>

        {/* Seal medallion — check core, pulse rings, rotating dashed ring */}
        <motion.div
          className="relative mb-5 flex h-16 w-16 items-center justify-center"
          initial={{
            opacity: 0,
            scale: prefersReducedMotion ? 1 : 0,
          }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            delay: 1.65,
            type: "spring",
            stiffness: 220,
            damping: 14,
          }}
        >
          {/* Pulse rings */}
          {!prefersReducedMotion &&
            [0, 1].map((i) => (
              <motion.span
                key={i}
                aria-hidden
                className="absolute inset-0 rounded-full border-2"
                style={{ borderColor: `${primaryColor}80` }}
                animate={{ scale: [1, 1.9], opacity: [0.7, 0] }}
                transition={{
                  duration: 2.2,
                  repeat: Infinity,
                  delay: 1.8 + i * 1.1,
                  ease: "easeOut",
                }}
              />
            ))}

          {/* Rotating dashed ring */}
          {!prefersReducedMotion && (
            <motion.svg
              aria-hidden
              className="absolute -inset-1.5"
              viewBox="0 0 100 100"
              animate={{ rotate: 360 }}
              transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
            >
              <circle
                cx="50"
                cy="50"
                r="46"
                fill="none"
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="2"
                strokeDasharray="4 9"
                strokeLinecap="round"
              />
            </motion.svg>
          )}

          {/* Core */}
          <div
            className="relative flex h-16 w-16 items-center justify-center rounded-full"
            style={{
              background: `linear-gradient(145deg, ${primaryColor}, color-mix(in srgb, ${primaryColor} 60%, black))`,
              boxShadow: `0 0 30px ${primaryColor}90, inset 0 2px 4px rgba(255,255,255,0.35), 0 6px 16px rgba(0,0,0,0.35)`,
            }}
          >
            <Check className="h-8 w-8 text-white" strokeWidth={3} aria-hidden />
          </div>
        </motion.div>

        {/* "correct!" */}
        <motion.p
          className="font-black"
          style={{
            fontFamily: "var(--wish-font-heading), Playfair Display, serif",
            fontSize: "clamp(2.25rem, 6vw, 3rem)",
            background: `linear-gradient(135deg, color-mix(in srgb, ${primaryColor} 60%, white) 0%, ${primaryColor} 45%, color-mix(in srgb, ${primaryColor} 70%, black) 100%)`,
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter: `drop-shadow(0 2px 10px ${primaryColor}80)`,
          }}
          initial={{
            opacity: 0,
            scale: prefersReducedMotion ? 1 : 0.3,
          }}
          animate={{ opacity: 1, scale: [0.3, 1.3, 1] }}
          transition={{
            delay: 1.8,
            duration: 0.6,
            times: [0, 0.6, 1],
          }}
        >
          {copy.chapters.gift.correct}
        </motion.p>

        {/* Hand-drawn flourish underline */}
        <motion.svg
          width="150"
          height="16"
          viewBox="0 0 150 16"
          className="mt-1"
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.05 }}
        >
          <motion.path
            d="M5 11 C 40 3, 110 3, 145 11"
            fill="none"
            stroke={primaryColor}
            strokeWidth="2.5"
            strokeLinecap="round"
            initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 2.05, duration: 0.8, ease: "easeInOut" }}
          />
        </motion.svg>

        {/* Sparkle accents around correct */}
        {!prefersReducedMotion && (
          <>
            {[...Array(8)].map((_, i) => {
              const angle = (i / 8) * 360;
              return (
                <motion.div
                  key={i}
                  className="absolute"
                  style={{
                    left: "50%",
                    top: "62%",
                    width: 4,
                    height: 4,
                    borderRadius: "50%",
                    background: "#FFFFFF",
                    boxShadow: `0 0 8px #FFFFFF, 0 0 16px ${primaryColor}`,
                  }}
                  initial={{ x: 0, y: 0, opacity: 0 }}
                  animate={{
                    x: Math.cos((angle * Math.PI) / 180) * 70,
                    y: Math.sin((angle * Math.PI) / 180) * 70,
                    opacity: [0, 1, 0],
                  }}
                  transition={{
                    delay: 2.1 + i * 0.05,
                    duration: 0.8,
                  }}
                />
              );
            })}
          </>
        )}

        {/* "Unlocked" badge — app-theme glass pill */}
        <motion.div
          className="mt-6 flex items-center gap-2 rounded-full border px-5 py-2"
          style={{
            borderColor: `${primaryColor}60`,
            background: `linear-gradient(135deg, ${primaryColor}26, ${primaryColor}12)`,
            backdropFilter: "blur(8px)",
            boxShadow: `0 0 24px ${primaryColor}40, inset 0 1px 0 rgba(255,255,255,0.25)`,
          }}
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.4, type: "spring", stiffness: 180, damping: 16 }}
        >
          <LockOpen className="h-4 w-4 text-white" aria-hidden />
          <p className="text-sm font-semibold tracking-wide text-white">{copy.chapters.gift.unlocked}</p>
        </motion.div>

        {/* Gift teaser — anticipation for next screen */}
        <motion.p
          className="mt-3 flex items-center gap-1.5 text-xs text-white/65 sm:text-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.7, duration: 0.8 }}
        >
          <Gift className="h-3.5 w-3.5" style={{ color: primaryColor }} aria-hidden />
          {interpolate(copy.chapters.gift.giftWaiting, { recipientNickname })}
        </motion.p>
      </motion.div>
    </motion.div>
  );
};

const PasswordGate = ({
  answer,
  onComplete,
  primaryColor,
  foregroundColor,
}: {
  answer: string;
  onComplete: () => void;
  primaryColor: string;
  foregroundColor: string;
}) => {
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);

  const submit = () => {
    if (input.toLowerCase().trim() === answer.toLowerCase().trim()) {
      onComplete();
    } else {
      setError(true);
      setTimeout(() => setError(false), 500);
    }
  };

  return (
    <motion.div
      className="mt-4 flex flex-col items-center"
      animate={error ? { x: [-6, 6, -4, 4, 0] } : {}}
    >
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && submit()}
        placeholder={copy.common.enterCode}
        className="mb-3 w-48 rounded-full border px-4 py-2.5 text-center text-sm outline-none"
        style={{
          borderColor: error ? "#ef4444" : `${primaryColor}30`,
          background: "rgba(255,255,255,0.6)",
          color: foregroundColor,
        }}
      />
      <button
        onClick={submit}
        className="rounded-full px-6 py-2 text-xs font-semibold text-white"
        style={{ background: primaryColor }}
      >
        {copy.common.unlock}
      </button>
      {error && (
        <p className="mt-2 text-xs" style={{ color: "#ef4444" }}>
          {copy.chapters.gift.wrongCode}
        </p>
      )}
    </motion.div>
  );
};

const YesNoGate = ({
  prompt,
  onComplete,
  primaryColor,
  foregroundColor,
}: {
  prompt: string;
  onComplete: () => void;
  primaryColor: string;
  foregroundColor: string;
}) => {
  const [wrong, setWrong] = useState(false);

  return (
    <div className="mt-4 flex flex-col items-center">
      <p className="mb-4 text-sm" style={{ color: foregroundColor, opacity: 0.6 }}>
        {prompt}
      </p>
      <div className="flex gap-3">
        <button
          onClick={onComplete}
          className="rounded-full px-6 py-2.5 text-sm font-semibold text-white"
          style={{ background: primaryColor }}
        >
          {copy.chapters.gift.yes}
        </button>
        <button
          onClick={() => setWrong(true)}
          className="rounded-full px-5 py-2.5 text-sm"
          style={{
            background: `${foregroundColor}08`,
            color: foregroundColor,
            opacity: 0.5,
          }}
        >
          {copy.chapters.gift.no}
        </button>
      </div>
      {wrong && (
        <motion.p
          className="mt-3 text-xs"
          style={{ color: primaryColor }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
        >
          {copy.common.wrongAnswer}
        </motion.p>
      )}
    </div>
  );
};

// ─── Main Gift Reveal ───────────────────────────────────

const CONFETTI_COLORS = ["#E91E63", "#F48FB1", "#FF80AB", "#FFD54F", "#69F0AE", "#40C4FF", "#B388FF"];

// Random particle spins sampled once at module load so render stays pure
// (react-hooks/purity) while each confetti piece still tumbles differently.
const CONFETTI_SPINS = Array.from({ length: 64 }, () => Math.random());

const MainGiftReveal = ({
  config,
  customLikeQuestion,
  recipientName,
  senderName,
  recipientNickname = recipientName,
  senderNickname = senderName,
  onComplete,
  primaryColor,
  foregroundColor,
}: {
  config?: GiftChapterConfig;
  customLikeQuestion?: string;
  recipientName: string;
  senderName: string;
  recipientNickname?: string;
  senderNickname?: string;
  onComplete: () => void;
  primaryColor: string;
  foregroundColor: string;
}) => {
  const rn = recipientNickname?.trim() || recipientName?.trim() || "ချစ်ရသူ";
  const sn = senderNickname?.trim() || senderName?.trim() || "ကိုကို";

  const giftPhotos = (config?.mainGiftPhotoIds ?? []).filter(Boolean);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const safePhotoIndex = activePhotoIndex < giftPhotos.length ? activePhotoIndex : 0;
  const activeGiftPhoto = giftPhotos[safePhotoIndex];
  const hasMultipleGiftPhotos = giftPhotos.length > 1;
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const goPrevGiftPhoto = () => {
    if (!hasMultipleGiftPhotos) return;
    setActivePhotoIndex((prev) => (prev - 1 + giftPhotos.length) % giftPhotos.length);
  };

  const goNextGiftPhoto = () => {
    if (!hasMultipleGiftPhotos) return;
    setActivePhotoIndex((prev) => (prev + 1) % giftPhotos.length);
  };

  const handlePhotoTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartX.current = t.clientX;
    touchStartY.current = t.clientY;
  };

  const handlePhotoTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const t = e.changedTouches[0];
    if (!t || touchStartX.current === null || touchStartY.current === null) return;
    const dx = t.clientX - touchStartX.current;
    const dy = t.clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    if (Math.abs(dx) < 35 || Math.abs(dx) <= Math.abs(dy)) return;
    if (dx < 0) goNextGiftPhoto();
    else goPrevGiftPhoto();
  };

  const defaultGiftMessage = `${rn} သဘောကျမယ်လိုမျှော်လင့်ပါတယ်။`;
  const message =
    config?.mainGiftMessage !== undefined
      ? injectNicknamesIntoText(config.mainGiftMessage, rn, sn)
      : defaultGiftMessage;
  const [continuing, setContinuing] = useState(false);

  const bonusTeaserRaw =
    config?.doYouLikeItQuestion?.trim() ||
    customLikeQuestion?.trim() ||
    copy.chapters.gift.bonusTeaser;
  const bonusTeaser = injectNicknamesIntoText(bonusTeaserRaw, rn, sn);
  const prefersReducedMotion = useReducedMotion();

  // Pre-compute celebration particles (stable across renders)
  const confettiWave1 = useMemo(
    () =>
      Array.from({ length: prefersReducedMotion ? 10 : 30 }).map((_, i, arr) => ({
        id: i,
        angle: (i / arr.length) * 360,
        distance: 80 + (i % 5) * 25,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        size: 3 + (i % 4) * 2,
        delay: 0.2 + i * 0.02,
        duration: 1.8 + (i % 3) * 0.4,
      })),
    [prefersReducedMotion],
  );

  const confettiWave2 = useMemo(
    () =>
      Array.from({ length: prefersReducedMotion ? 8 : 25 }).map((_, i, arr) => ({
        id: i,
        angle: (i / arr.length) * 360 + 15,
        distance: 120 + (i % 6) * 30,
        color: CONFETTI_COLORS[(i + 3) % CONFETTI_COLORS.length],
        size: 4 + (i % 3) * 2,
        delay: 0.8 + i * 0.025,
        duration: 2 + (i % 4) * 0.3,
      })),
    [prefersReducedMotion],
  );

  const goldSparkles = useMemo(
    () =>
      Array.from({ length: prefersReducedMotion ? 5 : 14 }).map((_, i) => ({
        id: i,
        x: 8 + ((i * 13) % 85),
        delay: 0.5 + i * 0.15,
        duration: 2.5 + (i % 3) * 0.5,
        size: 2 + (i % 3) * 1.5,
      })),
    [prefersReducedMotion],
  );

  const floatingHearts = useMemo(
    () =>
      // Reduced motion: fewer hearts, no infinite loop
      Array.from({ length: prefersReducedMotion ? 3 : 6 }).map((_, i) => ({
        id: i,
        x: 10 + (i * 14) % 80,
        delay: i * 0.8,
        duration: 4 + (i % 3),
        size: 14 + (i % 3) * 4,
      })),
    [prefersReducedMotion],
  );

  const handleContinue = () => {
    setContinuing(true);
    onComplete();
  };

  return (
    <motion.div
      className="flex flex-col items-center py-6"
      initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, y: -15 }}
    >
      {/* Radial light rays behind gift */}
      {!prefersReducedMotion && (
        <motion.div
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{
            width: "120vmax",
            height: "120vmax",
            background: `conic-gradient(from 0deg, transparent 0deg, ${primaryColor}12 15deg, transparent 30deg, ${primaryColor}10 45deg, transparent 60deg, ${primaryColor}14 75deg, transparent 90deg, ${primaryColor}10 105deg, transparent 120deg, ${primaryColor}12 135deg, transparent 150deg, ${primaryColor}10 165deg, transparent 180deg, ${primaryColor}14 195deg, transparent 210deg, ${primaryColor}10 225deg, transparent 240deg, ${primaryColor}12 255deg, transparent 270deg, ${primaryColor}10 285deg, transparent 300deg, ${primaryColor}14 315deg, transparent 330deg, ${primaryColor}12 345deg, transparent 360deg)`,
            opacity: 0.4,
          }}
          initial={{ rotate: 0, scale: 0.3, opacity: 0 }}
          animate={{ rotate: 360, scale: 1, opacity: 0.4 }}
          transition={{
            rotate: { duration: 25, repeat: Infinity, ease: "linear" },
            scale: { duration: 1.5, delay: 0.3 },
            opacity: { duration: 1 },
          }}
        />
      )}

      {/* Celebration confetti — wave 1 */}
      {!prefersReducedMotion && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {confettiWave1.map((p) => (
            <motion.div
              key={p.id}
              className="absolute left-1/2 top-1/3"
              style={{
                width: p.size,
                height: p.size * 1.8,
                backgroundColor: p.color,
                borderRadius: "2px",
              }}
              initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
              animate={{
                x: Math.cos((p.angle * Math.PI) / 180) * p.distance,
                y: Math.sin((p.angle * Math.PI) / 180) * p.distance + 80,
                opacity: [1, 1, 0],
                rotate: CONFETTI_SPINS[p.id % CONFETTI_SPINS.length] * 720 - 360,
              }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                ease: [0.25, 0.46, 0.45, 0.94],
              }}
            />
          ))}
        </div>
      )}

      {/* Celebration confetti — wave 2 */}
      {!prefersReducedMotion && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {confettiWave2.map((p) => (
            <motion.div
              key={p.id}
              className="absolute left-1/2 top-1/4"
              style={{
                width: p.size,
                height: p.size * 1.6,
                backgroundColor: p.color,
                borderRadius: "50%",
              }}
              initial={{ x: 0, y: 0, opacity: 1, scale: 0 }}
              animate={{
                x: Math.cos((p.angle * Math.PI) / 180) * p.distance,
                y: Math.sin((p.angle * Math.PI) / 180) * p.distance + 120,
                opacity: [0, 1, 1, 0],
                scale: [0, 1.3, 1, 0.6],
                rotate: 360 + CONFETTI_SPINS[p.id % CONFETTI_SPINS.length] * 540,
              }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                ease: [0.25, 0.46, 0.45, 0.94],
              }}
            />
          ))}
        </div>
      )}

      {/* Golden sparkle rain */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {goldSparkles.map((s) => (
          <motion.div
            key={s.id}
            className="absolute rounded-full"
            style={{
              left: `${s.x}%`,
              top: "-5%",
              width: s.size,
              height: s.size,
              background: "radial-gradient(circle, #FFD700 0%, #FFA500 100%)",
              boxShadow: "0 0 6px #FFD700, 0 0 12px #FFA500",
            }}
            initial={{ y: 0, opacity: 0 }}
            animate={{ y: "100vh", opacity: [0, 1, 1, 0] }}
            transition={{
              duration: s.duration,
              delay: s.delay,
              repeat: prefersReducedMotion ? 0 : 2,
              ease: "linear",
            }}
          />
        ))}
      </div>

      {/* Floating hearts background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {floatingHearts.map((h) => (
          <motion.div
            key={h.id}
            className="absolute"
            style={{ left: `${h.x}%`, bottom: "-5%" }}
            initial={{ y: 0, opacity: 0 }}
            animate={{ y: -600, opacity: [0, 0.6, 0.6, 0] }}
            transition={{
              duration: h.duration,
              delay: h.delay,
              repeat: prefersReducedMotion ? 0 : Infinity,
              ease: "linear",
            }}
          >
            <span style={{ fontSize: h.size }}>💕</span>
          </motion.div>
        ))}
      </div>

      {/* Heading */}
      <motion.h3
        className="mb-3 max-w-md px-4 text-center text-xl font-bold sm:text-2xl"
        style={{
          fontFamily: "var(--wish-font-heading), Playfair Display, serif",
          background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}aa)`,
          backgroundClip: "text",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
        initial={{ opacity: 0, y: prefersReducedMotion ? 0 : -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        {interpolate(copy.chapters.gift.mainGiftHeading, { recipientNickname })}
      </motion.h3>

      {/* Gift photo showcase (1-3 photos) — only rendered when photos were added */}
      {activeGiftPhoto && (
        <motion.div
          className="relative mb-5 mt-6 flex flex-col items-center"
          initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.8, rotate: prefersReducedMotion ? 0 : -3 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ delay: 0.4, type: "spring", stiffness: 100, damping: 12 }}
        >
          <div
            className="relative"
            onTouchStart={handlePhotoTouchStart}
            onTouchEnd={handlePhotoTouchEnd}
          >
            {/* Pulsing outer glow */}
            <motion.div
              className="absolute -inset-6 rounded-3xl blur-2xl"
              style={{
                background: `linear-gradient(135deg, ${primaryColor}50, ${primaryColor}30, ${primaryColor}40)`,
              }}
              animate={
                prefersReducedMotion
                  ? { opacity: 0.5 }
                  : {
                      opacity: [0.4, 0.7, 0.4],
                      scale: [1, 1.08, 1],
                    }
              }
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />

            {/* Stacked card depth edges when 2-3 photos exist */}
            {hasMultipleGiftPhotos && (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rotate-[4deg] translate-x-2 translate-y-1 rounded-2xl border bg-white/70 shadow-md"
                  style={{ borderColor: `${primaryColor}35` }}
                />
                {giftPhotos.length >= 3 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -rotate-[3.5deg] -translate-x-2 translate-y-1 rounded-2xl border bg-white/55 shadow-sm"
                    style={{ borderColor: `${primaryColor}25` }}
                  />
                )}
              </>
            )}

            {/* Decorative corner accents */}
            <motion.div
              className="absolute -left-2 -top-2 z-10 h-8 w-8 rounded-tl-lg border-l-2 border-t-2"
              style={{ borderColor: primaryColor }}
              initial={{ opacity: 0, x: prefersReducedMotion ? 0 : -10, y: prefersReducedMotion ? 0 : -10 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ delay: 0.6 }}
            />
            <motion.div
              className="absolute -right-2 -top-2 z-10 h-8 w-8 rounded-tr-lg border-r-2 border-t-2"
              style={{ borderColor: primaryColor }}
              initial={{ opacity: 0, x: prefersReducedMotion ? 0 : 10, y: prefersReducedMotion ? 0 : -10 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ delay: 0.7 }}
            />
            <motion.div
              className="absolute -bottom-2 -left-2 z-10 h-8 w-8 rounded-bl-lg border-b-2 border-l-2"
              style={{ borderColor: primaryColor }}
              initial={{ opacity: 0, x: prefersReducedMotion ? 0 : -10, y: prefersReducedMotion ? 0 : 10 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ delay: 0.8 }}
            />
            <motion.div
              className="absolute -bottom-2 -right-2 z-10 h-8 w-8 rounded-br-lg border-b-2 border-r-2"
              style={{ borderColor: primaryColor }}
              initial={{ opacity: 0, x: prefersReducedMotion ? 0 : 10, y: prefersReducedMotion ? 0 : 10 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ delay: 0.9 }}
            />

            {/* Photo container - responsive */}
            <div
              className="relative overflow-hidden rounded-2xl bg-black/5"
              style={{
                width: "min(272px, 74vw)",
                height: "min(272px, 74vw)",
                border: `3px solid ${primaryColor}50`,
                boxShadow: `0 12px 40px ${primaryColor}30, 0 4px 12px ${primaryColor}20, inset 0 0 20px ${primaryColor}10`,
              }}
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeGiftPhoto}
                  src={activeGiftPhoto}
                  alt={
                    hasMultipleGiftPhotos
                      ? `${copy.chapters.gift.giftPhotoAlt} (${safePhotoIndex + 1}/${giftPhotos.length})`
                      : copy.chapters.gift.giftPhotoAlt
                  }
                  className="h-full w-full object-cover"
                  style={{
                    filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.15))",
                  }}
                  initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.22 }}
                  loading="eager"
                  width={272}
                  height={272}
                />
              </AnimatePresence>

              {/* Shine sweep animation */}
              {!prefersReducedMotion && (
                <motion.div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.4) 50%, transparent 60%)",
                  }}
                  initial={{ x: "-100%" }}
                  animate={{ x: "200%" }}
                  transition={{
                    duration: 1.2,
                    delay: 0.8,
                    repeat: Infinity,
                    repeatDelay: 3,
                    ease: "easeInOut",
                  }}
                />
              )}

              {/* Enhanced sparkle overlay */}
              {!prefersReducedMotion && (
                <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                  {[...Array(10)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute rounded-full"
                      style={{
                        left: `${15 + ((i * 10) % 70)}%`,
                        top: `${15 + ((i * 13) % 70)}%`,
                        width: i % 3 === 0 ? 3 : 2,
                        height: i % 3 === 0 ? 3 : 2,
                        background: i % 4 === 0 ? "#FFD700" : "#FFFFFF",
                        boxShadow: i % 4 === 0 ? "0 0 4px #FFD700" : "0 0 4px #FFFFFF",
                      }}
                      animate={{
                        opacity: [0, 1, 0],
                        scale: [0.5, 1.4, 0.5],
                      }}
                      transition={{
                        duration: 1.2 + (i % 3) * 0.3,
                        delay: i * 0.2,
                        repeat: Infinity,
                        repeatDelay: 0.5,
                      }}
                    />
                  ))}
                </div>
              )}

              {/* Photo index counter pill when multiple gift photos exist */}
              {hasMultipleGiftPhotos && (
                <span
                  className="pointer-events-none absolute bottom-2.5 right-2.5 z-10 rounded-full bg-black/60 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-white backdrop-blur-xs"
                >
                  {safePhotoIndex + 1} / {giftPhotos.length}
                </span>
              )}
            </div>

            {/* Carousel navigation arrows when 2-3 photos exist */}
            {hasMultipleGiftPhotos && (
              <>
                <button
                  type="button"
                  onClick={goPrevGiftPhoto}
                  aria-label="Previous gift photo"
                  className="absolute -left-3.5 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border bg-white/95 text-slate-800 shadow-md transition-transform hover:scale-110 active:scale-95"
                  style={{ borderColor: `${primaryColor}40` }}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goNextGiftPhoto}
                  aria-label="Next gift photo"
                  className="absolute -right-3.5 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border bg-white/95 text-slate-800 shadow-md transition-transform hover:scale-110 active:scale-95"
                  style={{ borderColor: `${primaryColor}40` }}
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </>
            )}

            {/* Ribbon on frame — pulsing */}
            <motion.div
              className="absolute -top-3 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-1 text-xs font-bold text-white"
              style={{
                background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)`,
                boxShadow: `0 4px 12px ${primaryColor}40`,
              }}
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : -10, scale: prefersReducedMotion ? 1 : 0.8 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                boxShadow: prefersReducedMotion
                  ? `0 4px 12px ${primaryColor}40`
                  : [
                      `0 4px 12px ${primaryColor}40`,
                      `0 6px 20px ${primaryColor}70`,
                      `0 4px 12px ${primaryColor}40`,
                    ],
              }}
              transition={{
                delay: 1,
                boxShadow: { duration: 2, repeat: Infinity, ease: "easeInOut" },
              }}
            >
              {interpolate(copy.chapters.gift.justForYou, { recipientNickname })}
            </motion.div>
          </div>

          {/* Interactive thumbnail strip for 2-3 photos */}
          {hasMultipleGiftPhotos && (
            <div
              className="mt-4 flex items-center justify-center gap-2.5"
              role="tablist"
              aria-label="Gift photos"
            >
              {giftPhotos.map((url, idx) => {
                const isSelected = idx === safePhotoIndex;
                return (
                  <button
                    key={`${url}-${idx}`}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={`View gift photo ${idx + 1}`}
                    onClick={() => setActivePhotoIndex(idx)}
                    className={`relative h-14 w-14 cursor-pointer overflow-hidden rounded-xl border-2 transition-all ${
                      isSelected
                        ? "scale-105 shadow-md"
                        : "opacity-65 hover:opacity-100"
                    }`}
                    style={{
                      borderColor: isSelected ? primaryColor : `${primaryColor}30`,
                      boxShadow: isSelected ? `0 0 0 2px ${primaryColor}35` : undefined,
                    }}
                  >
                    <img
                      src={url}
                      alt={`Gift photo thumbnail ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </motion.div>
      )}

      {/* Message */}
      {message && (
        <motion.p
          className="mb-4 max-w-xs px-4 text-center text-sm italic leading-relaxed"
          style={{ color: foregroundColor, opacity: 0.75 }}
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 10 }}
          animate={{ opacity: 0.75, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          &ldquo;{message}&rdquo;
        </motion.p>
      )}

      {/* Bonus games invitation message */}
      {bonusTeaser && (
        <motion.p
          className="mt-2 mb-3 max-w-xs px-4 text-center text-sm font-medium leading-relaxed"
          style={{ color: foregroundColor }}
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
          animate={{ opacity: 0.9, y: 0 }}
          transition={{ delay: 0.65, duration: prefersReducedMotion ? 0 : 0.35 }}
        >
          {bonusTeaser}
        </motion.p>
      )}

      {/* Continue CTA */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        <motion.button
          onClick={handleContinue}
          disabled={continuing}
          className="rounded-full px-8 py-3 text-sm font-semibold text-white shadow-lg disabled:opacity-70"
          style={{
            background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)`,
            boxShadow: `0 6px 20px ${primaryColor}40`,
          }}
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.4 }}
          whileHover={!prefersReducedMotion && !continuing ? { scale: 1.05, boxShadow: `0 8px 28px ${primaryColor}50` } : {}}
          whileTap={!prefersReducedMotion && !continuing ? { scale: 0.95 } : {}}
        >
          {continuing ? copy.chapters.gift.opening : copy.chapters.gift.continue}
        </motion.button>
      </div>
    </motion.div>
  );
};

// ─── Bonus Intro ────────────────────────────────────────

const BonusIntro = ({
  config,
  recipientName,
  recipientNickname = recipientName,
  onComplete,
  spinAttemptsLeft,
  giftBoxAttemptsLeft,
  primaryColor,
  foregroundColor,
}: {
  config?: GiftChapterConfig;
  recipientName?: string;
  recipientNickname?: string;
  onComplete: () => void;
  /** Server-restored attempts left — keeps this screen honest vs both mini-games. */
  spinAttemptsLeft?: number | null;
  giftBoxAttemptsLeft?: number | null;
  primaryColor: string;
  foregroundColor: string;
}) => {
  const prefersReducedMotion = useReducedMotion();
  const hasGiftBox = Boolean(
    config?.giftBoxPicking && config.giftBoxPicking.boxes.length > 0,
  );
  const hasSpinWheel = Boolean(config?.miniGame) || !hasGiftBox;
  const spinCount = hasSpinWheel
    ? (typeof spinAttemptsLeft === "number"
        ? spinAttemptsLeft
        : (config?.miniGame?.attempts ?? 3))
    : 0;
  const boxCount = hasGiftBox
    ? (typeof giftBoxAttemptsLeft === "number"
        ? giftBoxAttemptsLeft
        : Math.min(config?.giftBoxPicking?.attempts ?? 0, config?.giftBoxPicking?.boxes.length ?? 0))
    : 0;
  const attempts = spinCount + boxCount;

  // Rising sparkle particles — celebratory teaser, none under reduced motion
  const sparkles = useMemo(
    () =>
      prefersReducedMotion
        ? []
        : Array.from({ length: 6 }).map((_, i) => ({
            id: i,
            x: 12 + ((i * 15) % 76),
            size: 8 + (i % 3) * 3,
            opacity: 0.15 + (i % 3) * 0.08,
            delay: i * 0.7,
            duration: 7 + (i % 3) * 2,
          })),
    [prefersReducedMotion],
  );

  return (
    <motion.div
      className="relative flex flex-col items-center py-8"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
    >
      {/* Ambient glow behind card */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
        style={{
          background: `radial-gradient(circle, ${primaryColor}12 0%, transparent 60%)`,
        }}
      />

      {/* Rising sparkles */}
      {sparkles.map((s) => (
        <motion.span
          key={s.id}
          aria-hidden
          className="pointer-events-none absolute bottom-0"
          style={{ left: `${s.x}%`, color: primaryColor }}
          initial={{ y: "5vh", opacity: 0 }}
          animate={{ y: "-90vh", opacity: [0, s.opacity, s.opacity, 0] }}
          transition={{
            duration: s.duration,
            delay: s.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <Sparkle size={s.size} fill="currentColor" />
        </motion.span>
      ))}

      {/* Glass card */}
      <motion.div
        className="relative flex w-full max-w-sm flex-col items-center rounded-[28px] border px-8 py-10 text-center backdrop-blur-md"
        style={{
          borderColor: `${primaryColor}30`,
          background: `linear-gradient(160deg, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0.35) 50%, ${primaryColor}12 100%)`,
          boxShadow: `0 20px 40px -12px ${primaryColor}25, inset 0 1px 0 rgba(255,255,255,0.4)`,
        }}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Corner ticks — chapter motif */}
        {[
          { top: 14, left: 14, rotate: 0 },
          { top: 14, right: 14, rotate: 90 },
          { bottom: 14, right: 14, rotate: 180 },
          { bottom: 14, left: 14, rotate: 270 },
        ].map((pos, i) => (
          <svg
            key={i}
            aria-hidden
            width="18"
            height="18"
            viewBox="0 0 18 18"
            className="pointer-events-none absolute"
            style={{
              top: pos.top,
              left: pos.left,
              right: pos.right,
              bottom: pos.bottom,
              transform: `rotate(${pos.rotate}deg)`,
              opacity: 0.5,
            }}
          >
            <path
              d="M2 2 L2 8 M2 2 L8 2"
              stroke={primaryColor}
              strokeWidth="1.5"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        ))}

        {/* Gamepad medallion — spring entrance + gentle float */}
        <motion.div
          className="relative mb-5 flex h-20 w-20 items-center justify-center rounded-full"
          style={{
            background: `linear-gradient(145deg, ${primaryColor}, color-mix(in srgb, ${primaryColor} 60%, black))`,
            boxShadow: `0 0 30px ${primaryColor}50, inset 0 2px 4px rgba(255,255,255,0.35), 0 6px 16px rgba(0,0,0,0.15)`,
          }}
          initial={prefersReducedMotion ? false : { scale: 0.5, opacity: 0 }}
          animate={
            prefersReducedMotion
              ? { scale: 1, opacity: 1 }
              : { scale: 1, opacity: 1, y: [0, -6, 0] }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0.4 }
              : {
                  scale: { delay: 0.15, type: "spring", stiffness: 200, damping: 13 },
                  opacity: { delay: 0.15, duration: 0.4 },
                  y: { duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.7 },
                }
          }
        >
          <Gamepad2 className="h-9 w-9 text-white" aria-hidden />
        </motion.div>

        {/* Eyebrow — flanked rules */}
        <motion.div
          className="mb-4 flex items-center gap-3"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
        >
          <span
            className="h-px w-6"
            style={{
              background: `linear-gradient(90deg, transparent, ${primaryColor}80)`,
            }}
          />
          <p
            className="text-[0.65rem] font-medium uppercase"
            style={{ color: primaryColor, letterSpacing: "0.3em" }}
          >
            {copy.chapters.gift.bonusRound}
          </p>
          <span
            className="h-px w-6"
            style={{
              background: `linear-gradient(90deg, ${primaryColor}80, transparent)`,
            }}
          />
        </motion.div>

        {/* Heading */}
        <motion.h3
          className="mb-2 text-xl font-bold sm:text-2xl"
          style={{
            fontFamily: "var(--wish-font-heading), Playfair Display, serif",
            color: foregroundColor,
          }}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          {interpolate(copy.chapters.gift.bonusHeading, {
            recipientNickname: recipientNickname ?? recipientName ?? "",
          })}
        </motion.h3>

        {/* Subtitle */}
        <motion.p
          className="mb-5 text-sm"
          style={{ color: foregroundColor, opacity: 0.6 }}
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45 }}
        >
          {copy.chapters.gift.bonusSubtitle}
        </motion.p>


        {/* Attempts chip — glass pill with clover */}
        <motion.div
          className="mb-7 inline-flex items-center gap-2 rounded-full border px-4 py-2"
          style={{
            borderColor: `${primaryColor}40`,
            background: `${primaryColor}15`,
          }}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
        >
          <Clover className="h-4 w-4" style={{ color: primaryColor }} aria-hidden />
          <p className="text-sm font-medium" style={{ color: primaryColor }}>
            {attempts > 0
              ? interpolate(
                  attempts === 1 ? copy.chapters.gift.chancesOne : copy.chapters.gift.chancesMany,
                  { count: attempts },
                )
              : copy.chapters.gift.allChancesUsed}
          </p>
        </motion.div>

        {/* CTA — Let's Play */}
        <motion.button
          onClick={onComplete}
          className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full px-10 py-3.5 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[color:var(--btn-ring)]"
          style={
            {
              background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)`,
              boxShadow: `0 4px 20px ${primaryColor}45, inset 0 1px 0 rgba(255,255,255,0.25)`,
              "--btn-ring": primaryColor,
            } as CSSProperties
          }
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65 }}
          whileHover={{ scale: 1.05, y: -1 }}
          whileTap={{ scale: 0.95 }}
        >
          <Play className="h-4 w-4 fill-current" aria-hidden />
          {copy.chapters.gift.letsPlay}
        </motion.button>
      </motion.div>
    </motion.div>
  );
};

// ─── Reward Result (Prize Ticket Wallet) ──────────────────
// Real-world reference: carnival redemption tickets + cinema
// admission stubs — cream paper, perforated stub, serial
// number, red "REDEEMED" rubber stamp.

const PAPER_COLORS = {
  paper: "#F5E6C8",
  paperDark: "#EBD9B5",
  sepia: "#D4A574",
  ink: "#5C4033",
};

const PrizeTicket = ({
  won,
  index,
  senderName,
  primaryColor,
}: {
  won: WonReward;
  index: number;
  senderName?: string;
  primaryColor: string;
}) => {
  const { item, proof } = won;
  // Alternate slight tilts so the stack feels hand-dealt
  const tilt = index % 2 === 0 ? -1.2 : 1.4;

  return (
    <motion.div
      className="relative w-full max-w-sm"
      style={{ transform: `rotate(${tilt}deg)` }}
      initial={{ opacity: 0, y: 24, rotate: tilt * 3 }}
      animate={{ opacity: 1, y: 0, rotate: tilt }}
      transition={{
        delay: 0.15 + index * 0.18,
        type: "spring",
        stiffness: 180,
        damping: 18,
      }}
    >
      <div
        className="relative overflow-hidden rounded-lg"
        style={{
          background: `linear-gradient(135deg, ${PAPER_COLORS.paper} 0%, ${PAPER_COLORS.paperDark} 100%)`,
          border: `2px solid ${PAPER_COLORS.sepia}`,
          boxShadow: "0 6px 20px rgba(92, 64, 51, 0.25)",
        }}
      >
        {/* Ticket body — left side */}
        <div className="flex">
          <div className="flex-1 p-4 pr-3">
            {/* Header bar */}
            <div
              className="-mx-4 -mt-4 mb-3 px-4 py-1.5"
              style={{ background: primaryColor }}
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white">
                🎟️ {copy.rewards.ticket.prizeTicket}
              </p>
            </div>

            {/* Prize content */}
            <div className="flex items-start gap-3">
              <span className="text-3xl" aria-hidden="true">
                {item.emoji}
              </span>
              <div className="min-w-0">
                <p
                  className="truncate text-base font-bold"
                  style={{
                    color: PAPER_COLORS.ink,
                    fontFamily: "var(--wish-font-heading), Playfair Display, serif",
                  }}
                >
                  {item.label}
                </p>
                <p
                  className="mt-0.5 text-xs"
                  style={{ color: PAPER_COLORS.ink, opacity: 0.7 }}
                >
                  {item.description}
                </p>
              </div>
            </div>

            {/* Points row — server-issued */}
            <p
              className="mt-3 text-[11px] font-bold uppercase tracking-wider"
              style={{ color: primaryColor }}
            >
              {interpolate(copy.rewards.ticket.bonusPoints, { points: proof.bonusPoints })}
            </p>

            {/* Download PNG proof (GIFT-03) */}
            <button
              onClick={() =>
                downloadRewardTicketPng({
                  item,
                  proof,
                  primaryColor,
                  senderName: senderName ?? "",
                  wishSlug: window.location.pathname.split("/")[2] ?? "",
                })
              }
              className="mt-2.5 inline-flex min-h-[32px] items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wide transition-colors hover:bg-black/5 dark:hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-[color:var(--btn-ring)]"
              style={
                {
                  borderColor: primaryColor,
                  color: primaryColor,
                  "--btn-ring": primaryColor,
                } as CSSProperties
              }
            >
              <Download className="h-3 w-3" aria-hidden />
              {copy.chapters.gift.downloadPng}
            </button>
          </div>

          {/* Perforated divider + stub */}
          <div className="relative w-20 shrink-0 sm:w-24">
            {/* Dashed perforation line */}
            <div
              className="absolute left-0 top-2 bottom-2 border-l-2 border-dashed"
              style={{ borderColor: `${PAPER_COLORS.ink}55` }}
              aria-hidden="true"
            />
            {/* Notch holes at top & bottom of perforation */}
            <div
              className="absolute -left-2 -top-2 h-4 w-4 rounded-full"
              style={{ background: "var(--wish-bg, #fffaf3)" }}
              aria-hidden="true"
            />
            <div
              className="absolute -bottom-2 -left-2 h-4 w-4 rounded-full"
              style={{ background: "var(--wish-bg, #fffaf3)" }}
              aria-hidden="true"
            />

            {/* Stub content — real serial + verify code */}
            <div className="flex h-full flex-col items-center justify-center gap-1 px-2 py-3">
              <p
                className="text-[9px] font-bold uppercase tracking-widest"
                style={{ color: PAPER_COLORS.ink, opacity: 0.6 }}
              >
                {copy.chapters.gift.serialPrefix}
              </p>
              <p
                className="text-[10px] font-bold tabular-nums"
                style={{ color: PAPER_COLORS.ink }}
              >
                {proof.serial}
              </p>
              <p
                className="mt-1 text-[8px] font-semibold uppercase tracking-wider"
                style={{ color: PAPER_COLORS.ink, opacity: 0.5 }}
              >
                {copy.chapters.gift.scanQr}
              </p>
            </div>
          </div>
        </div>

        {/* REDEEMED rubber stamp */}
        <div
          className="pointer-events-none absolute right-3 bottom-2 select-none"
          style={{ transform: "rotate(-14deg)" }}
          aria-hidden="true"
        >
          <p
            className="rounded border-2 px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.18em]"
            style={{
              color: "#DC2626",
              borderColor: "#DC2626",
              opacity: 0.55,
            }}
          >
            {copy.chapters.gift.redeemed}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

const RewardResult = ({
  wonItems,
  senderName,
  onComplete,
  primaryColor,
  foregroundColor,
}: {
  wonItems: WonReward[];
  senderName?: string;
  onComplete: () => void;
  primaryColor: string;
  foregroundColor: string;
}) => {
  const tickets = wonItems;

  return (
    <motion.div
      className="flex flex-col items-center px-2 py-8 sm:py-12"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
    >
      {/* Header */}
      <motion.div
        className="mb-2 text-5xl"
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 12 }}
      >
        🎪
      </motion.div>
      <h3
        className="mb-2 text-xl font-bold sm:text-2xl"
        style={{
          fontFamily: "var(--wish-font-heading), Playfair Display, serif",
          color: foregroundColor,
        }}
      >
        {copy.chapters.gift.prizeBooth}
      </h3>
      <p
        className="mb-8 max-w-[36ch] text-center text-sm sm:mb-10"
        style={{ color: foregroundColor, opacity: 0.6 }}
      >
        {tickets.length > 0
          ? interpolate(
              tickets.length === 1 ? copy.chapters.gift.wonSummaryOne : copy.chapters.gift.wonSummaryMany,
              { count: tickets.length },
            )
          : copy.chapters.gift.allRedeemed}
      </p>

      {/* Ticket stack */}
      <div className="flex w-full max-w-sm flex-col gap-4">
        {tickets.map((won, i) => (
          <PrizeTicket
            key={`${won.proof.verifyToken}-${i}`}
            won={won}
            index={i}
            senderName={senderName}
            primaryColor={primaryColor}
          />
        ))}
      </div>

      {/* Footer note */}
      <motion.p
        className="mt-8 max-w-[40ch] text-center text-xs italic"
        style={{ color: foregroundColor, opacity: 0.45 }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.45 }}
        transition={{ delay: 0.15 + tickets.length * 0.18 }}
      >
        {copy.chapters.gift.qrFooterNote}
      </motion.p>

      {/* Continue */}
      <motion.button
        onClick={onComplete}
        className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full px-8 py-3 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[color:var(--btn-ring)] sm:mt-8 sm:px-10 sm:text-base"
        style={
          {
            background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)`,
            boxShadow: `0 4px 16px ${primaryColor}30`,
            "--btn-ring": primaryColor,
          } as CSSProperties
        }
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {copy.common.continue}
        <Play className="h-3.5 w-3.5 fill-current" aria-hidden />
      </motion.button>
    </motion.div>
  );
};

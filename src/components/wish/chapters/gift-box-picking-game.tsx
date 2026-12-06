"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, Download, Gift, Play, Sparkles } from "lucide-react";
import { copy, interpolate } from "@/config/copy";
import { getOrCreateWishPlayerId } from "@/lib/player-id";
import { downloadRewardTicketPng } from "@/lib/reward-ticket";
import { WISH_SYNC_EVENT } from "@/lib/wish-sync-client";
import { WinConfetti } from "./win-confetti";
import type {
  GiftBoxItem,
  GiftBoxPickingConfig,
  GiftBoxTier,
  WonReward,
} from "@/types/experience";

interface PickedBox {
  boxIndex: number;
  slot: GiftBoxItem;
  proof?: WonReward["proof"];
}

interface RevealedBox extends PickedBox {
  picked: boolean;
}

interface GiftBoxStateResponse {
  boxCount: number;
  picksAllowed: number;
  remaining: number;
  prizePool: GiftBoxItem[];
  pickedBoxes: PickedBox[];
  revealedBoxes?: RevealedBox[];
  error?: string;
}

const TIER_ORDER: Record<GiftBoxTier, number> = {
  nice: 0,
  normal: 1,
  empty: 2,
};

/** Curated luxury blind-box wrapping colorways cycled per box index. */
const BOX_WRAPS = [
  { bodyTop: "#FB7185", bodyBot: "#E11D48", lidTop: "#FDA4AF", lidBot: "#F43F5E", ribbon: "#FDE68A", ribbonEdge: "#D97706" },
  { bodyTop: "#C084FC", bodyBot: "#9333EA", lidTop: "#D8B4FE", lidBot: "#A855F7", ribbon: "#FEF08A", ribbonEdge: "#CA8A04" },
  { bodyTop: "#F472B6", bodyBot: "#DB2777", lidTop: "#F9A8D4", lidBot: "#EC4899", ribbon: "#FFFBEB", ribbonEdge: "#F59E0B" },
  { bodyTop: "#38BDF8", bodyBot: "#0284C7", lidTop: "#7DD3FC", lidBot: "#0EA5E9", ribbon: "#FDE68A", ribbonEdge: "#D97706" },
  { bodyTop: "#FB923C", bodyBot: "#EA580C", lidTop: "#FDBA74", lidBot: "#F97316", ribbon: "#FEF3C7", ribbonEdge: "#B45309" },
  { bodyTop: "#34D399", bodyBot: "#059669", lidTop: "#6EE7B7", lidBot: "#10B981", ribbon: "#FDE68A", ribbonEdge: "#D97706" },
];

/** Minimum shaking suspense window (ms) before popping open the lid. */
const MIN_OPEN_SUSPENSE_MS = 620;

const shuffleBoxesLocal = (boxes: readonly GiftBoxItem[]): GiftBoxItem[] => {
  const copyBoxes = [...boxes];
  for (let i = copyBoxes.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copyBoxes[i];
    copyBoxes[i] = copyBoxes[j];
    copyBoxes[j] = tmp;
  }
  return copyBoxes;
};

const toWonReward = (boxIndex: number, slot: GiftBoxItem, proof: WonReward["proof"]): WonReward => ({
  item: {
    id: `box:${boxIndex}:${slot.tier}:${slot.id}`,
    label: slot.label || "Bonus Gift",
    emoji: slot.emoji || "🎁",
    description: slot.description || "",
    probability: 0,
  },
  proof,
});

/**
 * Illustrated 3D blind-box graphic with separable animated lid,
 * satin bow, embossed number badge, and floor shadow.
 */
const MysteryBoxSvg = ({
  boxNumber,
  wrapIndex,
  isOpening,
  justPopped,
}: {
  boxNumber: number;
  wrapIndex: number;
  isOpening: boolean;
  justPopped: boolean;
}) => {
  const wrap = BOX_WRAPS[wrapIndex % BOX_WRAPS.length];
  const uid = `bx-${boxNumber}-${wrapIndex}`;

  return (
    <div className="relative flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28">
      {/* Ground ambient shadow */}
      <motion.div
        aria-hidden="true"
        className="absolute bottom-1 h-3 w-16 rounded-full blur-[3px]"
        style={{ background: "rgba(15, 23, 42, 0.22)" }}
        animate={
          isOpening
            ? { scaleX: [1, 0.78, 1.05, 0.8, 1], opacity: [0.35, 0.18, 0.32] }
            : { scaleX: 1, opacity: 0.28 }
        }
        transition={isOpening ? { duration: 0.45, repeat: Infinity } : undefined}
      />

      {/* Golden suspense aura when shaking */}
      {(isOpening || justPopped) && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full blur-xl"
          style={{
            background: "radial-gradient(circle, rgba(251,191,36,0.75) 0%, transparent 70%)",
          }}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: [0.9, 1.35, 1.05], opacity: [0.5, 0.95, 0.6] }}
          transition={{ duration: 0.5, repeat: isOpening ? Infinity : 0 }}
        />
      )}

      <svg viewBox="0 0 120 120" className="relative z-10 h-full w-full overflow-visible">
        <defs>
          <linearGradient id={`${uid}-body`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={wrap.bodyTop} />
            <stop offset="100%" stopColor={wrap.bodyBot} />
          </linearGradient>
          <linearGradient id={`${uid}-lid`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={wrap.lidTop} />
            <stop offset="100%" stopColor={wrap.lidBot} />
          </linearGradient>
          <linearGradient id={`${uid}-rib`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={wrap.ribbonEdge} />
            <stop offset="35%" stopColor={wrap.ribbon} />
            <stop offset="65%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="100%" stopColor={wrap.ribbonEdge} />
          </linearGradient>
        </defs>

        {/* Box Base / Lower Crate */}
        <g>
          {/* Main front box body */}
          <rect
            x="22"
            y="48"
            width="76"
            height="58"
            rx="10"
            fill={`url(#${uid}-body)`}
          />
          {/* Subtle inner rim glow when opening */}
          {isOpening && (
            <rect
              x="25"
              y="47"
              width="70"
              height="6"
              rx="3"
              fill="#FDE047"
              opacity="0.85"
            />
          )}
          {/* Bottom shading bevel */}
          <path
            d="M22 92 L98 92 L98 96 Q98 106 88 106 L32 106 Q22 106 22 96 Z"
            fill="rgba(0,0,0,0.14)"
          />
          {/* Vertical satin ribbon */}
          <rect x="52" y="48" width="16" height="58" fill={`url(#${uid}-rib)`} />
          {/* Horizontal satin band */}
          <rect
            x="22"
            y="69"
            width="76"
            height="12"
            fill={wrap.ribbon}
            opacity="0.92"
          />
          {/* Left-edge specular shine */}
          <rect
            x="26"
            y="53"
            width="4"
            height="44"
            rx="2"
            fill="#FFFFFF"
            opacity="0.28"
          />
          {/* Wax seal badge with box number */}
          <circle
            cx="60"
            cy="75"
            r="12"
            fill="#FFFDF7"
            stroke={wrap.ribbonEdge}
            strokeWidth="2.5"
          />
          <text
            x="60"
            y="75.5"
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="11"
            fontWeight="800"
            fill="#78350F"
          >
            {boxNumber}
          </text>
        </g>

        {/* Separately animated Lid + Satin Bow */}
        <motion.g
          style={{ originX: "60px", originY: "42px" }}
          animate={
            justPopped
              ? { y: -34, rotate: -22, opacity: 0, scale: 1.06 }
              : isOpening
                ? { y: [-2, -7, -1, -6, -2], rotate: [-2, 3, -3, 2, 0] }
                : { y: 0, rotate: 0, opacity: 1 }
          }
          transition={
            justPopped
              ? { duration: 0.42, ease: "easeOut" }
              : isOpening
                ? { duration: 0.35, repeat: Infinity }
                : { type: "spring", stiffness: 260, damping: 18 }
          }
        >
          {/* Cast shadow under lid overhang */}
          <rect
            x="20"
            y="49"
            width="80"
            height="5"
            rx="2"
            fill="rgba(0,0,0,0.22)"
          />
          {/* Lid cap */}
          <rect
            x="16"
            y="34"
            width="88"
            height="17"
            rx="6"
            fill={`url(#${uid}-lid)`}
          />
          {/* Lid top rim highlight */}
          <rect
            x="19"
            y="36"
            width="82"
            height="3"
            rx="1.5"
            fill="#FFFFFF"
            opacity="0.4"
          />
          {/* Lid ribbon band */}
          <rect x="52" y="34" width="16" height="17" fill={`url(#${uid}-rib)`} />

          {/* Left satin bow loop */}
          <path
            d="M58 34 C44 34, 33 21, 41 14 C48 8, 56 22, 59 32 Z"
            fill={wrap.ribbon}
            stroke={wrap.ribbonEdge}
            strokeWidth="1.6"
          />
          {/* Right satin bow loop */}
          <path
            d="M62 34 C76 34, 87 21, 79 14 C72 8, 64 22, 61 32 Z"
            fill={wrap.ribbon}
            stroke={wrap.ribbonEdge}
            strokeWidth="1.6"
          />
          {/* Bow center knot */}
          <circle
            cx="60"
            cy="31"
            r="6"
            fill="#FFFBEB"
            stroke={wrap.ribbonEdge}
            strokeWidth="1.8"
          />
        </motion.g>
      </svg>
    </div>
  );
};

export const GiftBoxPickingGame = ({
  config,
  senderName,
  onComplete,
  onWin,
  onRemainingChange,
  primaryColor,
  foregroundColor,
  nextButtonLabel,
}: {
  config: GiftBoxPickingConfig;
  senderName?: string;
  onComplete: () => void;
  onWin: (won: WonReward) => void;
  onRemainingChange?: (remaining: number) => void;
  primaryColor: string;
  foregroundColor: string;
  nextButtonLabel?: string;
}) => {
  const wishSlug =
    typeof window !== "undefined" ? window.location.pathname.split("/")[2] ?? "" : "";

  const [loading, setLoading] = useState(true);
  const [pickingIndex, setPickingIndex] = useState<number | null>(null);
  const [poppingIndex, setPoppingIndex] = useState<number | null>(null);
  const [boxCount, setBoxCount] = useState(config.boxes.length);
  const [remaining, setRemaining] = useState(
    Math.min(config.attempts, config.boxes.length),
  );
  const [prizePool, setPrizePool] = useState<GiftBoxItem[]>(() =>
    [...config.boxes].sort((a, b) => TIER_ORDER[a.tier] - TIER_ORDER[b.tier]),
  );
  const [pickedMap, setPickedMap] = useState<Map<number, PickedBox>>(() => new Map());
  const [revealedBoxes, setRevealedBoxes] = useState<RevealedBox[] | null>(null);
  const [latestPick, setLatestPick] = useState<PickedBox | null>(null);
  const [pickError, setPickError] = useState<string | null>(null);

  const localShuffledRef = useRef<GiftBoxItem[] | null>(null);
  const [offlineMode, setOfflineMode] = useState(false);

  const configAttempts = config.attempts;
  const configBoxesLength = config.boxes.length;

  useEffect(() => {
    let active = true;
    let activeController: AbortController | null = null;
    const playerId = getOrCreateWishPlayerId();

    const loadBoxes = async () => {
      activeController?.abort();
      const controller = new AbortController();
      activeController = controller;
      try {
        const res = await fetch(
          `/api/w/${wishSlug}/gift-box?playerId=${encodeURIComponent(playerId)}`,
          { signal: controller.signal, cache: "no-store" },
        );
        if (!active) return;
        if (!res.ok) {
          if (res.status === 404) {
            setOfflineMode(true);
            setBoxCount(config.boxes.length);
            setRemaining(Math.min(config.attempts, config.boxes.length));
            setPrizePool(
              [...config.boxes].sort((a, b) => TIER_ORDER[a.tier] - TIER_ORDER[b.tier]),
            );
          }
          return;
        }
        const data = (await res.json()) as GiftBoxStateResponse;
        if (!active) return;
        setOfflineMode(false);
        setBoxCount(data.boxCount);
        setRemaining(data.remaining);
        onRemainingChange?.(data.remaining);
        setPrizePool(data.prizePool);
        const map = new Map<number, PickedBox>();
        for (const p of data.pickedBoxes) {
          map.set(p.boxIndex, p);
        }
        setPickedMap(map);
        setRevealedBoxes(data.revealedBoxes ?? null);
      } catch {
        // Keep initial config state cleanly on transient error or abort
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadBoxes();
    const handleSync = () => {
      void loadBoxes();
    };
    window.addEventListener(WISH_SYNC_EVENT, handleSync);

    return () => {
      active = false;
      activeController?.abort();
      window.removeEventListener(WISH_SYNC_EVENT, handleSync);
    };
  }, [onRemainingChange, wishSlug, configAttempts, configBoxesLength, config.attempts, config.boxes]);

  const handlePickBox = async (boxIndex: number) => {
    if (loading || pickingIndex !== null || poppingIndex !== null || remaining <= 0) return;
    if (pickedMap.has(boxIndex)) return;

    setPickError(null);
    setPickingIndex(boxIndex);
    const minSuspense = new Promise<void>((resolve) =>
      setTimeout(resolve, MIN_OPEN_SUSPENSE_MS),
    );

    const finishWithAnimation = async (
      picked: PickedBox,
      nextRemaining: number,
      nextRevealed?: RevealedBox[],
    ) => {
      // Ensure suspenseful shake plays at least MIN_OPEN_SUSPENSE_MS before lid pops off
      await minSuspense;

      // Stage 2: Lid pops upward & burst plays
      setPickingIndex(null);
      setPoppingIndex(boxIndex);
      await new Promise<void>((resolve) => setTimeout(resolve, 380));
      setPoppingIndex(null);

      setPickedMap((prev) => {
        const next = new Map(prev);
        next.set(boxIndex, picked);
        return next;
      });
      setRemaining(nextRemaining);
      onRemainingChange?.(nextRemaining);
      if (nextRevealed) {
        setRevealedBoxes(nextRevealed);
      }
      setLatestPick(picked);

      if (picked.slot.tier !== "empty" && picked.proof) {
        onWin(toWonReward(boxIndex, picked.slot, picked.proof));
      }
    };

    if (offlineMode) {
      if (!localShuffledRef.current) {
        localShuffledRef.current = shuffleBoxesLocal(config.boxes);
      }
      const shuffledLocal = localShuffledRef.current;
      const slot = shuffledLocal[boxIndex];
      const nextRemaining = Math.max(0, remaining - 1);
      const nextPicked: PickedBox = { boxIndex, slot };
      const nextMap = new Map(pickedMap);
      nextMap.set(boxIndex, nextPicked);
      const nextRevealed =
        nextRemaining === 0
          ? shuffledLocal.map((s, idx) => ({
              boxIndex: idx,
              slot: s,
              picked: nextMap.has(idx),
            }))
          : undefined;

      await finishWithAnimation(nextPicked, nextRemaining, nextRevealed);
      return;
    }

    try {
      const playerId = getOrCreateWishPlayerId();
      const res = await fetch(`/api/w/${wishSlug}/gift-box`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerId, boxIndex }),
      });
      const data = (await res.json().catch(() => ({}))) as Partial<{
        boxIndex: number;
        slot: GiftBoxItem;
        proof?: WonReward["proof"];
        remaining: number;
        revealedBoxes?: RevealedBox[];
        error?: string;
      }>;

      if (!res.ok || !data.slot) {
        setPickError(data.error || copy.serverErrors.generic);
        setPickingIndex(null);
        return;
      }

      const nextPicked: PickedBox = {
        boxIndex,
        slot: data.slot,
        proof: data.proof,
      };
      const nextRemaining =
        typeof data.remaining === "number" ? data.remaining : Math.max(0, remaining - 1);

      await finishWithAnimation(nextPicked, nextRemaining, data.revealedBoxes);
    } catch {
      setPickError(copy.serverErrors.network);
      setPickingIndex(null);
    }
  };

  // Track which slot IDs have already been found by the recipient (collector checklist!)
  const foundSlotIds = useMemo(() => {
    const ids = new Set<string>();
    for (const p of pickedMap.values()) {
      ids.add(p.slot.id);
    }
    return ids;
  }, [pickedMap]);

  const prizeEntries = useMemo(
    () => prizePool.filter((b) => b.tier !== "empty"),
    [prizePool],
  );
  const emptyCount = useMemo(
    () => prizePool.filter((b) => b.tier === "empty").length,
    [prizePool],
  );

  const gridColsClass =
    boxCount <= 4
      ? "grid-cols-2 max-w-md"
      : boxCount <= 6
        ? "grid-cols-2 sm:grid-cols-3 max-w-lg"
        : "grid-cols-3 max-w-lg";

  const copyGb = copy.chapters.gift.giftBox;
  const isBusy = pickingIndex !== null || poppingIndex !== null;

  return (
    <motion.div
      className="flex w-full flex-col items-center px-2 py-4 sm:py-6"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
    >
      {/* Header */}
      <h3
        className="text-center text-xl font-bold sm:text-2xl"
        style={{
          fontFamily: "var(--wish-font-heading), Playfair Display, serif",
          color: foregroundColor,
        }}
      >
        {copyGb.title}
      </h3>
      <p
        className="mt-1 mb-3 text-center text-xs sm:text-sm"
        style={{ color: foregroundColor, opacity: 0.68 }}
      >
        {copyGb.subtitle}
      </p>

      {/* Remaining picks counter with tactile chance dots */}
      <div
        className="mb-5 inline-flex items-center gap-2.5 rounded-full border px-4 py-2 text-xs font-bold shadow-sm sm:text-sm"
        style={{
          borderColor: `${primaryColor}40`,
          background: `linear-gradient(135deg, rgba(255,255,255,0.88), ${primaryColor}15)`,
          color: primaryColor,
        }}
      >
        <Gift className="h-4 w-4 shrink-0" aria-hidden />
        <span>
          {remaining > 0
            ? interpolate(
                remaining === 1 ? copyGb.picksLeftOne : copyGb.picksLeftMany,
                { count: remaining },
              )
            : copyGb.noPicksLeft}
        </span>
      </div>

      {/* Blind-Box Collector Prize Checklist Card */}
      <div
        className="mb-6 w-full max-w-lg rounded-2xl border p-4 shadow-sm backdrop-blur-md"
        style={{
          borderColor: `${primaryColor}28`,
          background: "linear-gradient(160deg, rgba(255,255,255,0.85), rgba(255,255,255,0.55))",
        }}
      >
        <p
          className="mb-2.5 flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-wider"
          style={{ color: foregroundColor, opacity: 0.72 }}
        >
          <Sparkles className="h-3.5 w-3.5" style={{ color: primaryColor }} aria-hidden />
          {copyGb.poolTitle}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {prizeEntries.map((entry, i) => {
            const isNice = entry.tier === "nice";
            const alreadyFound = foundSlotIds.has(entry.id);
            return (
              <span
                key={`${entry.id}-${i}`}
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold shadow-xs transition-all"
                style={{
                  borderColor: alreadyFound
                    ? "#10B981"
                    : isNice
                      ? "#F59E0B"
                      : `${primaryColor}30`,
                  background: alreadyFound
                    ? "rgba(209, 250, 229, 0.85)"
                    : isNice
                      ? "linear-gradient(135deg, #FEF3C7, #FDE68A)"
                      : "rgba(255,255,255,0.92)",
                  color: alreadyFound
                    ? "#065F46"
                    : isNice
                      ? "#92400E"
                      : foregroundColor,
                }}
              >
                <span>{entry.emoji}</span>
                <span className={alreadyFound ? "line-through opacity-80" : undefined}>
                  {entry.label || copyGb.tierNormal}
                </span>
                {alreadyFound ? (
                  <Check className="h-3 w-3 text-emerald-600" aria-hidden />
                ) : isNice ? (
                  <span className="rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-900">
                    {copyGb.tierNice}
                  </span>
                ) : null}
              </span>
            );
          })}
          {emptyCount > 0 && (
            <span
              className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium"
              style={{
                borderColor: `${foregroundColor}18`,
                background: "rgba(0,0,0,0.04)",
                color: foregroundColor,
                opacity: 0.72,
              }}
            >
              <span>💨</span>
              <span>{interpolate(copyGb.emptySlotsCount, { count: emptyCount })}</span>
            </span>
          )}
        </div>
      </div>

      {/* All-revealed banner when chances reach 0 */}
      {revealedBoxes && (
        <motion.div
          className="mb-5 w-full max-w-lg rounded-2xl border px-4 py-3 text-center text-xs font-bold shadow-sm sm:text-sm"
          style={{
            borderColor: `${primaryColor}45`,
            background: `linear-gradient(135deg, ${primaryColor}18, rgba(255,255,255,0.75))`,
            color: primaryColor,
          }}
          initial={{ opacity: 0, scale: 0.96, y: -6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
        >
          {copyGb.allRevealedBanner}
        </motion.div>
      )}

      {/* Mystery Box Showcase Grid */}
      {loading ? (
        <div className={`grid w-full gap-4 ${gridColsClass}`}>
          {Array.from({ length: boxCount }).map((_, i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-3xl border bg-white/40"
              style={{ borderColor: `${primaryColor}20` }}
            />
          ))}
        </div>
      ) : (
        <div className={`grid w-full gap-3.5 sm:gap-4 ${gridColsClass}`}>
          {Array.from({ length: boxCount }).map((_, idx) => {
            const revealedItem = revealedBoxes?.find((r) => r.boxIndex === idx);
            const pickedItem = pickedMap.get(idx);
            const openData = revealedItem ?? pickedItem;
            const isPicked = Boolean(pickedItem);
            const isOpening = pickingIndex === idx;
            const justPopped = poppingIndex === idx;
            const canPick = !openData && remaining > 0 && !isBusy;

            if (!openData) {
              return (
                <motion.button
                  key={`box-closed-${idx}`}
                  type="button"
                  onClick={() => handlePickBox(idx)}
                  disabled={!canPick}
                  className="group relative flex min-h-[164px] flex-col items-center justify-center overflow-hidden rounded-3xl border p-3 text-center transition-shadow disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[color:var(--btn-ring)]"
                  style={
                    {
                      borderColor: isOpening || justPopped
                        ? "#F59E0B"
                        : `${primaryColor}30`,
                      background:
                        "linear-gradient(165deg, rgba(255,255,255,0.92) 0%, rgba(255,248,250,0.68) 100%)",
                      boxShadow: isOpening || justPopped
                        ? "0 16px 36px -8px rgba(245, 158, 11, 0.45)"
                        : `0 12px 26px -12px ${primaryColor}45, inset 0 1px 0 rgba(255,255,255,0.85)`,
                      "--btn-ring": primaryColor,
                    } as CSSProperties
                  }
                  animate={
                    isOpening
                      ? {
                          y: [0, -7, -2, -8, 0],
                          rotate: [0, -4, 4, -5, 5, 0],
                          scale: [1, 1.04, 1.02, 1.06, 1],
                        }
                      : justPopped
                        ? { scale: [1.06, 1.12, 0.96] }
                        : undefined
                  }
                  transition={
                    isOpening
                      ? { duration: 0.42, repeat: Infinity }
                      : { duration: 0.32 }
                  }
                  whileHover={canPick ? { y: -5, scale: 1.03 } : undefined}
                  whileTap={canPick ? { scale: 0.95 } : undefined}
                >
                  {/* Soft radial stage pedestal behind closed box */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-60 transition-opacity group-hover:opacity-100"
                    style={{
                      background: `radial-gradient(circle at 50% 45%, ${primaryColor}16 0%, transparent 65%)`,
                    }}
                  />

                  <MysteryBoxSvg
                    boxNumber={idx + 1}
                    wrapIndex={idx}
                    isOpening={isOpening}
                    justPopped={justPopped}
                  />

                  <span
                    className="relative z-10 mt-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide transition-transform group-hover:scale-105"
                    style={{
                      background: canPick ? `${primaryColor}14` : "rgba(0,0,0,0.05)",
                      color: canPick ? primaryColor : foregroundColor,
                    }}
                  >
                    {isOpening
                      ? "✨ ..."
                      : canPick
                        ? copyGb.tapToOpen
                        : interpolate(copyGb.boxNumber, { n: idx + 1 })}
                  </span>
                </motion.button>
              );
            }

            // Opened box showcase card (after lid pops open OR after final reveal)
            const { slot } = openData;
            const isNice = slot.tier === "nice";
            const isEmpty = slot.tier === "empty";

            return (
              <motion.div
                key={`box-open-${idx}`}
                className="relative flex min-h-[164px] flex-col items-center justify-between overflow-hidden rounded-3xl border-2 p-3 text-center"
                style={{
                  borderColor: isPicked
                    ? isNice
                      ? "#F59E0B"
                      : isEmpty
                        ? `${foregroundColor}28`
                        : primaryColor
                    : `${foregroundColor}18`,
                  background: isNice
                    ? "linear-gradient(160deg, #FFFDF5 0%, #FEF3C7 100%)"
                    : isEmpty
                      ? "linear-gradient(160deg, rgba(255,255,255,0.72), rgba(241,245,249,0.7))"
                      : `linear-gradient(160deg, rgba(255,255,255,0.96), ${primaryColor}14)`,
                  opacity: isPicked ? 1 : 0.82,
                  boxShadow: isPicked
                    ? isNice
                      ? "0 14px 30px -10px rgba(245,158,11,0.5)"
                      : `0 12px 24px -10px ${primaryColor}45`
                    : "0 4px 12px rgba(0,0,0,0.06)",
                }}
                initial={{ opacity: 0, scale: 0.78, y: 12 }}
                animate={{ opacity: isPicked ? 1 : 0.82, scale: 1, y: 0 }}
                transition={{
                  delay: !isPicked && revealedBoxes ? idx * 0.055 : 0,
                  type: "spring",
                  stiffness: 240,
                  damping: 18,
                }}
              >
                {/* Sunburst glow inside nice prize boxes */}
                {isNice && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-6 h-28 w-28 rounded-full blur-xl"
                    style={{
                      background: "radial-gradient(circle, rgba(251,191,36,0.55) 0%, transparent 70%)",
                    }}
                  />
                )}

                {/* Top pill: Picked vs Revealed unpicked */}
                <span
                  className="relative z-10 rounded-full px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider shadow-xs"
                  style={{
                    background: isPicked ? primaryColor : "rgba(0,0,0,0.08)",
                    color: isPicked ? "#FFFFFF" : foregroundColor,
                  }}
                >
                  {isPicked ? copyGb.pickedBadge : copyGb.missedBadge}
                </span>

                {/* Prize icon popping out */}
                <motion.div
                  className="relative z-10 my-1 text-4xl drop-shadow-sm"
                  initial={{ scale: 0.4, y: 14 }}
                  animate={{ scale: 1, y: 0 }}
                  transition={{ type: "spring", stiffness: 280, damping: 14 }}
                >
                  {slot.emoji || (isEmpty ? "💨" : "🎁")}
                </motion.div>

                {/* Label & tier crest */}
                <div className="relative z-10 w-full">
                  <p
                    className="line-clamp-2 text-xs font-bold leading-snug"
                    style={{ color: foregroundColor }}
                  >
                    {isEmpty ? slot.label || copyGb.tierEmpty : slot.label}
                  </p>
                  {isNice && (
                    <span className="mt-1 inline-flex items-center gap-0.5 rounded-full bg-amber-500/20 px-2 py-0.5 text-[9px] font-extrabold text-amber-800">
                      <Sparkles className="h-2.5 w-2.5" aria-hidden />
                      {copyGb.tierNice}
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {pickError && (
        <p className="mt-3 rounded-lg bg-red-500/10 px-4 py-2 text-center text-xs font-medium text-red-600">
          {pickError}
        </p>
      )}

      {/* Spotlight modal-style card for the most recently opened box */}
      <AnimatePresence mode="wait">
        {latestPick && (
          <motion.div
            key={`latest-${latestPick.boxIndex}`}
            className="relative mt-6 w-full max-w-sm rounded-3xl border-2 p-5 text-center shadow-xl backdrop-blur-md"
            style={{
              borderColor:
                latestPick.slot.tier === "nice"
                  ? "#F59E0B"
                  : latestPick.slot.tier === "empty"
                    ? `${foregroundColor}25`
                    : `${primaryColor}50`,
              background:
                latestPick.slot.tier === "nice"
                  ? "linear-gradient(155deg, rgba(255,253,240,0.98), rgba(254,243,199,0.85))"
                  : latestPick.slot.tier === "empty"
                    ? "rgba(255,255,255,0.82)"
                    : `linear-gradient(155deg, rgba(255,255,255,0.95), ${primaryColor}16)`,
            }}
            initial={{ opacity: 0, scale: 0.85, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ type: "spring", stiffness: 240, damping: 18 }}
          >
            {latestPick.slot.tier !== "empty" && (
              <WinConfetti count={latestPick.slot.tier === "nice" ? 32 : 20} />
            )}
            <p
              className="text-xs font-extrabold uppercase tracking-wider"
              style={{
                color:
                  latestPick.slot.tier === "nice"
                    ? "#B45309"
                    : latestPick.slot.tier === "empty"
                      ? foregroundColor
                      : primaryColor,
              }}
            >
              {latestPick.slot.tier === "nice"
                ? copyGb.niceWinTitle
                : latestPick.slot.tier === "normal"
                  ? copyGb.normalWinTitle
                  : copyGb.emptyTitle}
            </p>
            <motion.div
              className="my-2 text-5xl"
              initial={{ scale: 0.5, rotate: -12 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 14 }}
            >
              {latestPick.slot.emoji || (latestPick.slot.tier === "empty" ? "💨" : "🎁")}
            </motion.div>
            {latestPick.slot.tier === "empty" ? (
              <p
                className="text-xs leading-relaxed"
                style={{ color: foregroundColor, opacity: 0.72 }}
              >
                {remaining > 0 ? copyGb.emptySubtitle : copyGb.emptySubtitleDone}
              </p>
            ) : (
              <>
                <p className="text-lg font-bold" style={{ color: foregroundColor }}>
                  {latestPick.slot.label}
                </p>
                {latestPick.slot.description && (
                  <p
                    className="mt-1 text-xs leading-relaxed"
                    style={{ color: foregroundColor, opacity: 0.74 }}
                  >
                    {latestPick.slot.description}
                  </p>
                )}
                {latestPick.proof && (
                  <button
                    type="button"
                    onClick={() =>
                      downloadRewardTicketPng({
                        item: {
                          label: latestPick.slot.label,
                          emoji: latestPick.slot.emoji || "🎁",
                          description: latestPick.slot.description || "",
                        },
                        proof: latestPick.proof!,
                        primaryColor,
                        senderName: senderName ?? "",
                        wishSlug,
                      })
                    }
                    className="mt-3.5 inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition-colors hover:bg-black/5"
                    style={{ borderColor: primaryColor, color: primaryColor }}
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden />
                    {copy.chapters.gift.downloadProof}
                  </button>
                )}
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Final proceed button once all chances are completed */}
      {remaining === 0 && !isBusy && (
        <motion.button
          type="button"
          onClick={onComplete}
          className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-full px-9 py-3 text-sm font-bold text-white shadow-lg sm:text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[color:var(--btn-ring)]"
          style={
            {
              background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)`,
              boxShadow: `0 8px 24px ${primaryColor}45`,
              "--btn-ring": primaryColor,
            } as CSSProperties
          }
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
        >
          {nextButtonLabel ?? copy.chapters.gift.seeRewards}
          <Play className="h-3.5 w-3.5 fill-current" aria-hidden />
        </motion.button>
      )}
    </motion.div>
  );
};

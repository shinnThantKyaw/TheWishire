"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Download, Gift, Loader2, Play, Sparkles } from "lucide-react";
import { copy, interpolate } from "@/config/copy";
import { getOrCreateWishPlayerId } from "@/lib/player-id";
import { downloadRewardTicketPng } from "@/lib/reward-ticket";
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

export const GiftBoxPickingGame = ({
  config,
  senderName,
  onComplete,
  onWin,
  primaryColor,
  foregroundColor,
  nextButtonLabel,
}: {
  config: GiftBoxPickingConfig;
  senderName?: string;
  onComplete: () => void;
  onWin: (won: WonReward) => void;
  primaryColor: string;
  foregroundColor: string;
  nextButtonLabel?: string;
}) => {
  const wishSlug =
    typeof window !== "undefined" ? window.location.pathname.split("/")[2] ?? "" : "";

  const [loading, setLoading] = useState(true);
  const [pickingIndex, setPickingIndex] = useState<number | null>(null);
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

  // Fallback local shuffle ONLY if there is no DB wish (initialized lazily off-render)
  const localShuffledRef = useRef<GiftBoxItem[] | null>(null);
  const [offlineMode, setOfflineMode] = useState(false);

  useEffect(() => {
    let active = true;
    const playerId = getOrCreateWishPlayerId();

    fetch(`/api/w/${wishSlug}/gift-box?playerId=${encodeURIComponent(playerId)}`)
      .then(async (res) => {
        if (!res.ok) {
          if (res.status === 404) {
            if (active) setOfflineMode(true);
          }
          return null;
        }
        return (await res.json()) as GiftBoxStateResponse;
      })
      .then((data) => {
        if (!active || !data) return;
        setBoxCount(data.boxCount);
        setRemaining(data.remaining);
        setPrizePool(data.prizePool);
        const map = new Map<number, PickedBox>();
        for (const p of data.pickedBoxes) {
          map.set(p.boxIndex, p);
        }
        setPickedMap(map);
        if (data.revealedBoxes) {
          setRevealedBoxes(data.revealedBoxes);
        }
      })
      .catch(() => {
        // Keep initial config state cleanly
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [wishSlug]);

  const handlePickBox = async (boxIndex: number) => {
    if (loading || pickingIndex !== null || remaining <= 0) return;
    if (pickedMap.has(boxIndex)) return;

    setPickError(null);
    setPickingIndex(boxIndex);

    // Local preview fallback (never runs on published wishes)
    if (offlineMode) {
      if (!localShuffledRef.current) {
        localShuffledRef.current = shuffleBoxesLocal(config.boxes);
      }
      const shuffledLocal = localShuffledRef.current;
      const slot = shuffledLocal[boxIndex];
      const nextPicked: PickedBox = { boxIndex, slot };
      const nextMap = new Map(pickedMap);
      nextMap.set(boxIndex, nextPicked);
      const nextRemaining = Math.max(0, remaining - 1);
      setPickedMap(nextMap);
      setRemaining(nextRemaining);
      setLatestPick(nextPicked);
      if (nextRemaining === 0) {
        setRevealedBoxes(
          shuffledLocal.map((s, idx) => ({
            boxIndex: idx,
            slot: s,
            picked: nextMap.has(idx),
          })),
        );
      }
      setPickingIndex(null);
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
        return;
      }

      const nextPicked: PickedBox = {
        boxIndex,
        slot: data.slot,
        proof: data.proof,
      };
      setPickedMap((prev) => {
        const next = new Map(prev);
        next.set(boxIndex, nextPicked);
        return next;
      });
      if (typeof data.remaining === "number") {
        setRemaining(data.remaining);
      }
      if (data.revealedBoxes) {
        setRevealedBoxes(data.revealedBoxes);
      }
      setLatestPick(nextPicked);

      if (data.slot.tier !== "empty" && data.proof) {
        onWin(toWonReward(boxIndex, data.slot, data.proof));
      }
    } catch {
      setPickError(copy.serverErrors.network);
    } finally {
      setPickingIndex(null);
    }
  };

  // Partition prize pool into visible prize items + empty slot summary for crystal-clear display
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
      ? "grid-cols-2 max-w-sm"
      : boxCount <= 6
        ? "grid-cols-2 sm:grid-cols-3 max-w-md"
        : "grid-cols-3 max-w-md";

  const copyGb = copy.chapters.gift.giftBox;

  return (
    <motion.div
      className="flex flex-col items-center px-2 py-4 sm:py-6"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
    >
      {/* Header + remaining picks counter */}
      <h3
        className="text-center text-lg font-bold sm:text-xl"
        style={{
          fontFamily: "var(--wish-font-heading), Playfair Display, serif",
          color: foregroundColor,
        }}
      >
        {copyGb.title}
      </h3>
      <p
        className="mt-1 mb-3 text-center text-xs sm:text-sm"
        style={{ color: foregroundColor, opacity: 0.65 }}
      >
        {copyGb.subtitle}
      </p>

      <div
        className="mb-4 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold shadow-sm sm:text-sm"
        style={{
          borderColor: `${primaryColor}40`,
          background: `${primaryColor}14`,
          color: primaryColor,
        }}
      >
        <Gift className="h-4 w-4" aria-hidden />
        <span>
          {remaining > 0
            ? interpolate(
                remaining === 1 ? copyGb.picksLeftOne : copyGb.picksLeftMany,
                { count: remaining },
              )
            : copyGb.noPicksLeft}
        </span>
      </div>

      {/* All Possible Prizes list — placed prominently above boxes */}
      <div
        className="mb-5 w-full max-w-md rounded-2xl border p-3.5 backdrop-blur-sm"
        style={{
          borderColor: `${primaryColor}25`,
          background: "rgba(255,255,255,0.58)",
        }}
      >
        <p
          className="mb-2 text-center text-[11px] font-bold uppercase tracking-wider"
          style={{ color: foregroundColor, opacity: 0.7 }}
        >
          {copyGb.poolTitle}
        </p>
        <div className="flex flex-wrap justify-center gap-1.5">
          {prizeEntries.map((entry, i) => {
            const isNice = entry.tier === "nice";
            return (
              <span
                key={`${entry.id}-${i}`}
                className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold"
                style={{
                  borderColor: isNice ? "#F59E0B" : `${primaryColor}35`,
                  background: isNice
                    ? "linear-gradient(135deg, rgba(254,243,199,0.9), rgba(253,230,138,0.65))"
                    : "rgba(255,255,255,0.8)",
                  color: isNice ? "#92400E" : foregroundColor,
                }}
              >
                <span>{entry.emoji}</span>
                <span>{entry.label || copyGb.tierNormal}</span>
                {isNice && (
                  <span className="rounded bg-amber-500/20 px-1 text-[10px] font-bold text-amber-800">
                    {copyGb.tierNice}
                  </span>
                )}
              </span>
            );
          })}
          {emptyCount > 0 && (
            <span
              className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium"
              style={{
                borderColor: `${foregroundColor}18`,
                background: "rgba(0,0,0,0.04)",
                color: foregroundColor,
                opacity: 0.75,
              }}
            >
              <span>💨</span>
              <span>{interpolate(copyGb.emptySlotsCount, { count: emptyCount })}</span>
            </span>
          )}
        </div>
      </div>

      {/* Revealed-all celebratory banner once chances hit 0 */}
      {revealedBoxes && (
        <motion.div
          className="mb-4 w-full max-w-md rounded-xl border px-4 py-2.5 text-center text-xs font-semibold shadow-sm"
          style={{
            borderColor: `${primaryColor}40`,
            background: `${primaryColor}14`,
            color: primaryColor,
          }}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {copyGb.allRevealedBanner}
        </motion.div>
      )}

      {/* Mystery Box Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-10">
          <Loader2 className="h-7 w-7 animate-spin" style={{ color: primaryColor }} />
        </div>
      ) : (
        <div className={`grid w-full gap-3 ${gridColsClass}`}>
          {Array.from({ length: boxCount }).map((_, idx) => {
            const revealedItem = revealedBoxes?.find((r) => r.boxIndex === idx);
            const pickedItem = pickedMap.get(idx);
            const openData = revealedItem ?? pickedItem;
            const isPicked = Boolean(pickedItem);
            const isOpening = pickingIndex === idx;
            const canPick = !openData && remaining > 0 && pickingIndex === null;

            if (!openData) {
              // Closed mystery gift box
              return (
                <motion.button
                  key={`box-closed-${idx}`}
                  type="button"
                  onClick={() => handlePickBox(idx)}
                  disabled={!canPick}
                  className="group relative flex min-h-[126px] flex-col items-center justify-center rounded-2xl border-2 p-3 text-center transition-all disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[color:var(--btn-ring)]"
                  style={
                    {
                      borderColor: `${primaryColor}45`,
                      background: `linear-gradient(155deg, rgba(255,255,255,0.92) 0%, ${primaryColor}18 100%)`,
                      boxShadow: `0 8px 20px -8px ${primaryColor}40`,
                      "--btn-ring": primaryColor,
                    } as CSSProperties
                  }
                  animate={
                    isOpening
                      ? { rotate: [-4, 4, -5, 5, -3, 3, 0], scale: [1, 1.05, 1] }
                      : undefined
                  }
                  transition={isOpening ? { duration: 0.45, repeat: Infinity } : undefined}
                  whileHover={canPick ? { y: -4, scale: 1.03 } : undefined}
                  whileTap={canPick ? { scale: 0.96 } : undefined}
                >
                  {/* Vertical & horizontal gift ribbon accent */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 left-1/2 w-2.5 -translate-x-1/2 opacity-20"
                    style={{ background: primaryColor }}
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 opacity-20"
                    style={{ background: primaryColor }}
                  />
                  <span className="relative z-10 text-4xl drop-shadow-sm transition-transform group-hover:scale-110">
                    {isOpening ? "✨" : "🎁"}
                  </span>
                  <span
                    className="relative z-10 mt-2 rounded-full bg-white/85 px-2.5 py-0.5 text-[11px] font-bold shadow-sm"
                    style={{ color: primaryColor }}
                  >
                    {interpolate(copyGb.boxNumber, { n: idx + 1 })}
                  </span>
                  {canPick && (
                    <span
                      className="relative z-10 mt-1 text-[10px] font-medium"
                      style={{ color: foregroundColor, opacity: 0.55 }}
                    >
                      {copyGb.tapToOpen}
                    </span>
                  )}
                </motion.button>
              );
            }

            // Opened box (either picked by recipient OR revealed after final pick)
            const { slot } = openData;
            const isNice = slot.tier === "nice";
            const isEmpty = slot.tier === "empty";

            return (
              <motion.div
                key={`box-open-${idx}`}
                className="relative flex min-h-[126px] flex-col items-center justify-center rounded-2xl border-2 p-2.5 text-center"
                style={{
                  borderColor: isPicked
                    ? isNice
                      ? "#F59E0B"
                      : isEmpty
                        ? `${foregroundColor}30`
                        : primaryColor
                    : `${foregroundColor}22`,
                  background: isNice
                    ? "linear-gradient(155deg, rgba(255,251,235,0.95), rgba(253,230,138,0.45))"
                    : isEmpty
                      ? "rgba(255,255,255,0.48)"
                      : `linear-gradient(155deg, rgba(255,255,255,0.92), ${primaryColor}16)`,
                  opacity: isPicked ? 1 : 0.78,
                  boxShadow: isPicked
                    ? `0 10px 24px -10px ${isNice ? "#F59E0B80" : `${primaryColor}45`}`
                    : "none",
                }}
                initial={{ rotateY: 80, opacity: 0.3, scale: 0.9 }}
                animate={{ rotateY: 0, opacity: isPicked ? 1 : 0.78, scale: 1 }}
                transition={{
                  delay: !isPicked && revealedBoxes ? idx * 0.045 : 0,
                  type: "spring",
                  stiffness: 220,
                  damping: 18,
                }}
              >
                <span
                  className="mb-1 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide"
                  style={{
                    background: isPicked ? primaryColor : "rgba(0,0,0,0.08)",
                    color: isPicked ? "#FFFFFF" : foregroundColor,
                  }}
                >
                  {isPicked ? copyGb.pickedBadge : copyGb.missedBadge}
                </span>

                <span className="text-3xl">{slot.emoji || (isEmpty ? "💨" : "🎁")}</span>

                <p
                  className="mt-1 line-clamp-2 text-xs font-bold leading-tight"
                  style={{ color: foregroundColor }}
                >
                  {isEmpty ? slot.label || copyGb.tierEmpty : slot.label}
                </p>

                {isNice && (
                  <span className="mt-1 inline-flex items-center gap-0.5 rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">
                    <Sparkles className="h-2.5 w-2.5" aria-hidden />
                    {copyGb.tierNice}
                  </span>
                )}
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

      {/* Result showcase for the most recently opened box */}
      <AnimatePresence mode="wait">
        {latestPick && (
          <motion.div
            key={`latest-${latestPick.boxIndex}`}
            className="relative mt-5 w-full max-w-sm rounded-2xl border p-4 text-center backdrop-blur-md"
            style={{
              borderColor:
                latestPick.slot.tier === "nice"
                  ? "#F59E0B"
                  : latestPick.slot.tier === "empty"
                    ? `${foregroundColor}25`
                    : `${primaryColor}45`,
              background:
                latestPick.slot.tier === "nice"
                  ? "linear-gradient(155deg, rgba(255,251,235,0.96), rgba(254,243,199,0.72))"
                  : latestPick.slot.tier === "empty"
                    ? "rgba(255,255,255,0.72)"
                    : `linear-gradient(155deg, rgba(255,255,255,0.9), ${primaryColor}14)`,
            }}
            initial={{ opacity: 0, scale: 0.92, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            {latestPick.slot.tier !== "empty" && (
              <WinConfetti count={latestPick.slot.tier === "nice" ? 30 : 18} />
            )}
            <p
              className="text-xs font-bold"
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
            <div className="my-1.5 text-4xl">
              {latestPick.slot.emoji || (latestPick.slot.tier === "empty" ? "💨" : "🎁")}
            </div>
            {latestPick.slot.tier === "empty" ? (
              <p
                className="text-xs"
                style={{ color: foregroundColor, opacity: 0.7 }}
              >
                {remaining > 0 ? copyGb.emptySubtitle : copyGb.emptySubtitleDone}
              </p>
            ) : (
              <>
                <p className="text-base font-bold" style={{ color: foregroundColor }}>
                  {latestPick.slot.label}
                </p>
                {latestPick.slot.description && (
                  <p
                    className="mt-0.5 text-xs"
                    style={{ color: foregroundColor, opacity: 0.7 }}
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
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-bold transition-colors hover:bg-black/5"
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

      {/* Continue to ticket booth once all picks are completed */}
      {remaining === 0 && (
        <motion.button
          type="button"
          onClick={onComplete}
          className="mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-full px-8 py-3 text-sm font-bold text-white shadow-lg sm:text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[color:var(--btn-ring)]"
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

"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Clover, Download, Play, RotateCw, Sparkles } from "lucide-react";
import { copy, interpolate } from "@/config/copy";
import { getOrCreateWishPlayerId } from "@/lib/player-id";
import { downloadRewardTicketPng } from "@/lib/reward-ticket";
import { DEFAULT_ATTEMPTS, DEFAULT_MINI_GAME_ITEMS } from "@/lib/rewards-shared";
import { WinConfetti } from "./win-confetti";
import type { RewardItem, WonReward } from "@/types/experience";
import type { GiftChapterConfig } from "@/types/wish";

interface SpinApiResponse {
  index: number;
  item: RewardItem;
  proof: WonReward["proof"];
  remaining: number;
  error?: string;
}

const SLICE_PALETTE = [
  "#FF6B9D",
  "#FFB347",
  "#845EC2",
  "#2EC4B6",
  "#FF8066",
  "#4D96FF",
  "#F9C74F",
  "#EC4899",
];

const SERVER_ERROR_COPY: Record<string, string> = {
  "No attempts left": copy.serverErrors.noAttemptsLeft,
};

const remapError = (error?: string): string =>
  (error && SERVER_ERROR_COPY[error]) || copy.serverErrors.generic;

/** Polar-to-cartesian helper around center `(cx, cy)` with degrees clockwise from 3 o'clock. */
const polarToXY = (cx: number, cy: number, r: number, angleDeg: number) => {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
};

const describeWedge = (
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number,
): string => {
  const p1 = polarToXY(cx, cy, r, startDeg);
  const p2 = polarToXY(cx, cy, r, endDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} Z`;
};

/** Cruise velocity (deg/s) while waiting for the server result — keeps wheel fluid on slow networks. */
const CRUISE_DEG_PER_SEC = 920;
/** Smooth ramp-up duration (ms) from stationary to cruise speed. */
const RAMP_UP_MS = 320;
/** Minimum spin duration (ms) before starting deceleration even on instant local responses. */
const MIN_CRUISE_MS = 900;

export const SpinWheelGame = ({
  config,
  senderName,
  onComplete,
  onWin,
  initialRemaining,
  onRemainingChange,
  primaryColor,
  foregroundColor,
  nextButtonLabel,
}: {
  config?: GiftChapterConfig;
  senderName?: string;
  onComplete: () => void;
  onWin: (won: WonReward) => void;
  initialRemaining?: number | null;
  onRemainingChange?: (remaining: number) => void;
  primaryColor: string;
  foregroundColor: string;
  /** Override label for final CTA button (e.g. when followed by Gift Box Picking). */
  nextButtonLabel?: string;
}) => {
  const prefersReducedMotion = useReducedMotion();
  const items = useMemo(
    () =>
      config?.miniGame?.items?.length ? config.miniGame.items : DEFAULT_MINI_GAME_ITEMS,
    [config?.miniGame?.items],
  );
  const attempts = config?.miniGame?.attempts ?? DEFAULT_ATTEMPTS;
  const isSyncing = initialRemaining === undefined;

  const [spinning, setSpinning] = useState(false);
  const [remaining, setRemaining] = useState(
    typeof initialRemaining === "number" ? initialRemaining : attempts,
  );
  const [winner, setWinner] = useState<WonReward | null>(null);
  const [winningIndex, setWinningIndex] = useState<number | null>(null);
  const [spinError, setSpinError] = useState<string | null>(null);
  const [waitingNotice, setWaitingNotice] = useState(false);

  // Sync restored server count when `/rewards` resolves, AND sync offline preview
  // attempts if the creator updates `attempts` live while previewing.
  const [adoptedRemaining, setAdoptedRemaining] = useState(initialRemaining);
  const [adoptedAttempts, setAdoptedAttempts] = useState(attempts);
  if (initialRemaining !== adoptedRemaining) {
    setAdoptedRemaining(initialRemaining);
    if (typeof initialRemaining === "number") setRemaining(initialRemaining);
    else if (initialRemaining === null) setRemaining(attempts);
  } else if (attempts !== adoptedAttempts) {
    setAdoptedAttempts(attempts);
    if (initialRemaining === null) {
      setRemaining(attempts);
    }
  }

  // Imperative DOM refs for 60fps zero-react-render rAF rotation + pointer clacker tick
  const wheelLayerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<HTMLDivElement>(null);
  const angleRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const pointerResetTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);

  const sliceAngle = 360 / items.length;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (pointerResetTimeoutRef.current !== null) {
        clearTimeout(pointerResetTimeoutRef.current);
      }
    };
  }, []);

  const applyWheelAngle = useCallback(
    (deg: number, prevDeg?: number) => {
      if (wheelLayerRef.current) {
        wheelLayerRef.current.style.transform = `rotate3d(0, 0, 1, ${deg}deg)`;
      }
      // Mechanical pointer tick whenever a slice boundary crosses 12 o'clock
      if (prevDeg !== undefined && pointerRef.current) {
        const prevSlot = Math.floor(prevDeg / sliceAngle);
        const currSlot = Math.floor(deg / sliceAngle);
        if (currSlot !== prevSlot) {
          pointerRef.current.style.transform = "translateX(-50%) rotate(-18deg)";
          if (pointerResetTimeoutRef.current !== null) {
            clearTimeout(pointerResetTimeoutRef.current);
          }
          pointerResetTimeoutRef.current = setTimeout(() => {
            if (pointerRef.current) {
              pointerRef.current.style.transform = "translateX(-50%) rotate(0deg)";
            }
          }, 65);
        }
      }
    },
    [sliceAngle],
  );

  const handleSpin = useCallback(async () => {
    if (spinning || remaining <= 0) return;

    setSpinning(true);
    setWinner(null);
    setWinningIndex(null);
    setSpinError(null);
    setWaitingNotice(false);

    const wishSlug = window.location.pathname.split("/")[2] ?? "";
    const playerId = getOrCreateWishPlayerId();

    // Shared mutable animation state read inside the single rAF loop
    let apiDone = false;
    let apiError: string | null = null;
    let apiData: SpinApiResponse | null = null;

    // Deceleration phase state (initialized ONLY once API result is received AND min cruise met)
    let phase: "cruise" | "decel" = "cruise";
    let spinStartTs = 0;
    let prevFrameTs = 0;
    let decelStartTs = 0;
    let decelStartAngle = 0;
    let decelEndAngle = 0;
    let decelDurationMs = 3000;

    // Fire server roll concurrently while wheel keeps spinning continuously
    fetch(`/api/w/${wishSlug}/spin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerId }),
    })
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as Partial<SpinApiResponse>;
        if (!res.ok || typeof data.index !== "number" || !data.item || !data.proof) {
          apiError = remapError(data.error);
          if (typeof data.remaining === "number" && mountedRef.current) {
            setRemaining(data.remaining);
            onRemainingChange?.(data.remaining);
          }
        } else {
          apiData = data as SpinApiResponse;
        }
      })
      .catch(() => {
        apiError = copy.serverErrors.network;
      })
      .finally(() => {
        apiDone = true;
      });

    const finalizeWin = (data: SpinApiResponse) => {
      if (!mountedRef.current) return;
      const won: WonReward = { item: data.item, proof: data.proof };
      setSpinning(false);
      setWaitingNotice(false);
      setWinningIndex(data.index);
      setWinner(won);
      setRemaining(data.remaining);
      onRemainingChange?.(data.remaining);
      onWin(won);
    };

    const tick = (now: number) => {
      if (!mountedRef.current) return;

      if (!spinStartTs) {
        spinStartTs = now;
        prevFrameTs = now;
      }

      const dtSec = Math.min((now - prevFrameTs) / 1000, 0.05);
      prevFrameTs = now;
      const totalElapsed = now - spinStartTs;

      if (phase === "cruise") {
        // Check if API failed -> stop cleanly without faking a prize
        if (apiDone && apiError) {
          setSpinning(false);
          setWaitingNotice(false);
          setSpinError(apiError);
          if (pointerRef.current) {
            pointerRef.current.style.transform = "translateX(-50%) rotate(0deg)";
          }
          return;
        }

        // Smooth acceleration ramp up to cruise velocity
        const rampFactor = Math.min(1, totalElapsed / RAMP_UP_MS);
        const speed = CRUISE_DEG_PER_SEC * (0.25 + 0.75 * rampFactor);
        const prevAngle = angleRef.current;
        const nextAngle = prevAngle + speed * dtSec;
        angleRef.current = nextAngle;
        applyWheelAngle(nextAngle, prevAngle);

        // Gentle cue if slow internet keeps the wheel spinning past 2.5s
        if (totalElapsed > 2500 && !apiDone) {
          setWaitingNotice(true);
        }

        // Transition to deceleration ONLY AFTER server result arrives AND minimum cruise time elapsed
        if (apiDone && apiData && totalElapsed >= MIN_CRUISE_MS) {
          setWaitingNotice(false);

          if (prefersReducedMotion) {
            const targetMod =
              ((360 - (apiData.index * sliceAngle + sliceAngle / 2)) % 360 + 360) % 360;
            const currentMod = ((nextAngle % 360) + 360) % 360;
            const delta = ((targetMod - currentMod) % 360 + 360) % 360;
            const snapped = nextAngle + delta;
            angleRef.current = snapped;
            applyWheelAngle(snapped);
            finalizeWin(apiData);
            return;
          }

          // Compute exact target slice angle with subtle natural inner-slice variance (±15%)
          const jitter = (Math.random() - 0.5) * sliceAngle * 0.3;
          const targetCenter = apiData.index * sliceAngle + sliceAngle / 2 + jitter;
          const targetMod = ((360 - targetCenter) % 360 + 360) % 360;
          const currentMod = ((nextAngle % 360) + 360) % 360;
          const delta = ((targetMod - currentMod) % 360 + 360) % 360;

          // 2 full extra turns + alignment delta; quartic ease-out matched to cruise speed
          const distance = 720 + delta;
          decelStartAngle = nextAngle;
          decelEndAngle = nextAngle + distance;
          decelDurationMs = Math.max(2200, Math.min(3600, (4 * distance * 1000) / CRUISE_DEG_PER_SEC));
          decelStartTs = now;
          phase = "decel";
        }

        rafRef.current = requestAnimationFrame(tick);
        return;
      }

      // Phase: Smooth quartic ease-out deceleration to exact landing angle
      const decelElapsed = now - decelStartTs;
      const t = Math.min(1, decelElapsed / decelDurationMs);
      const eased = 1 - Math.pow(1 - t, 4);
      const prevAngle = angleRef.current;
      const nextAngle = decelStartAngle + (decelEndAngle - decelStartAngle) * eased;
      angleRef.current = nextAngle;
      applyWheelAngle(nextAngle, prevAngle);

      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        angleRef.current = decelEndAngle;
        applyWheelAngle(decelEndAngle);
        if (pointerRef.current) {
          pointerRef.current.style.transform = "translateX(-50%) rotate(0deg)";
        }
        if (apiData) {
          finalizeWin(apiData);
        } else {
          setSpinning(false);
        }
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [applyWheelAngle, onRemainingChange, onWin, prefersReducedMotion, remaining, sliceAngle, spinning]);

  const wishSlug =
    typeof window !== "undefined" ? window.location.pathname.split("/")[2] ?? "" : "";

  const center = 180;
  const radius = 152;

  return (
    <motion.div
      className="flex flex-col items-center px-2 py-4 sm:py-6"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
    >
      {/* Remaining chances badge */}
      <div
        className="mb-4 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold shadow-sm sm:text-sm"
        style={{
          borderColor: `${primaryColor}35`,
          background: `${primaryColor}12`,
          color: primaryColor,
        }}
      >
        <Clover className="h-4 w-4" aria-hidden />
        <span>
          {remaining > 0
            ? interpolate(
                remaining === 1
                  ? copy.chapters.gift.chanceLeftOne
                  : copy.chapters.gift.chanceLeftMany,
                { count: remaining },
              )
            : copy.chapters.gift.noChancesLeft}
        </span>
      </div>

      {/* Wheel stage */}
      <div className="relative my-2 flex items-center justify-center">
        {/* Outer soft ambient glow — static layer */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -m-4 rounded-full blur-2xl"
          style={{
            background: `radial-gradient(circle, ${primaryColor}26 0%, transparent 68%)`,
          }}
        />

        {/* Top mechanical pointer clacker */}
        <div
          ref={pointerRef}
          aria-hidden
          className="pointer-events-none absolute -top-3.5 left-1/2 z-30 origin-top transition-transform duration-75"
          style={{
            transform: "translateX(-50%) rotate(0deg)",
            filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.28))",
          }}
        >
          <svg width="34" height="42" viewBox="0 0 34 42">
            <path
              d="M17 40 L4 11 C2 6 6 2 17 2 C28 2 32 6 30 11 Z"
              fill={primaryColor}
              stroke="#FFFFFF"
              strokeWidth="2.5"
            />
            <circle cx="17" cy="11" r="4.5" fill="#FFFFFF" />
          </svg>
        </div>

        {/* Stationary glossy rim bezel */}
        <div
          className="relative flex h-[284px] w-[284px] items-center justify-center rounded-full p-2.5 sm:h-[340px] sm:w-[340px] sm:p-3"
          style={{
            background: `conic-gradient(from 0deg, ${primaryColor}, #FFD166, ${primaryColor}cc, #FFD166, ${primaryColor})`,
            boxShadow: `0 18px 42px -10px ${primaryColor}55, inset 0 2px 6px rgba(255,255,255,0.6)`,
          }}
        >
          {/* Inner crisp border container */}
          <div className="relative h-full w-full overflow-hidden rounded-full bg-white shadow-inner">
            {/* Rotating GPU-composited wheel layer (updated purely via rAF) */}
            <div
              ref={wheelLayerRef}
              className="h-full w-full will-change-transform"
              style={{ transform: "rotate3d(0, 0, 1, 0deg)" }}
            >
              <svg viewBox="0 0 360 360" className="h-full w-full select-none">
                {items.map((item, idx) => {
                  const startDeg = idx * sliceAngle - 90;
                  const endDeg = (idx + 1) * sliceAngle - 90;
                  const midDeg = startDeg + sliceAngle / 2;
                  const fill = SLICE_PALETTE[idx % SLICE_PALETTE.length];
                  const isWinnerSlice = !spinning && winningIndex === idx;
                  const emojiPos = polarToXY(center, center, radius * 0.72, midDeg);
                  const textPos = polarToXY(center, center, radius * 0.45, midDeg);
                  const maxChars = items.length >= 7 ? 8 : 11;
                  const displayLabel =
                    item.label.length > maxChars
                      ? `${item.label.slice(0, maxChars - 1)}…`
                      : item.label;

                  return (
                    <g key={item.id}>
                      <path
                        d={describeWedge(center, center, radius + 24, startDeg, endDeg)}
                        fill={fill}
                        stroke="rgba(255,255,255,0.88)"
                        strokeWidth="2.5"
                        opacity={
                          winningIndex !== null && !spinning && !isWinnerSlice ? 0.72 : 1
                        }
                      />
                      {/* Emoji near rim */}
                      <text
                        x={emojiPos.x}
                        y={emojiPos.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize={items.length >= 7 ? 20 : 24}
                        transform={`rotate(${midDeg + 90}, ${emojiPos.x}, ${emojiPos.y})`}
                      >
                        {item.emoji}
                      </text>
                      {/* Readable label along spoke */}
                      <text
                        x={textPos.x}
                        y={textPos.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#FFFFFF"
                        fontWeight="700"
                        fontSize={items.length >= 7 ? 10 : 11.5}
                        style={{ textShadow: "0 1px 2px rgba(0,0,0,0.4)" }}
                        transform={`rotate(${midDeg + 90}, ${textPos.x}, ${textPos.y})`}
                      >
                        {displayLabel}
                      </text>
                    </g>
                  );
                })}
                {/* Lightweight perimeter brass studs (no expensive per-node SVG filters) */}
                {items.map((_, idx) => {
                  const deg = idx * sliceAngle - 90;
                  const stud = polarToXY(center, center, radius + 14, deg);
                  return (
                    <circle
                      key={`stud-${idx}`}
                      cx={stud.x}
                      cy={stud.y}
                      r={4}
                      fill="#FFF8DC"
                      stroke="rgba(0,0,0,0.22)"
                      strokeWidth="1"
                    />
                  );
                })}
              </svg>
            </div>

            {/* Center stationary medallion hub — interactive quick-spin trigger */}
            <button
              type="button"
              onClick={handleSpin}
              disabled={spinning || remaining <= 0 || isSyncing}
              aria-label={copy.chapters.gift.spin}
              className="absolute top-1/2 left-1/2 z-20 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-white text-xs font-extrabold text-white shadow-xl transition-transform active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 sm:h-20 sm:w-20 sm:text-sm"
              style={{
                background: `linear-gradient(145deg, ${primaryColor}, color-mix(in srgb, ${primaryColor} 70%, black))`,
                boxShadow: `0 6px 20px ${primaryColor}65, inset 0 2px 4px rgba(255,255,255,0.45)`,
              }}
            >
              {spinning ? (
                <RotateCw className="h-5 w-5 animate-spin" aria-hidden />
              ) : (
                copy.chapters.gift.spin
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Subtle status cue if slow connection keeps the wheel cruising longer */}
      {waitingNotice && spinning && (
        <p
          className="mt-2 animate-pulse text-xs font-medium"
          style={{ color: foregroundColor, opacity: 0.65 }}
        >
          {copy.chapters.gift.spinning}
        </p>
      )}

      {/* Primary accessible action controls */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {remaining > 0 && (
          <motion.button
            type="button"
            onClick={handleSpin}
            disabled={spinning || isSyncing}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-full px-8 py-3 text-sm font-bold text-white shadow-lg transition-opacity disabled:cursor-not-allowed disabled:opacity-60 sm:text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[color:var(--btn-ring)]"
            style={
              {
                background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)`,
                boxShadow: `0 8px 24px ${primaryColor}40`,
                "--btn-ring": primaryColor,
              } as CSSProperties
            }
            whileHover={spinning ? undefined : { scale: 1.04 }}
            whileTap={spinning ? undefined : { scale: 0.96 }}
          >
            <RotateCw
              className={`h-4 w-4 ${spinning ? "animate-spin" : ""}`}
              aria-hidden
            />
            {spinning ? copy.chapters.gift.spinning : copy.chapters.gift.spinBig}
          </motion.button>
        )}

        {remaining === 0 && !spinning && (
          <motion.button
            type="button"
            onClick={onComplete}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-full px-8 py-3 text-sm font-bold text-white shadow-lg sm:text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[color:var(--btn-ring)]"
            style={
              {
                background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)`,
                boxShadow: `0 8px 24px ${primaryColor}45`,
                "--btn-ring": primaryColor,
              } as CSSProperties
            }
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
          >
            {nextButtonLabel ?? copy.chapters.gift.seeRewards}
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden />
          </motion.button>
        )}
      </div>

      {/* Spin API error banner */}
      {spinError && (
        <p className="mt-3 rounded-lg bg-red-500/10 px-4 py-2 text-center text-xs font-medium text-red-600">
          {spinError}
        </p>
      )}

      {/* Result showcase card — rendered ONLY at exact stop frame */}
      <AnimatePresence mode="wait">
        {winner && !spinning && (
          <motion.div
            key={winner.proof.verifyToken}
            className="relative mt-5 w-full max-w-sm rounded-2xl border p-4 text-center backdrop-blur-md"
            style={{
              borderColor: `${primaryColor}40`,
              background: `linear-gradient(155deg, rgba(255,255,255,0.85), ${primaryColor}14)`,
              boxShadow: `0 12px 30px -10px ${primaryColor}35`,
            }}
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 240, damping: 18 }}
          >
            <WinConfetti />
            <div className="mb-1 inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-3 py-0.5 text-[11px] font-bold text-amber-700">
              <Sparkles className="h-3 w-3" aria-hidden />
              {copy.chapters.gift.youWon}
            </div>
            <div className="my-1 text-4xl">{winner.item.emoji}</div>
            <p className="text-base font-bold" style={{ color: foregroundColor }}>
              {winner.item.label}
            </p>
            {winner.item.description && (
              <p
                className="mt-0.5 text-xs"
                style={{ color: foregroundColor, opacity: 0.7 }}
              >
                {winner.item.description}
              </p>
            )}
            <button
              type="button"
              onClick={() =>
                downloadRewardTicketPng({
                  item: winner.item,
                  proof: winner.proof,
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
          </motion.div>
        )}
      </AnimatePresence>

      {/* Prize legend chips — helpful when wedges have many items */}
      <div className="mt-6 w-full max-w-md rounded-2xl border p-3.5 backdrop-blur-sm" style={{ borderColor: `${primaryColor}20`, background: "rgba(255,255,255,0.45)" }}>
        <p
          className="mb-2 text-center text-[11px] font-bold uppercase tracking-wider"
          style={{ color: foregroundColor, opacity: 0.65 }}
        >
          {copy.chapters.gift.prizesListLabel}
        </p>
        <div className="flex flex-wrap justify-center gap-1.5">
          {items.map((item, idx) => (
            <span
              key={item.id}
              className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium"
              style={{
                borderColor:
                  !spinning && winningIndex === idx
                    ? primaryColor
                    : `${foregroundColor}18`,
                background:
                  !spinning && winningIndex === idx
                    ? `${primaryColor}18`
                    : "rgba(255,255,255,0.65)",
                color: foregroundColor,
              }}
            >
              <span>{item.emoji}</span>
              <span>{item.label}</span>
              <span className="opacity-50">· {item.probability}%</span>
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { GripHorizontal, Heart, Play, RotateCcw, Sparkles, Timer } from "lucide-react";
import { copy, interpolate } from "@/config/copy";

interface HeartCatchGameProps {
  heartsToCatch: number;
  timeLimitSeconds: number;
  spawnIntervalMs?: number;
  onComplete: () => void;
  primaryColor: string;
  foregroundColor: string;
}

interface HeartEntity {
  id: number;
  /** Base horizontal coordinate (% of playfield width). */
  baseXPct: number;
  /** Current horizontal coordinate including gentle sine sway (%). */
  xPct: number;
  /** Vertical coordinate (% of playfield height, -10 -> 105). */
  yPct: number;
  speedPctPerSec: number;
  swayAmp: number;
  swayPhase: number;
  emoji: string;
}

interface CatchBurst {
  id: number;
  xPct: number;
  combo: number;
}

type Phase = "intro" | "playing" | "validating" | "success" | "failed";

const DEFAULT_SPAWN_INTERVAL_MS = 780;
const HEART_EMOJIS = ["❤️", "💖", "💗", "💕"] as const;
const BAR_WIDTH_PCT = 26;
const BAR_HALF_WIDTH_PCT = BAR_WIDTH_PCT / 2;
const CATCH_ZONE_TOP_PCT = 81;
const CATCH_ZONE_BOTTOM_PCT = 94;

const clampBarX = (pct: number) =>
  Math.max(BAR_HALF_WIDTH_PCT, Math.min(100 - BAR_HALF_WIDTH_PCT, pct));

const createRandomHeart = (id: number): HeartEntity => {
  const baseXPct = 10 + Math.random() * 80;
  return {
    id,
    baseXPct,
    xPct: baseXPct,
    yPct: -8,
    speedPctPerSec: 28 + Math.random() * 10,
    swayAmp: 2.2 + Math.random() * 3,
    swayPhase: Math.random() * Math.PI * 2,
    emoji: HEART_EMOJIS[id % HEART_EMOJIS.length],
  };
};

/**
 * Heart-catch arcade gate (Wave 2.3/2.4 upgrade):
 *
 * Recipients slide the glowing catcher bar at the bottom of the arena (drag
 * anywhere on the playfield, touch, mouse, or arrow keys) to catch falling
 * hearts—no tapping individual hearts. Validated server-side on completion.
 */
export const HeartCatchGame = ({
  heartsToCatch,
  timeLimitSeconds,
  spawnIntervalMs = DEFAULT_SPAWN_INTERVAL_MS,
  onComplete,
  primaryColor,
  foregroundColor,
}: HeartCatchGameProps) => {
  const [phase, setPhase] = useState<Phase>("intro");
  const [caught, setCaught] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(timeLimitSeconds);
  const [hasMovedBar, setHasMovedBar] = useState(false);
  const [renderHearts, setRenderHearts] = useState<HeartEntity[]>([]);
  const [bursts, setBursts] = useState<CatchBurst[]>([]);
  const [catchPulse, setCatchPulse] = useState(0);

  const arenaRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  // Imperative simulation refs for 60fps gameplay without timer/re-render drift
  const heartsRef = useRef<HeartEntity[]>([]);
  const barXRef = useRef(50);
  const barTiltRef = useRef(0);
  const draggingRef = useRef(false);
  const nextHeartIdRef = useRef(0);
  const nextBurstIdRef = useRef(0);
  const startedAtRef = useRef(0);
  const caughtRef = useRef(0);
  const comboRef = useRef(0);
  const phaseRef = useRef<Phase>("intro");
  const rafRef = useRef<number | null>(null);
  const heldKeysRef = useRef<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  });

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const syncBarVisual = useCallback((xPct: number, tiltDeg: number) => {
    if (barRef.current) {
      barRef.current.style.left = `${xPct}%`;
      barRef.current.style.transform = `translate3d(-50%, 0, 0) rotate(${tiltDeg.toFixed(1)}deg)`;
    }
    if (glowRef.current) {
      glowRef.current.style.left = `${xPct}%`;
    }
  }, []);

  const spawnOneHeart = useCallback(() => {
    const entity = createRandomHeart(nextHeartIdRef.current++);
    heartsRef.current.push(entity);
    setRenderHearts([...heartsRef.current]);
  }, []);

  const startGame = useCallback(() => {
    heartsRef.current = [];
    barXRef.current = 50;
    barTiltRef.current = 0;
    caughtRef.current = 0;
    comboRef.current = 0;
    draggingRef.current = false;

    setCaught(0);
    setCombo(0);
    setTimeLeft(timeLimitSeconds);
    setRenderHearts([]);
    setBursts([]);
    setHasMovedBar(false);
    startedAtRef.current = Date.now();
    phaseRef.current = "playing";
    setPhase("playing");
    syncBarVisual(50, 0);
  }, [syncBarVisual, timeLimitSeconds]);

  const validateWin = useCallback(async () => {
    phaseRef.current = "validating";
    setPhase("validating");
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const elapsedMs = Date.now() - startedAtRef.current;
    try {
      const slug = window.location.pathname.split("/")[2] ?? "";
      const res = await fetch(`/api/w/${slug}/challenge`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "heart-catch",
          caught: caughtRef.current,
          elapsedMs,
        }),
      });
      const data = (await res.json()) as { ok?: boolean };
      if (res.ok && data.ok) {
        phaseRef.current = "success";
        setPhase("success");
        heartsRef.current = [];
        setRenderHearts([]);
        setTimeout(onComplete, 900);
      } else {
        phaseRef.current = "failed";
        setPhase("failed");
        heartsRef.current = [];
        setRenderHearts([]);
      }
    } catch {
      phaseRef.current = "failed";
      setPhase("failed");
      heartsRef.current = [];
      setRenderHearts([]);
    }
  }, [onComplete]);

  // Spawn timer while playing (immediate first heart + regular interval)
  useEffect(() => {
    if (phase !== "playing") return;
    const firstSpawn = setTimeout(() => {
      if (phaseRef.current === "playing") spawnOneHeart();
    }, 150);
    const interval = setInterval(() => {
      if (phaseRef.current === "playing") spawnOneHeart();
    }, spawnIntervalMs);
    return () => {
      clearTimeout(firstSpawn);
      clearInterval(interval);
    };
  }, [phase, spawnIntervalMs, spawnOneHeart]);

  // Countdown timer while playing
  useEffect(() => {
    if (phase !== "playing") return;
    const tick = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (phaseRef.current === "playing") {
            phaseRef.current = "failed";
            setPhase("failed");
            heartsRef.current = [];
            setRenderHearts([]);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(tick);
  }, [phase]);

  // Main 60fps physics, sway, keyboard bar movement & collision loop
  useEffect(() => {
    if (phase !== "playing") return;
    syncBarVisual(barXRef.current, 0);

    let lastTs = 0;
    const step = (now: number) => {
      if (phaseRef.current !== "playing") return;
      if (!lastTs) lastTs = now;
      const dtSec = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      // Keyboard movement support
      const keys = heldKeysRef.current;
      if (keys.left || keys.right) {
        const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
        const nextBarX = clampBarX(barXRef.current + dir * 75 * dtSec);
        barTiltRef.current = dir * 6;
        barXRef.current = nextBarX;
      } else {
        barTiltRef.current *= 0.85;
      }
      syncBarVisual(barXRef.current, barTiltRef.current);

      let listChanged = false;
      const nextHearts: HeartEntity[] = [];

      for (const h of heartsRef.current) {
        const nextY = h.yPct + h.speedPctPerSec * dtSec;
        const nextX = Math.max(
          7,
          Math.min(93, h.baseXPct + Math.sin(nextY * 0.09 + h.swayPhase) * h.swayAmp),
        );

        // Collision test against the bottom catcher bar
        const inVerticalZone =
          nextY >= CATCH_ZONE_TOP_PCT && nextY <= CATCH_ZONE_BOTTOM_PCT;
        const inHorizontalZone =
          Math.abs(nextX - barXRef.current) <= BAR_HALF_WIDTH_PCT + 4.5;

        if (inVerticalZone && inHorizontalZone) {
          listChanged = true;
          const nextCaught = caughtRef.current + 1;
          const nextCombo = comboRef.current + 1;
          caughtRef.current = nextCaught;
          comboRef.current = nextCombo;
          setCaught(nextCaught);
          setCombo(nextCombo);
          setCatchPulse((p) => p + 1);

          const burstId = nextBurstIdRef.current++;
          setBursts((prev) => [
            ...prev.slice(-4),
            { id: burstId, xPct: nextX, combo: nextCombo },
          ]);

          if (nextCaught >= heartsToCatch) {
            heartsRef.current = [];
            setRenderHearts([]);
            void validateWin();
            return;
          }
          continue;
        }

        // Missed heart fell past the bottom edge
        if (nextY > 104) {
          listChanged = true;
          if (comboRef.current !== 0) {
            comboRef.current = 0;
            setCombo(0);
          }
          continue;
        }

        h.yPct = nextY;
        h.xPct = nextX;

        const el = document.getElementById(`hc-heart-${h.id}`);
        if (el) {
          el.style.left = `${nextX}%`;
          el.style.top = `${nextY}%`;
        }
        nextHearts.push(h);
      }

      heartsRef.current = nextHearts;
      if (listChanged) {
        setRenderHearts(nextHearts);
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [heartsToCatch, phase, syncBarVisual, validateWin]);

  // Arrow-key movement listeners while playing
  useEffect(() => {
    if (phase !== "playing") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        heldKeysRef.current.left = true;
        setHasMovedBar(true);
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        heldKeysRef.current.right = true;
        setHasMovedBar(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        heldKeysRef.current.left = false;
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        heldKeysRef.current.right = false;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      heldKeysRef.current = { left: false, right: false };
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [phase]);

  const moveBarFromClientX = useCallback(
    (clientX: number) => {
      const rect = arenaRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0) return;
      const rawPct = ((clientX - rect.left) / rect.width) * 100;
      const nextX = clampBarX(rawPct);
      const delta = nextX - barXRef.current;
      barTiltRef.current = Math.max(-8, Math.min(8, delta * 1.4));
      barXRef.current = nextX;
      syncBarVisual(nextX, barTiltRef.current);
      if (!hasMovedBar) setHasMovedBar(true);
    },
    [hasMovedBar, syncBarVisual],
  );

  const introCopy = interpolate(copy.challenges.heartCatch.intro, {
    hearts: heartsToCatch,
    seconds: timeLimitSeconds,
  });
  const progressPct = Math.min(100, Math.round((caught / heartsToCatch) * 100));
  const timerUrgent = phase === "playing" && timeLeft <= 3;

  return (
    <div className="mt-5 flex w-full max-w-md flex-col items-center px-2 sm:px-4">
      {/* ── Arcade HUD ───────────────────────────────────── */}
      <div
        className="mb-3 w-full overflow-hidden rounded-2xl border p-3 shadow-xs backdrop-blur-sm"
        style={{
          borderColor: `${primaryColor}30`,
          background: `linear-gradient(135deg, rgba(255,255,255,0.82), ${primaryColor}12)`,
          color: foregroundColor,
        }}
      >
        <div className="flex items-center justify-between gap-2 text-xs font-bold sm:text-sm">
          <span className="inline-flex items-center gap-1.5">
            <Heart
              className="h-4 w-4 fill-current"
              style={{ color: primaryColor }}
              aria-hidden="true"
            />
            <span>
              {interpolate(copy.challenges.heartCatch.progress, {
                caught,
                hearts: heartsToCatch,
              })}
            </span>
          </span>

          {combo >= 2 && phase === "playing" && (
            <motion.span
              key={combo}
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="inline-flex items-center gap-1 rounded-full bg-amber-400/25 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-700"
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              x{combo}
            </motion.span>
          )}

          {phase !== "intro" && (
            <span
              aria-live="polite"
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                timerUrgent ? "animate-pulse bg-red-500/15 text-red-600" : ""
              }`}
              style={!timerUrgent ? { backgroundColor: `${primaryColor}14`, color: primaryColor } : undefined}
            >
              <Timer className="h-3.5 w-3.5" aria-hidden="true" />
              {interpolate(copy.challenges.heartCatch.timeLeft, { seconds: timeLeft })}
            </span>
          )}
        </div>

        {/* Live goal progress meter */}
        <div
          className="mt-2 h-2 w-full overflow-hidden rounded-full"
          style={{ backgroundColor: `${primaryColor}18` }}
        >
          <motion.div
            className="h-full rounded-full"
            style={{
              background: `linear-gradient(90deg, ${primaryColor}, #FF80AB)`,
            }}
            animate={{ width: `${progressPct}%` }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
          />
        </div>
      </div>

      {/* ── Intro Card ───────────────────────────────────── */}
      {phase === "intro" && (
        <motion.div
          className="flex w-full flex-col items-center gap-4 rounded-3xl border p-6 text-center shadow-sm backdrop-blur-sm"
          style={{
            borderColor: `${primaryColor}28`,
            background: `linear-gradient(160deg, rgba(255,255,255,0.85), ${primaryColor}10)`,
          }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-2 text-4xl" aria-hidden="true">
            <span>💖</span>
          </div>
          <div className="space-y-1.5">
            <p className="text-sm font-semibold sm:text-base" style={{ color: foregroundColor }}>
              {introCopy}
            </p>
            <p className="text-xs" style={{ color: foregroundColor, opacity: 0.68 }}>
              {copy.challenges.heartCatch.dragHint}
            </p>
          </div>
          <motion.button
            type="button"
            onClick={startGame}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-full px-9 py-3 text-sm font-bold text-white shadow-lg"
            style={{
              background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)`,
              boxShadow: `0 6px 20px ${primaryColor}40`,
            }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            {copy.challenges.heartCatch.start}
          </motion.button>
        </motion.div>
      )}

      {/* ── Failed / Retry Card ──────────────────────────── */}
      {phase === "failed" && (
        <motion.div
          className="flex w-full flex-col items-center gap-4 rounded-3xl border border-red-300/60 bg-white/80 p-6 text-center shadow-sm backdrop-blur-sm"
          role="status"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <p className="text-sm font-semibold text-red-500">
            {copy.challenges.heartCatch.timeUp}
          </p>
          <motion.button
            type="button"
            onClick={startGame}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-full px-8 py-3 text-sm font-bold text-white shadow-lg"
            style={{
              background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)`,
              boxShadow: `0 6px 20px ${primaryColor}40`,
            }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {copy.challenges.heartCatch.start}
          </motion.button>
        </motion.div>
      )}

      {phase === "success" && (
        <motion.p
          className="mb-2 text-center text-base font-bold text-emerald-600"
          role="status"
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          {copy.challenges.heartCatch.success}
        </motion.p>
      )}

      {phase === "validating" && (
        <p className="mb-2 text-center text-xs font-medium" style={{ color: foregroundColor, opacity: 0.65 }}>
          {copy.challenges.checking}
        </p>
      )}

      {/* ── Interactive Catcher Arena ────────────────────── */}
      {(phase === "playing" || phase === "validating" || phase === "success") && (
        <div
          ref={arenaRef}
          role="application"
          aria-label={introCopy}
          onPointerDown={(e) => {
            if (phase !== "playing") return;
            draggingRef.current = true;
            e.currentTarget.setPointerCapture?.(e.pointerId);
            moveBarFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (phase !== "playing" || !draggingRef.current) return;
            moveBarFromClientX(e.clientX);
          }}
          onPointerUp={() => {
            draggingRef.current = false;
          }}
          onPointerCancel={() => {
            draggingRef.current = false;
          }}
          className="relative h-[340px] w-full cursor-ew-resize select-none overflow-hidden rounded-3xl border-2 shadow-inner sm:h-[380px]"
          style={{
            borderColor: `${primaryColor}35`,
            background: `radial-gradient(circle at 50% 25%, rgba(255,255,255,0.9) 0%, ${primaryColor}10 65%, ${primaryColor}20 100%)`,
            touchAction: "none",
          }}
        >
          {/* Ambient vertical spotlight beneath the catcher bar */}
          <div
            ref={glowRef}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 top-1/3 w-28 -translate-x-1/2 blur-xl transition-[left] duration-75"
            style={{
              left: "50%",
              background: `linear-gradient(to top, ${primaryColor}32, transparent)`,
            }}
          />

          {/* Subtle bottom rail guide */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[22px] left-5 right-5 h-1 rounded-full"
            style={{ backgroundColor: `${primaryColor}20` }}
          />

          {/* Drag prompt fading out once user interacts */}
          <AnimatePresence>
            {phase === "playing" && !hasMovedBar && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="pointer-events-none absolute bottom-16 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/90 px-3.5 py-1 text-[11px] font-semibold shadow-sm backdrop-blur-sm"
                style={{ color: primaryColor }}
              >
                {copy.challenges.heartCatch.dragHint}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Falling hearts (non-clickable — must be caught by the bar!) */}
          {renderHearts.map((heart) => (
            <div
              key={heart.id}
              id={`hc-heart-${heart.id}`}
              data-testid="falling-heart"
              aria-hidden="true"
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-3xl drop-shadow-sm sm:text-4xl"
              style={{
                left: `${heart.xPct}%`,
                top: `${heart.yPct}%`,
                willChange: "left, top",
              }}
            >
              {heart.emoji}
            </div>
          ))}

          {/* Floating +1 catch burst popups */}
          <AnimatePresence>
            {bursts.map((burst) => (
              <motion.div
                key={burst.id}
                aria-hidden="true"
                className="pointer-events-none absolute -translate-x-1/2 font-extrabold"
                style={{
                  left: `${burst.xPct}%`,
                  bottom: "54px",
                  color: primaryColor,
                }}
                initial={{ opacity: 1, y: 0, scale: 0.75 }}
                animate={{ opacity: 0, y: -36, scale: 1.25 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: "easeOut" }}
              >
                <span className="text-sm drop-shadow-xs">
                  +1 {burst.combo >= 2 ? "✨" : "❤️"}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Draggable Catcher Bar / Glow Tray */}
          <div
            ref={barRef}
            role="slider"
            tabIndex={0}
            aria-label={copy.challenges.heartCatch.dragHint}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={50}
            data-testid="catcher-bar"
            className="absolute bottom-3.5 -translate-x-1/2 touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            style={{
              left: "50%",
              width: `${BAR_WIDTH_PCT}%`,
              minWidth: "74px",
              willChange: "left, transform",
            }}
          >
            <motion.div
              key={catchPulse}
              initial={catchPulse > 0 ? { scaleX: 1.14, scaleY: 0.86 } : false}
              animate={{ scaleX: 1, scaleY: 1 }}
              transition={{ type: "spring", stiffness: 520, damping: 20 }}
              className="relative flex h-8 w-full items-center justify-between rounded-full border-2 border-white/85 px-2.5 shadow-lg"
              style={{
                background: `linear-gradient(135deg, ${primaryColor}, #FF80AB)`,
                boxShadow: `0 6px 18px ${primaryColor}55, inset 0 2px 3px rgba(255,255,255,0.45)`,
              }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-white/70" aria-hidden="true" />
              <GripHorizontal className="h-4 w-4 text-white drop-shadow-xs" aria-hidden="true" />
              <span className="h-1.5 w-1.5 rounded-full bg-white/70" aria-hidden="true" />
            </motion.div>
          </div>
        </div>
      )}
    </div>
  );
};

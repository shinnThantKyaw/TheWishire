"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";

import { copy } from "@/config/copy";
import { GifOpacityControl } from "./gif-opacity-control";

interface MusicPlayerProps {
  src: string;
  /** Start playing only after this becomes true (e.g. after intro phase). */
  startPlaying?: boolean;
  /** Shift button up when bottom navigation bar is visible. */
  hasBottomNav?: boolean;
  /**
   * Show the violin mascot above the toggle. Off when a character GIF
   * overlay is configured — two mascots in the corner would clash.
   */
  showMascot?: boolean;
  /** Controlled opacity (0..1) for the default mascot GIF. */
  mascotOpacity?: number;
  onMascotOpacityChange?: (next: number) => void;
  /** Notify parent when playback toggles so an external character GIF can reflect playing state. */
  onPlayingChange?: (playing: boolean) => void;
}

/**
 * MusicPlayer — background audio with a floating toggle button.
 *
 * Waits for `startPlaying` to be true before attempting playback.
 * Loops continuously. Small toggle in bottom-right corner.
 */
export const MusicPlayer = ({
  src,
  startPlaying = true,
  hasBottomNav = false,
  showMascot = true,
  mascotOpacity,
  onMascotOpacityChange,
  onPlayingChange,
}: MusicPlayerProps) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [localOpacity, setLocalOpacity] = useState(0.9);
  const hasStartedRef = useRef(false);

  const effectiveOpacity = mascotOpacity ?? localOpacity;
  const handleOpacityChange = onMascotOpacityChange ?? setLocalOpacity;
  const hideMascot = Math.round(effectiveOpacity * 100) === 0;

  useEffect(() => {
    onPlayingChange?.(isPlaying);
  }, [isPlaying, onPlayingChange]);

  // Start playback when startPlaying becomes true
  useEffect(() => {
    if (!startPlaying || hasStartedRef.current) return;

    const audio = audioRef.current;
    if (!audio) return;

    // Small delay to let the phase transition complete
    const timer = setTimeout(() => {
      audio.volume = 0.4;
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          hasStartedRef.current = true;
        })
        .catch(() => {
          // Autoplay blocked — try on next interaction
          const tryPlay = () => {
            if (hasStartedRef.current) return;
            audio
              .play()
              .then(() => {
                setIsPlaying(true);
                hasStartedRef.current = true;
              })
              .catch(() => {});
          };
          document.addEventListener("click", tryPlay, { once: true });
          document.addEventListener("touchstart", tryPlay, { once: true });
        });
    }, 500);

    return () => clearTimeout(timer);
  }, [startPlaying]);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    }
  }, [isPlaying]);

  return (
    <>
      <audio ref={audioRef} src={src} loop preload="auto" />

      <AnimatePresence>
        {startPlaying && hasStartedRef.current && (
          <motion.div
            className={`fixed right-4 sm:right-6 z-40 flex flex-col items-center gap-1 ${hasBottomNav ? "bottom-20" : "bottom-4 sm:bottom-6"}`}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
          >
            {showMascot && (
              <div className="flex flex-col items-center">
                {!hideMascot && (
                  <img
                    src="/gifs/dudu-playing-violin.gif"
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    style={{ opacity: effectiveOpacity }}
                    className="pointer-events-none h-14 w-14 select-none object-contain transition-opacity duration-200 sm:h-20 sm:w-20"
                  />
                )}
                <GifOpacityControl
                  opacity={effectiveOpacity}
                  onChange={handleOpacityChange}
                  align="right"
                />
              </div>
            )}
            <motion.button
              onClick={toggle}
              className="flex h-12 w-12 items-center justify-center rounded-full shadow-lg backdrop-blur-sm"
              style={{
                backgroundColor: "rgba(255,255,255,0.85)",
                border: "1px solid rgba(233,30,99,0.2)",
              }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              aria-label={isPlaying ? copy.music.mute : copy.music.play}
            >
              {isPlaying ? (
                <motion.span
                  className="text-xl"
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  🎵
                </motion.span>
              ) : (
                <span className="text-xl opacity-50">🔇</span>
              )}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

"use client";

import { motion, useReducedMotion } from "motion/react";

const CONFETTI_COLORS = [
  "#FF6B9D",
  "#FFD166",
  "#2EC4B6",
  "#845EC2",
  "#FF8066",
  "#4D96FF",
];

/** Lightweight radial confetti burst mounted around a reward showcase card. */
export const WinConfetti = ({ count = 24 }: { count?: number }) => {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) return null;

  return (
    <div
      className="pointer-events-none absolute -inset-8 overflow-visible"
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const radius = 48 + (i % 4) * 18;
        return (
          <motion.span
            key={i}
            className="absolute left-1/2 top-1/2 block rounded-[1px]"
            style={{
              width: 5 + (i % 3) * 2,
              height: 7 + (i % 3) * 2,
              backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
            }}
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.9 }}
            animate={{
              x: Math.cos(angle) * radius,
              y: Math.sin(angle) * radius + 16,
              opacity: [1, 1, 0],
              rotate: 280 + (i % 3) * 90,
              scale: [1, 1, 0.5],
            }}
            transition={{ duration: 1.25, ease: "easeOut" }}
          />
        );
      })}
    </div>
  );
};

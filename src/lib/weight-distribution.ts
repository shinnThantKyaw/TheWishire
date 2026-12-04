/**
 * Pure helpers for editing spin-wheel prize weights in the builder.
 *
 * The recipient-facing draw (`pickWeightedIndex`) only cares about
 * relative weights, but percentages are easier to reason about: the UI
 * keeps every prize list summing to exactly 100. These helpers are
 * React-free so the rounding bookkeeping stays unit-testable.
 */

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

/**
 * Scale arbitrary positive weights so they sum to exactly 100, with
 * every entry at least 1. Uses the largest-remainder method so rounded
 * integers still add up to 100.
 */
export const normalizeWeights = (weights: readonly number[]): number[] => {
  const count = weights.length;
  if (count === 0) return [];
  if (count === 1) return [100];

  const safe = weights.map((w) => (Number.isFinite(w) && w > 0 ? w : 1));
  const total = safe.reduce((sum, w) => sum + w, 0);
  const parts = safe.map((w) => (w / total) * 100);
  const result = parts.map((p) => Math.max(1, Math.floor(p)));

  let diff = 100 - result.reduce((sum, w) => sum + w, 0);

  // Give leftover points to the largest fractional parts.
  const order = parts
    .map((p, i) => ({ i, frac: p - Math.floor(p) }))
    .sort((a, b) => b.frac - a.frac);

  let cursor = 0;
  while (diff > 0 && order.length > 0) {
    result[order[cursor % order.length].i] += 1;
    cursor += 1;
    diff -= 1;
  }

  // The min-1 floor can overshoot 100; take points back from the largest.
  while (diff < 0) {
    let largest = -1;
    for (let i = 0; i < result.length; i++) {
      if (result[i] > 1 && (largest === -1 || result[i] > result[largest])) {
        largest = i;
      }
    }
    if (largest === -1) break;
    result[largest] -= 1;
    diff += 1;
  }

  return result;
};

/**
 * Set one weight and redistribute the others proportionally so the set
 * still sums to 100. The edited value is clamped to leave at least 1 for
 * every other item.
 */
export const rebalanceWeights = (
  weights: readonly number[],
  changedIndex: number,
  nextValue: number,
): number[] => {
  const count = weights.length;
  if (count === 0) return [];
  if (count === 1) return [100];

  const max = 100 - (count - 1);
  const value = clamp(Math.round(nextValue), 1, max);

  const others = weights.map((w, i) =>
    i === changedIndex ? 0 : Number.isFinite(w) && w > 0 ? w : 1,
  );
  const otherTotal = others.reduce((sum, w) => sum + w, 0);
  const remaining = 100 - value;

  const parts = others.map((w) => (w / otherTotal) * remaining);
  const result = parts.map((p) => Math.max(1, Math.floor(p)));
  result[changedIndex] = value;

  let diff = 100 - result.reduce((sum, w) => sum + w, 0);

  const order = parts
    .map((p, i) => ({ i, frac: p - Math.floor(p) }))
    .filter(({ i }) => i !== changedIndex)
    .sort((a, b) => b.frac - a.frac);

  let cursor = 0;
  while (diff > 0 && order.length > 0) {
    result[order[cursor % order.length].i] += 1;
    cursor += 1;
    diff -= 1;
  }

  while (diff < 0) {
    let largest = -1;
    for (let i = 0; i < result.length; i++) {
      if (i === changedIndex) continue;
      if (result[i] > 1 && (largest === -1 || result[i] > result[largest])) {
        largest = i;
      }
    }
    if (largest === -1) break;
    result[largest] -= 1;
    diff += 1;
  }

  return result;
};

/**
 * Pure helpers for editing multiple-choice challenge options in the
 * builder. Kept free of React so the index bookkeeping is unit-testable.
 */

/**
 * Remove one option while keeping `correctIndex` pointing at the same
 * answer text:
 * - removing an option BEFORE the correct one shifts it down by one
 * - removing the correct option itself clamps to the last remaining option
 *
 * A plain `Math.min(correctIndex, next.length - 1)` mishandles the first
 * case (removing option 0 while correctIndex is 1 left correctIndex at 1,
 * silently marking the wrong option correct).
 */
export const removeOptionAt = (
  options: readonly string[],
  correctIndex: number,
  removeIndex: number,
): { options: string[]; correctIndex: number } => {
  const next = options.filter((_, i) => i !== removeIndex);
  const shifted = removeIndex < correctIndex ? correctIndex - 1 : correctIndex;
  return {
    options: next,
    correctIndex: Math.max(0, Math.min(shifted, next.length - 1)),
  };
};

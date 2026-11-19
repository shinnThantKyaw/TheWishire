/**
 * Romantic display face for headings/wordmark.
 * Padauk sits after Playfair in the chain so Myanmar glyphs fall back
 * to it automatically when the landing page switches to Burmese —
 * Playfair has no Myanmar coverage.
 */
export const displayFont = {
  fontFamily:
    "var(--font-playfair), var(--font-padauk), 'Playfair Display', Georgia, serif",
} as const;

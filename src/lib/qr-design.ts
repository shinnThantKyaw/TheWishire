import QRCode from "qrcode";

/**
 * Designed QR codes for the publish screen.
 *
 * Renders the QR matrix as SVG with an overall romantic heart silhouette,
 * heart-shaped/dot data modules, and a matching pink palette with emblem.
 *
 * Scanning notes:
 * - Error correction is always "H" (~30% recoverable) because the heart dots
 *   cover less area than a square module and the centre emblem removes a
 *   small block of modules.
 * - Ample quiet zone (> 4 modules) is preserved on all sides of the matrix
 *   inside the heart silhouette so camera apps reliably locate the code.
 * - Finder eyes are drawn as recognisable rings (not hearts) for scanner stability.
 */

export type QrDesignId = "hearts" | "bloom" | "classic";

export interface QrDesignOption {
  id: QrDesignId;
  label: string;
  hint: string;
}

export const QR_DESIGNS: readonly QrDesignOption[] = [
  {
    id: "hearts",
    label: "Blush heart",
    hint: "Romantic heart silhouette with heart modules & emblem",
  },
  {
    id: "bloom",
    label: "Rose bloom",
    hint: "Romantic heart silhouette with soft dots & emblem",
  },
  {
    id: "classic",
    label: "Classic square",
    hint: "High-contrast square black on white",
  },
] as const;

export const DEFAULT_QR_DESIGN: QrDesignId = "hearts";

const QUIET_ZONE = 4;

interface QrPalette {
  isHeartShape: boolean;
  backgroundFrom: string;
  backgroundTo: string;
  borderColorFrom: string;
  borderColorTo: string;
  inkFrom: string;
  inkTo: string;
  emblemBg: string;
  /** Draw the pink heart badge in the middle (needs a cleared module block). */
  emblem: boolean;
  /** Module shape. */
  shape: "square" | "heart" | "dot";
  /** Rounded finder eyes instead of perfectly square ones. */
  roundedEyes: boolean;
}

const PALETTES: Record<QrDesignId, QrPalette> = {
  hearts: {
    isHeartShape: true,
    backgroundFrom: "#FFFFFF",
    backgroundTo: "#FCE7F3",
    borderColorFrom: "#F472B6",
    borderColorTo: "#BE185D",
    // Deep rose → wine: romantic, and noticeably better scan contrast
    // than the old bright-pink-on-blush pairing.
    inkFrom: "#DB2777",
    inkTo: "#831843",
    emblemBg: "#FFFFFF",
    emblem: true,
    shape: "heart",
    roundedEyes: true,
  },
  bloom: {
    isHeartShape: true,
    backgroundFrom: "#FFF8FA",
    backgroundTo: "#FFECF3",
    borderColorFrom: "#F472B6",
    borderColorTo: "#BE185D",
    inkFrom: "#F472B6",
    inkTo: "#BE185D",
    emblemBg: "#FFF8FA",
    emblem: true,
    shape: "dot",
    roundedEyes: true,
  },
  classic: {
    isHeartShape: false,
    backgroundFrom: "#ffffff",
    backgroundTo: "#ffffff",
    borderColorFrom: "#111111",
    borderColorTo: "#111111",
    inkFrom: "#111111",
    inkTo: "#111111",
    emblemBg: "#ffffff",
    emblem: false,
    shape: "square",
    roundedEyes: false,
  },
};

const num = (value: number): number => Math.round(value * 1000) / 1000;

/** Unit heart in a 0..1 box, tip pointing down — domed lobes and a
 *  pronounced cleft so it still reads as a heart at module size. */
const HEART_PATH =
  "M0.5 0.96C0.42 0.86 0.07 0.6 0.05 0.34" +
  "C0.04 0.15 0.18 0.03 0.34 0.05" +
  "C0.42 0.06 0.47 0.11 0.5 0.17" +
  "C0.53 0.11 0.58 0.06 0.66 0.05" +
  "C0.82 0.03 0.96 0.15 0.95 0.34" +
  "C0.93 0.6 0.58 0.86 0.5 0.96Z";

/** Four-point twinkle star (concave diamond) in a −1..1 box. */
const SPARKLE_PATH =
  "M0 -1C0.08 -0.35 0.35 -0.08 1 0C0.35 0.08 0.08 0.35 0 1" +
  "C-0.08 0.35 -0.35 0.08 -1 0C-0.35 -0.08 -0.08 -0.35 0 -1Z";

/** Centres the unit heart (0..1 box) on an arbitrary point. */
const heartAt = (cx: number, cy: number, scale = 1): string =>
  `translate(${num(cx - 0.5 * scale)} ${num(cy - 0.5 * scale)}) scale(${num(scale)})`;

/** `x`/`y` are module indices, so the module centre is x + 0.5. */
const heartTransform = (x: number, y: number, scale = 1): string =>
  heartAt(x + 0.5, y + 0.5, scale);

/**
 * Romantic cubic Bézier heart curve scaled to a bounding box (w, h).
 * Starts at the top center cleft, arches into two smooth lobes,
 * and meets at the bottom tip.
 */
const getHeartPath = (w: number, h: number, scale = 1): string => {
  const cx = w * 0.5;
  const cy = h * 0.51;
  const s = scale;
  const p = (x: number, y: number) => `${num(cx + x * w * s)} ${num(cy + y * h * s)}`;

  // Fuller shoulders (±0.50 held high), graceful cleft at −0.36, and a
  // soft-tapered tip — a rounder, more balanced heart than a plain V.
  return [
    `M ${p(0, -0.36)}`,
    `C ${p(-0.14, -0.5)}, ${p(-0.5, -0.46)}, ${p(-0.5, -0.14)}`,
    `C ${p(-0.5, 0.14)}, ${p(-0.3, 0.38)}, ${p(0, 0.5)}`,
    `C ${p(0.3, 0.38)}, ${p(0.5, 0.14)}, ${p(0.5, -0.14)}`,
    `C ${p(0.5, -0.46)}, ${p(0.14, -0.5)}, ${p(0, -0.36)}`,
    "Z",
  ].join(" ");
};

const isFinderCell = (row: number, col: number, size: number): boolean =>
  (row < 7 && col < 7) ||
  (row < 7 && col >= size - 7) ||
  (row >= size - 7 && col < 7);

interface AlignmentPattern {
  row: number;
  col: number;
}

/**
 * Alignments sit at every combination of the version's centre list, except
 * the three that would overlap the finder eyes.
 */
const alignmentPatterns = (moduleCount: number): AlignmentPattern[] => {
  const version = (moduleCount - 17) / 4;
  if (version <= 1) return [];
  const count = Math.floor(version / 7) + 2;
  const step =
    version === 32 ? 26 : Math.ceil((version * 4 + 4) / (count * 2 - 2)) * 2;
  const centers = [6];
  for (let pos = moduleCount - 7; centers.length < count; pos -= step) {
    centers.unshift(pos);
  }

  const patterns: AlignmentPattern[] = [];
  for (const row of centers) {
    for (const col of centers) {
      const onFinder =
        (row === 6 && col === 6) ||
        (row === 6 && col === moduleCount - 7) ||
        (row === moduleCount - 7 && col === 6);
      if (!onFinder) patterns.push({ row, col });
    }
  }
  return patterns;
};

const isAlignmentCell = (
  row: number,
  col: number,
  patterns: readonly AlignmentPattern[],
): boolean =>
  patterns.some(
    (pattern) =>
      Math.abs(row - pattern.row) <= 2 && Math.abs(col - pattern.col) <= 2,
  );

interface BuildQrSvgOptions {
  /** Rendered width/height in px; the SVG itself is resolution independent. */
  size?: number;
}

/**
 * Build an SVG string for `text` in the chosen design.
 * Pure + synchronous, safe to use in `useMemo`.
 */
export const buildQrSvg = (
  text: string,
  design: QrDesignId,
  options: BuildQrSvgOptions = {},
): string => {
  const palette = PALETTES[design];
  const qr = QRCode.create(text, { errorCorrectionLevel: "H" });
  const moduleCount = qr.modules.size;
  const data = qr.modules.data;
  const size = options.size ?? 1024;
  const alignments = palette.shape === "square" ? [] : alignmentPatterns(moduleCount);

  // Centre emblem: clear an odd block of modules so the badge is symmetric.
  const badge = palette.emblem ? (moduleCount <= 33 ? 7 : 9) : 0;
  const badgeStart = Math.floor((moduleCount - badge) / 2);
  const clearsEmblem = (row: number, col: number): boolean =>
    badge > 0 &&
    row >= badgeStart &&
    row < badgeStart + badge &&
    col >= badgeStart &&
    col < badgeStart + badge;

  const parts: string[] = [];

  if (palette.shape === "square") {
    let squares = "";
    for (let row = 0; row < moduleCount; row += 1) {
      for (let col = 0; col < moduleCount; col += 1) {
        if (!data[row * moduleCount + col]) continue;
        squares += `M${col} ${row}h1v1h-1z`;
      }
    }
    parts.push(`<path d="${squares}" fill="url(#qr-ink)"/>`);
  } else if (palette.shape === "heart") {
    const hearts: string[] = [];
    for (let row = 0; row < moduleCount; row += 1) {
      for (let col = 0; col < moduleCount; col += 1) {
        if (!data[row * moduleCount + col]) continue;
        if (isFinderCell(row, col, moduleCount) || clearsEmblem(row, col)) continue;
        if (isAlignmentCell(row, col, alignments)) continue;
        hearts.push(
          `<path d="${HEART_PATH}" transform="${heartTransform(col, row, 1.1)}"/>`,
        );
      }
    }
    parts.push(`<g fill="url(#qr-ink)">${hearts.join("")}</g>`);
  } else {
    const dots: string[] = [];
    for (let row = 0; row < moduleCount; row += 1) {
      for (let col = 0; col < moduleCount; col += 1) {
        if (!data[row * moduleCount + col]) continue;
        if (isFinderCell(row, col, moduleCount) || clearsEmblem(row, col)) continue;
        if (isAlignmentCell(row, col, alignments)) continue;
        dots.push(
          `<circle cx="${num(col + 0.5)}" cy="${num(row + 0.5)}" r="0.55"/>`,
        );
      }
    }
    parts.push(`<g fill="url(#qr-ink)">${dots.join("")}</g>`);
  }

  // Finder eyes: three corners, drawn as rings so scanners still latch on.
  const eyeRadius = palette.roundedEyes ? 1.5 : 0;
  const innerRadius = palette.roundedEyes ? 0.8 : 0;
  const strokeWidth = palette.roundedEyes ? 1.08 : 1;
  const eye = (x: number, y: number): string =>
    `<rect x="${x + 0.5}" y="${y + 0.5}" width="6" height="6" rx="${eyeRadius}" ` +
    `fill="none" stroke="url(#qr-ink)" stroke-width="${strokeWidth}"/>` +
    `<rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx="${innerRadius}" fill="url(#qr-ink)"/>`;

  parts.push(eye(0, 0));
  parts.push(eye(moduleCount - 7, 0));
  parts.push(eye(0, moduleCount - 7));

  for (const { row, col } of alignments) {
    const hiddenByEmblem =
      palette.emblem &&
      row + 2 >= badgeStart &&
      row - 2 < badgeStart + badge &&
      col + 2 >= badgeStart &&
      col - 2 < badgeStart + badge;
    if (hiddenByEmblem) continue;
    parts.push(
      `<rect x="${col - 1.5}" y="${row - 1.5}" width="4" height="4" rx="0.6" ` +
        `fill="none" stroke="url(#qr-ink)" stroke-width="1"/>`,
      `<rect x="${col}" y="${row}" width="1" height="1" rx="0.2" fill="url(#qr-ink)"/>`,
    );
  }

  if (palette.emblem) {
    const centerX = badgeStart + badge / 2;
    const centerY = badgeStart + badge / 2;
    const r = badge / 2 - 0.1;
    const scale = badge * 0.58;
    parts.push(
      // Circular badge — a true ring reads cleaner than the old rounded square
      `<circle cx="${num(centerX)}" cy="${num(centerY)}" r="${num(r)}" ` +
        `fill="${palette.emblemBg}" stroke="url(#qr-border-grad)" stroke-width="0.24"/>`,
      `<circle cx="${num(centerX)}" cy="${num(centerY)}" r="${num(r - 0.32)}" ` +
        `fill="none" stroke="url(#qr-border-grad)" stroke-width="0.07" opacity="0.45"/>`,
      `<path d="${HEART_PATH}" fill="url(#qr-ink)" ` +
        `transform="${heartAt(centerX, centerY + scale * 0.02, scale)}"/>`,
      // Gloss dab on the upper-left lobe
      `<ellipse cx="${num(centerX - scale * 0.16)}" cy="${num(centerY - scale * 0.18)}" ` +
        `rx="${num(scale * 0.08)}" ry="${num(scale * 0.055)}" ` +
        `fill="#ffffff" opacity="0.6" transform="rotate(-20 ${num(centerX - scale * 0.16)} ${num(centerY - scale * 0.18)})"/>`,
      // Two twinkles flanking the heart
      `<path d="${SPARKLE_PATH}" fill="url(#qr-border-grad)" opacity="0.9" ` +
        `transform="translate(${num(centerX - r * 0.52)} ${num(centerY - r * 0.5)}) scale(${num(r * 0.17)})"/>`,
      `<path d="${SPARKLE_PATH}" fill="url(#qr-border-grad)" opacity="0.7" ` +
        `transform="translate(${num(centerX + r * 0.55)} ${num(centerY + r * 0.42)}) scale(${num(r * 0.12)})"/>`,
    );
  }

  // Heart-shaped overall silhouette vs Classic square
  if (palette.isHeartShape) {
    const W = num(moduleCount * 1.85);
    const H = num(moduleCount * 1.85);
    const qrX = num((W - moduleCount) / 2);
    const qrY = num(H * 0.27);
    const transform = `translate(${qrX} ${qrY})`;

    return (
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" ` +
      `viewBox="0 0 ${W} ${H}" role="img" aria-label="Heart-shaped QR code">` +
      `<defs>` +
      `<linearGradient id="qr-ink" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0%" stop-color="${palette.inkFrom}"/>` +
      `<stop offset="100%" stop-color="${palette.inkTo}"/>` +
      `</linearGradient>` +
      `<linearGradient id="qr-bg-grad" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0%" stop-color="${palette.backgroundFrom}"/>` +
      `<stop offset="100%" stop-color="${palette.backgroundTo}"/>` +
      `</linearGradient>` +
      `<linearGradient id="qr-border-grad" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0%" stop-color="${palette.borderColorFrom}"/>` +
      `<stop offset="100%" stop-color="${palette.borderColorTo}"/>` +
      `</linearGradient>` +
      `<filter id="qr-heart-shadow" x="-10%" y="-10%" width="120%" height="120%">` +
      `<feDropShadow dx="0" dy="${num(W * 0.015)}" stdDeviation="${num(W * 0.02)}" flood-color="${palette.borderColorTo}" flood-opacity="0.22"/>` +
      `</filter>` +
      `<clipPath id="qr-heart-clip">` +
      `<path d="${getHeartPath(W, H, 1)}"/>` +
      `</clipPath>` +
      `</defs>` +
      // Outer Heart Card
      `<path d="${getHeartPath(W, H, 1)}" fill="url(#qr-bg-grad)" stroke="url(#qr-border-grad)" stroke-width="${num(W * 0.016)}" filter="url(#qr-heart-shadow)"/>` +
      // Inner delicate contour
      `<path d="${getHeartPath(W, H, 0.94)}" fill="none" stroke="url(#qr-border-grad)" stroke-width="${num(W * 0.005)}" opacity="0.4"/>` +
      // Soft glossy sheen across the upper-left lobe (clipped to the heart)
      `<g clip-path="url(#qr-heart-clip)">` +
      `<ellipse cx="${num(W * 0.33)}" cy="${num(H * 0.24)}" rx="${num(W * 0.3)}" ry="${num(H * 0.15)}" ` +
      `fill="#ffffff" opacity="0.4" transform="rotate(-18 ${num(W * 0.33)} ${num(H * 0.24)})"/>` +
      `</g>` +
      // Decorative accents: heart on the left lobe, twinkle on the right, heart at the tip
      `<path d="${HEART_PATH}" fill="url(#qr-border-grad)" opacity="0.55" ` +
      `transform="rotate(-12 ${num(W * 0.24)} ${num(H * 0.14)}) ${heartAt(W * 0.24, H * 0.14, W * 0.05)}"/>` +
      `<path d="${SPARKLE_PATH}" fill="url(#qr-border-grad)" opacity="0.85" ` +
      `transform="translate(${num(W * 0.77)} ${num(H * 0.15)}) scale(${num(W * 0.045)})"/>` +
      `<path d="${SPARKLE_PATH}" fill="url(#qr-border-grad)" opacity="0.55" ` +
      `transform="translate(${num(W * 0.68)} ${num(H * 0.09)}) scale(${num(W * 0.024)})"/>` +
      `<path d="${HEART_PATH}" fill="url(#qr-border-grad)" opacity="0.5" ` +
      `transform="${heartAt(W * 0.5, H * 0.9, W * 0.036)}"/>` +
      // QR Code Content
      `<g transform="${transform}">${parts.join("")}</g>` +
      `</svg>`
    );
  }

  // Classic Square Layout
  const dim = moduleCount + QUIET_ZONE * 2;
  const transform = `translate(${QUIET_ZONE} ${QUIET_ZONE})`;

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" ` +
    `viewBox="0 0 ${dim} ${dim}" role="img" aria-label="QR code">` +
    `<defs><linearGradient id="qr-ink" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="${palette.inkFrom}"/>` +
    `<stop offset="1" stop-color="${palette.inkTo}"/>` +
    `</linearGradient></defs>` +
    `<rect width="${dim}" height="${dim}" fill="${palette.backgroundFrom}"/>` +
    `<g transform="${transform}">${parts.join("")}</g>` +
    `</svg>`
  );
};

/** Data URL for inline previews — no canvas needed, so it works on first paint. */
export const svgToDataUrl = (svg: string): string =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/**
 * Rasterise the SVG to a PNG data URL (browser only). The SVG is drawn at
 * the requested size so the output stays vector-sharp, not upscaled.
 */
export const svgToPngDataUrl = (svg: string, size: number): Promise<string> =>
  new Promise((resolve, reject) => {
    if (typeof document === "undefined") {
      reject(new Error("QR rasterisation needs a browser"));
      return;
    }
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas is not available"));
        return;
      }
      ctx.drawImage(image, 0, 0, size, size);
      resolve(canvas.toDataURL("image/png"));
    };
    image.onerror = () => reject(new Error("Could not rasterise QR code"));
    image.src = svgToDataUrl(svg);
  });

/** One-shot helper: designed QR straight to PNG. */
export const buildQrPngDataUrl = (
  text: string,
  design: QrDesignId,
  size = 1024,
): Promise<string> => svgToPngDataUrl(buildQrSvg(text, design, { size }), size);

/** File-safe slug for downloads, e.g. `.../w/my-wish` -> `my-wish`. */
export const qrFileName = (slug: string | null | undefined, design: QrDesignId): string =>
  `wishire-${slug || "share"}-qr-${design}.png`;

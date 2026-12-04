import type { ThemeConfig } from "@/types/template";

export interface ThemeColorPalette {
  id: string;
  colors: ThemeConfig["colors"];
}

/**
 * Curated color themes selectable in BasicsStep for any occasion.
 * Each palette pairs background + foreground contrast with harmonious accents.
 */
export const THEME_COLOR_PALETTES: ThemeColorPalette[] = [
  {
    id: "rose-classic",
    colors: {
      primary: "#E91E63",
      secondary: "#F48FB1",
      accent: "#FF80AB",
      background: "#FFF0F5",
      foreground: "#1A1A2E",
    },
  },
  {
    id: "midnight-gold",
    colors: {
      primary: "#F59E0B",
      secondary: "#6366F1",
      accent: "#FBBF24",
      background: "#0F172A",
      foreground: "#F8FAFC",
    },
  },
  {
    id: "mellow",
    colors: {
      primary: "#E8649C",
      secondary: "#2B3F36",
      accent: "#E8649C",
      background: "#E0DAC6",
      foreground: "#2B3F36",
    },
  },
  {
    id: "summer-noise",
    colors: {
      primary: "#3549E4",
      secondary: "#CBDC59",
      accent: "#CBDC59",
      background: "#E1E1DD",
      foreground: "#3549E4",
    },
  },
  {
    id: "echo",
    colors: {
      primary: "#406EEA",
      secondary: "#E5843C",
      accent: "#E5843C",
      background: "#15191C",
      foreground: "#F3F4F6",
    },
  },
  {
    id: "matcha-berry",
    colors: {
      primary: "#C94A6A",
      secondary: "#5B7C5E",
      accent: "#D97791",
      background: "#EDF2EC",
      foreground: "#223127",
    },
  },
  {
    id: "lavender-dusk",
    colors: {
      primary: "#7C3AED",
      secondary: "#EC4899",
      accent: "#A78BFA",
      background: "#F5F0FF",
      foreground: "#271C47",
    },
  },
  {
    id: "peach-sunset",
    colors: {
      primary: "#E85D4A",
      secondary: "#F59E0B",
      accent: "#FB923C",
      background: "#FFF5EE",
      foreground: "#3A1F1D",
    },
  },
  {
    id: "ocean-mist",
    colors: {
      primary: "#0284C7",
      secondary: "#14B8A6",
      accent: "#38BDF8",
      background: "#ECFEFF",
      foreground: "#0F2937",
    },
  },
  {
    id: "velvet-burgundy",
    colors: {
      primary: "#E11D48",
      secondary: "#F59E0B",
      accent: "#FB7185",
      background: "#1D0F14",
      foreground: "#FFF1F2",
    },
  },
  {
    id: "terracotta-linen",
    colors: {
      primary: "#C2593F",
      secondary: "#4B6B58",
      accent: "#E08E6D",
      background: "#F4EDE4",
      foreground: "#2F241F",
    },
  },
  {
    id: "golden-caramel",
    colors: {
      primary: "#D97706",
      secondary: "#92400E",
      accent: "#FBBF24",
      background: "#FFF8EB",
      foreground: "#3B2314",
    },
  },
];

export const themeColorsMatch = (
  a?: ThemeConfig["colors"],
  b?: ThemeConfig["colors"],
): boolean => {
  if (!a || !b) return false;
  return (
    a.primary.toLowerCase() === b.primary.toLowerCase() &&
    a.secondary.toLowerCase() === b.secondary.toLowerCase() &&
    a.background.toLowerCase() === b.background.toLowerCase()
  );
};

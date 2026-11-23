import type { TemplateConfig } from "@/types/template";
import { createStandardStages } from "../common";

export const girlfriendPastelBloom: TemplateConfig = {
  id: "girlfriend-pastel-bloom",
  name: "Pastel Blossom (ပန်းပွင့်ဝေဝေ)",
  description: "Dreamy violet and orchid blossom with lovely floating petals",
  occasion: "girlfriend-day",
  thumbnail: "/templates/girlfriend-pastel-bloom.svg",
  stages: createStandardStages({
    startActionType: "tap",
    openMethod: "tap",
    openingAnimation: "confetti",
    closingStyle: "warm-wishes",
  }),
  theme: {
    colors: {
      primary: "#A855F7",
      secondary: "#E879F9",
      accent: "#F472B6",
      background: "#FAF5FF",
      foreground: "#2E1065",
    },
    fonts: {
      heading: "Poppins",
      body: "Inter",
    },
    decorations: {
      style: "flowers",
      density: "medium",
    },
  },
};

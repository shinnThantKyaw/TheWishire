import type { TemplateConfig } from "@/types/template";
import { createStandardStages } from "../common";

export const anniversaryEternalRose: TemplateConfig = {
  id: "anniversary-eternal-rose",
  name: "Eternal Rose (နှင်းဆီနီ နှစ်ပတ်လည်)",
  description: "Deep romantic burgundy, blush pink, and timeless candlelit intimacy",
  occasion: "anniversary",
  thumbnail: "/templates/anniversary-eternal-rose.svg",
  stages: createStandardStages({
    startActionType: "tap",
    openMethod: "tap",
    openingAnimation: "fade",
    closingStyle: "heartfelt",
  }),
  theme: {
    colors: {
      primary: "#9F1239",
      secondary: "#FDA4AF",
      accent: "#FB7185",
      background: "#FFF1F2",
      foreground: "#1C1917",
    },
    fonts: {
      heading: "Playfair Display",
      body: "Inter",
    },
    decorations: {
      style: "hearts",
      density: "medium",
    },
  },
};

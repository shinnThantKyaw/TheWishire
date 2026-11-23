import type { TemplateConfig } from "@/types/template";
import { createStandardStages } from "../common";

export const valentineCupid: TemplateConfig = {
  id: "valentine-cupid",
  name: "Romantic Cupid (ကျူးပစ် အချစ်တော်)",
  description: "Vibrant crimson, strawberry rose, and fluttering romantic heart particles",
  occasion: "valentine",
  thumbnail: "/templates/valentine-cupid.svg",
  stages: createStandardStages({
    startActionType: "tap",
    openMethod: "tap",
    openingAnimation: "confetti",
    closingStyle: "heartfelt",
  }),
  theme: {
    colors: {
      primary: "#E11D48",
      secondary: "#FB7185",
      accent: "#F43F5E",
      background: "#FFF1F4",
      foreground: "#1F1724",
    },
    fonts: {
      heading: "Dancing Script",
      body: "Inter",
    },
    decorations: {
      style: "hearts",
      density: "heavy",
    },
  },
};

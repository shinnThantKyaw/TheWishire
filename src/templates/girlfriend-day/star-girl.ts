import type { TemplateConfig } from "@/types/template";
import { createStandardStages } from "../common";

export const girlfriendStarGirl: TemplateConfig = {
  id: "girlfriend-star-girl",
  name: "Star Girl (ကြယ်တာရာ ချစ်သူ)",
  description: "Radiant sunset peach, coral pink, and sparkling golden starlight energy",
  occasion: "girlfriend-day",
  thumbnail: "/templates/girlfriend-star-girl.svg",
  stages: createStandardStages({
    startActionType: "tap",
    openMethod: "ribbon-cut",
    openingAnimation: "scale",
    closingStyle: "grand-finale",
  }),
  theme: {
    colors: {
      primary: "#FB923C",
      secondary: "#F472B6",
      accent: "#FBBF24",
      background: "#FFF7ED",
      foreground: "#431407",
    },
    fonts: {
      heading: "Montserrat",
      body: "Inter",
    },
    decorations: {
      style: "sparkles",
      density: "medium",
    },
  },
};

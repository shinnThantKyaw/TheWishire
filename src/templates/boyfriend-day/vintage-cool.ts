import type { TemplateConfig } from "@/types/template";
import { createStandardStages } from "../common";

export const boyfriendVintageCool: TemplateConfig = {
  id: "boyfriend-vintage-cool",
  name: "Modern Slate (ခေတ်မီ အေးချမ်း)",
  description: "Refined deep teal, seafoam mint, and clean minimalist typography",
  occasion: "boyfriend-day",
  thumbnail: "/templates/boyfriend-vintage-cool.svg",
  stages: createStandardStages({
    startActionType: "tap",
    openMethod: "ribbon-cut",
    openingAnimation: "fade",
    closingStyle: "warm-wishes",
  }),
  theme: {
    colors: {
      primary: "#0D9488",
      secondary: "#5EEAD4",
      accent: "#14B8A6",
      background: "#F0FDFA",
      foreground: "#134E4A",
    },
    fonts: {
      heading: "Inter",
      body: "Inter",
    },
    decorations: {
      style: "confetti",
      density: "light",
    },
  },
};

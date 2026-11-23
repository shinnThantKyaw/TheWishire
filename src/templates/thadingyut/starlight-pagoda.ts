import type { TemplateConfig } from "@/types/template";
import { createStandardStages } from "../common";

export const thadingyutStarlightPagoda: TemplateConfig = {
  id: "thadingyut-starlight-pagoda",
  name: "Starlight Pagoda (ကြယ်စုံစေတီတော်ပွဲ)",
  description: "Evening twilight indigo, shimmering pagoda gold, and floating festive lanterns",
  occasion: "thadingyut",
  thumbnail: "/templates/thadingyut-starlight-pagoda.svg",
  stages: createStandardStages({
    startActionType: "candles",
    candleCount: 5,
    openMethod: "ribbon-cut",
    openingAnimation: "scale",
    closingStyle: "grand-finale",
  }),
  theme: {
    colors: {
      primary: "#FBBF24",
      secondary: "#818CF8",
      accent: "#FCD34D",
      background: "#1E1B4B",
      foreground: "#FEF3C7",
    },
    fonts: {
      heading: "Cinzel",
      body: "Inter",
    },
    decorations: {
      style: "lanterns",
      density: "medium",
    },
  },
};

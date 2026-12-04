import Link from "next/link";
import { notFound } from "next/navigation";
import { cn } from "@/lib/utils";
import { getTemplate, getAllTemplates } from "@/templates/registry";
import { mergeWishWithTemplate } from "@/lib/wish-merge";
import { defaultSettings } from "@/lib/wish-config";
import { ExperienceOrchestrator } from "@/components/wish/experience-orchestrator";
import type { WishConfig } from "@/types/wish";

/** /w/demo-<templateId> — see template-demo slug handling in w/[slug]. */
export const DEMO_PREFIX = "demo-";

interface DemoMediaRow {
  id: string;
  type: string;
  url: string;
  filename?: string | null;
  sizeBytes?: number | null;
  sortOrder: number;
}

/** Sample photos so the gallery and gift chapters aren't empty. */
const DEMO_MEDIA: DemoMediaRow[] = [
  { id: "d1", type: "photo", url: "/images/photo-1.jpg", sortOrder: 0 },
  { id: "d2", type: "photo", url: "/images/photo-2.jpg", sortOrder: 1 },
  { id: "d3", type: "photo", url: "/images/photo-3.jpg", sortOrder: 2 },
  { id: "d4", type: "photo", url: "/images/photo-4.jpg", sortOrder: 3 },
];

/**
 * Sample wish content — enough for every chapter to render something
 * meaningful while the visitor compares template themes. Background
 * music stays off (no autoplay in demos).
 */
const buildDemoConfig = (): WishConfig => ({
  stages: [],
  content: {
    letter:
      "Dear Su Su,\n\nHappy birthday! Here's a little corner of the internet made just for you — every photo, every memory, every silly joke in here is ours. I hope it makes you smile as much as knowing you makes me smile.\n\nLove, Mg Mg",
    poem: {
      id: "demo-poem",
      title: "A Little Wish",
      author: "Wishire",
      text: "A wish carried on the breeze,\na smile blooming like the trees,\nfor you, today and all year through —\nevery good thing, coming to you.",
    },
    memoryTimeline: [
      {
        date: "2024-01-14",
        title: "The day we met",
        description: "One coffee, three hours of talking, and everything changed.",
      },
      {
        date: "2024-06-02",
        title: "Our first trip together",
        description: "Wrong train, best adventure.",
      },
      {
        date: "2025-01-14",
        title: "One year later",
        description: "Still my favorite person.",
      },
    ],
    decorations: { elements: ["hearts", "sparkles"], density: "medium" },
  },
  settings: {
    ...defaultSettings(),
    // No autoplay in demos — visitors are comparing visuals, not audio.
    enableMusic: false,
    giftChapter: {
      mainGiftMessage:
        "This one's just for you — pass the gate and open it!",
    },
  },
  recipientNickname: "Su Su",
  senderNickname: "Ko Ko",
});

/** Slim sticky bar — flip between the14 templates without leaving the demo. */
const DemoSwitcher = ({ activeId }: { activeId: string }) => (
  <nav
    aria-label="Template demos"
    className="sticky top-0 z-50 border-b border-border/70 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/70"
  >
    <div className="flex items-center gap-1.5 overflow-x-auto px-3 py-2">
      <span className="hidden shrink-0 pr-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:inline">
        Templates
      </span>
      {getAllTemplates().map((t) => {
        const active = t.id === activeId;
        return (
          <Link
            key={t.id}
            href={`/w/${DEMO_PREFIX}${t.id}`}
            aria-current={active ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              active
                ? "border-transparent bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-sm"
                : "border-border bg-card text-muted-foreground hover:border-rose-300 hover:text-foreground dark:hover:border-rose-800",
            )}
          >
            {t.name}
          </Link>
        );
      })}
    </div>
  </nav>
);

/**
 * Renders a template's real experience with sample content so the
 * owner can compare themes side by side (one tab per template).
 */
export const TemplateDemo = ({ templateId }: { templateId: string }) => {
  const template = getTemplate(templateId);
  if (!template) notFound();

  const config = buildDemoConfig();
  const stages = mergeWishWithTemplate(config, template, DEMO_MEDIA);

  return (
    <>
      <DemoSwitcher activeId={template.id} />
      <ExperienceOrchestrator
        stages={stages}
        theme={template.theme}
        senderName="Mg Mg"
        recipientName="Su Su"
        senderNickname={config.senderNickname}
        recipientNickname={config.recipientNickname}
        occasion={template.occasion}
        flowMode={config.settings.flowMode}
        decorations={config.content.decorations}
        gateType="ribbon"
        giftConfig={config.settings.giftChapter}
      />
    </>
  );
};

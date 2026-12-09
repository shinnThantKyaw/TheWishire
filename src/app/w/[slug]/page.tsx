import { cache } from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { withDbRetry } from "@/lib/db-retry";
import { getSessionUser } from "@/lib/auth";
import { getTemplate } from "@/templates/registry";
import { mergeWishWithTemplate } from "@/lib/wish-merge";
import { ExperienceOrchestrator } from "@/components/wish/experience-orchestrator";
import { PreviewBanner } from "@/components/wish/preview-banner";
import { TemplateDemo, DEMO_PREFIX } from "@/components/wish/template-demo";
import { copy, interpolate } from "@/config/copy";
import { computeFunFacts } from "@/lib/fun-facts";
import { buildWishVersion } from "@/lib/wish-sync-server";
import type { WishConfig } from "@/types/wish";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

/**
 * Deduplicate wish lookup between generateMetadata and WishPage so each request
 * makes one resilient Postgres round-trip instead of two concurrent ones.
 */
const getWishBySlug = cache((slug: string) =>
  withDbRetry(() =>
    prisma.wish.findUnique({
      where: { slug },
      include: {
        media: { orderBy: { sortOrder: "asc" } },
        _count: { select: { rewardProofs: true } },
      },
    }),
  ),
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;

  // /w/demo-<templateId> — template gallery, never indexed.
  if (slug.startsWith(DEMO_PREFIX)) {
    const template = getTemplate(slug.slice(DEMO_PREFIX.length));
    if (!template) return { title: copy.route.notFoundTitle };
    return {
      title: `Demo — ${template.name} | Wishire`,
      robots: { index: false, follow: false },
    };
  }

  const wish = await getWishBySlug(slug);

  if (!wish || !wish.published) {
    return { title: copy.route.notFoundTitle };
  }

  const metaTitle = interpolate(copy.route.metaTitle, {
    title: wish.title,
    sender: wish.senderName,
    recipient: wish.recipientName,
  });
  const metaDescription = interpolate(copy.route.metaDescription, {
    sender: wish.senderName,
  });

  return {
    title: metaTitle,
    description: metaDescription,
    openGraph: {
      type: "website",
      siteName: "Wishire",
      url: `/w/${slug}`,
      title: metaTitle,
      description: metaDescription,
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: "Wishire — Digital Gift Website Platform",
          type: "image/png",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: metaTitle,
      description: metaDescription,
      images: ["/og-image.png"],
    },
  };
}

export default async function WishPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { preview } = await searchParams;

  // Template demo pages share this route — no DB row involved.
  if (slug.startsWith(DEMO_PREFIX)) {
    return <TemplateDemo templateId={slug.slice(DEMO_PREFIX.length)} />;
  }

  const wish = await getWishBySlug(slug);

  // Drafts are invisible except to their owner via ?preview=1 (4.11).
  // Owner previews of published wishes also get the banner + back button —
  // the editor's Preview button works for published wishes too.
  let isPreview = false;
  if (wish && preview === "1") {
    const user = await getSessionUser();
    isPreview = Boolean(user && user.id === wish.userId);
  }
  if (wish && !wish.published && !isPreview) {
    notFound();
  }

  if (!wish) {
    notFound();
  }

  const config = wish.config as unknown as WishConfig;
  const template = getTemplate(wish.templateId);

  if (!template) {
    notFound();
  }

  // Merge template structure with wish content into render-ready stages
  const stages = mergeWishWithTemplate(config, template, wish.media);
  const resolvedTheme = config.settings.themeColors
    ? { ...template.theme, colors: config.settings.themeColors }
    : template.theme;

  // Birthdate fun facts (zodiac, birthstone, …) — [] hides the facts screen
  const facts = computeFunFacts(config.content.birthdate);
  const wishVersion = buildWishVersion({
    updatedAt: wish.updatedAt,
    published: wish.published,
    mediaCount: wish.media.length,
    rewardCount: wish._count.rewardProofs,
  });

  return (
    <>
      {isPreview && (
        <meta name="robots" content="noindex, nofollow" />
      )}
      {isPreview && (
        <PreviewBanner
          editorHref={`/dashboard/create/${wish.id}`}
          published={wish.published}
        />
      )}
      <ExperienceOrchestrator
        wishId={wish.id}
        wishSlug={slug}
        wishVersion={wishVersion}
        stages={stages}
        theme={resolvedTheme}
        senderName={wish.senderName}
        recipientName={wish.recipientName}
        senderNickname={config.senderNickname?.trim() || wish.senderName?.trim() || "ကိုကို"}
        recipientNickname={config.recipientNickname?.trim() || wish.recipientName?.trim() || "ချစ်ရသူ"}
        occasion={wish.occasion}
        flowMode={config.settings.flowMode}
        musicUrl={config.content.musicUrl}
        characterGif={config.content.characterGif}
        decorations={config.content.decorations}
        startAction={config.settings.startAction}
        giftConfig={config.settings.giftChapter}
        customCopy={config.customCopy}
        facts={facts}
      />
    </>
  );
}

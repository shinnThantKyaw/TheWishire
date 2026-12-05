import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { withDbRetry } from "@/lib/db-retry";
import { getTemplate } from "@/templates/registry";
import { WishList, type WishSummary } from "@/components/dashboard/wish-list";
import {
  DashboardEmptyState,
  DashboardHero,
  DashboardSignedOut,
} from "@/components/dashboard/dashboard-views";
import type { WishConfig } from "@/types/wish";

const DEFAULT_COLORS = {
  primary: "#E91E63",
  secondary: "#F48FB1",
  background: "#FFF0F5",
  foreground: "#1A1A2E",
};

export default async function DashboardPage() {
  const user = await getSessionUser();

  if (!user) {
    return <DashboardSignedOut />;
  }

  const rows = await withDbRetry(() =>
    prisma.wish.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        title: true,
        occasion: true,
        recipientName: true,
        senderName: true,
        templateId: true,
        config: true,
        published: true,
        slug: true,
        updatedAt: true,
        _count: { select: { media: true } },
      },
    }),
  );

  const wishes: WishSummary[] = rows.map((r) => {
    const template = getTemplate(r.templateId);
    const cfg = r.config as unknown as Partial<WishConfig> | null;
    const customColors = cfg?.settings?.themeColors;
    const baseColors = template?.theme.colors ?? DEFAULT_COLORS;

    return {
      id: r.id,
      title: r.title || "Untitled wish",
      occasion: r.occasion,
      recipientName: r.recipientName || "",
      senderName: r.senderName || "",
      templateName: template?.name ?? "Custom Theme",
      published: r.published,
      slug: r.slug,
      updatedAt: r.updatedAt.toISOString(),
      mediaCount: r._count.media,
      colors: {
        primary: customColors?.primary ?? baseColors.primary,
        secondary: customColors?.secondary ?? baseColors.secondary,
        background: customColors?.background ?? baseColors.background,
        foreground: customColors?.foreground ?? baseColors.foreground,
      },
    };
  });

  const publishedCount = wishes.filter((w) => w.published).length;
  const draftCount = wishes.length - publishedCount;

  return (
    <div className="space-y-8">
      <DashboardHero
        totalCount={wishes.length}
        publishedCount={publishedCount}
        draftCount={draftCount}
      />

      {wishes.length === 0 ? (
        <DashboardEmptyState />
      ) : (
        <WishList wishes={wishes} />
      )}
    </div>
  );
}

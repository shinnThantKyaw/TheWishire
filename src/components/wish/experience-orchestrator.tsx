"use client";

import { useMemo, useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { copy } from "@/config/copy";
import { preloadPhotoUrls } from "@/lib/photo-preload";
import { WishLiveSync } from "./wish-live-sync";
import {
  useExperienceState,
  hasGiftChapterContent,
} from "@/lib/experience-state";
import {
  normalizeFlowMode,
  POEM_CHAPTER_INDEX,
  GIFT_CHAPTER_INDEX,
} from "@/types/experience";
import type { ChapterIndex, FlowMode, GateType, GiftSubScreen, StartAction } from "@/types/experience";
import type { ThemeConfig } from "@/types/template";
import type { MergedStage, GiftChapterConfig, CharacterGifConfig, DecorationConfig, WishCustomCopy } from "@/types/wish";

// ── Screens ──
import { IntroductionScreen } from "./screens/introduction-screen";
import { StartScreen } from "./screens/start-screen";
import { GiftOpeningScreen } from "./screens/gift-opening-screen";
import { ClosingScreen } from "./screens/closing-screen";

// ── Stages ──
import { FancyFactsStage } from "./stages/fancy-facts-stage";
import type { FactItem } from "@/lib/fun-facts";

// ── Modes ──
import { ClickThrough } from "./modes/click-through";
import { ScrollMode } from "./modes/scroll-mode";
import { InteractiveMode } from "./modes/interactive-mode";

// ── Overlays ──
import { MusicPlayer } from "./music-player";
import { CharacterGif } from "./character-gif";
import { Decorations } from "./decorations";

// ─── Props ──────────────────────────────────────────────

interface ExperienceOrchestratorProps {
  /** Database ID for real-time creator <-> recipient synchronization. */
  wishId?: string;
  /** Route slug for lightweight version checks. */
  wishSlug?: string;
  /** Initial server-computed version token to avoid redundant refreshes. */
  wishVersion?: string;
  /** Render-ready stages from mergeWishWithTemplate. */
  stages: MergedStage[];
  /** Theme configuration from the template. */
  theme: ThemeConfig;
  /** Creator's name (shown in closing). */
  senderName: string;
  /** Recipient's name (shown in introduction, etc.). */
  recipientName: string;
  /** Creator's casual name for sender-voice copy slots. Falls back to senderName. */
  senderNickname?: string;
  /** Recipient's casual name for sender-voice copy slots. Falls back to recipientName. */
  recipientNickname?: string;
  /** The occasion (birthday, anniversary, etc.). */
  occasion: string;
  /** How chapters are navigated. */
  flowMode: FlowMode;
  /** Background music URL. */
  musicUrl?: string;
  /** Character GIF overlay config. */
  characterGif?: CharacterGifConfig;
  /** Floating decoration config. */
  decorations?: DecorationConfig;
  /** Start action for Screen 2. Defaults to tap. */
  startAction?: StartAction;
  /** Entry-gate interaction on the introduction screen. Defaults to ribbon. */
  gateType?: GateType;
  /** Gift chapter configuration for Screen 10. */
  giftConfig?: GiftChapterConfig;
  /** Per-wish custom copy overrides. */
  customCopy?: WishCustomCopy;
  /** Birthdate-derived fun facts; empty/absent hides the facts screen. */
  facts?: FactItem[];
}

// ─── Theme Helpers ──────────────────────────────────────

const themeToCSSVars = (theme: ThemeConfig): React.CSSProperties =>
  ({
    "--wish-primary": theme.colors.primary,
    "--wish-secondary": theme.colors.secondary,
    "--wish-accent": theme.colors.accent,
    "--wish-background": theme.colors.background,
    "--wish-foreground": theme.colors.foreground,
    "--wish-font-heading": `${theme.fonts.heading}, var(--font-padauk)`,
    "--wish-font-body": `${theme.fonts.body}, var(--font-padauk)`,
  }) as React.CSSProperties;

// ─── Default Actions ───────────────────────────────────

const getDefaultStartAction = (occasion: string): StartAction => {
  switch (occasion) {
    case "birthday":
      return { type: "candles", count: 3 };
    case "anniversary":
    case "valentine":
      return { type: "yes-no", prompt: copy.gateDefaults.yesNo };
    default:
      return { type: "tap", prompt: copy.gateDefaults.tap };
  }
};

// ─── Component ──────────────────────────────────────────

/**
 * ExperienceOrchestrator — the main client-side component for the recipient
 * surprise experience. Manages the 11-screen flow via a hierarchical state
 * machine and renders the correct screen/mode for each phase.
 *
 * This replaces the old WishExperience component.
 */
export const ExperienceOrchestrator = ({
  wishId,
  wishSlug,
  wishVersion,
  stages,
  theme,
  senderName,
  recipientName,
  senderNickname,
  recipientNickname,
  occasion,
  flowMode = "click-through",
  musicUrl,
  characterGif,
  decorations,
  startAction,
  gateType,
  giftConfig,
  customCopy,
  facts,
}: ExperienceOrchestratorProps) => {
  // Normalize legacy flowMode values ("buttons" → "click-through", "tap-to-reveal" → "interactive")
  const normalizedFlowMode = normalizeFlowMode(flowMode);

  // No poem picked → skip poem chapter. No main gift AND no bonus gifts → skip gift chapter.
  const skippedChapters = useMemo<ChapterIndex[]>(() => {
    const list: ChapterIndex[] = [];
    const hasPoem = stages.some((s) => s.type === "poem" && !!s.content.poem);
    if (!hasPoem) list.push(POEM_CHAPTER_INDEX);
    if (!hasGiftChapterContent(giftConfig)) list.push(GIFT_CHAPTER_INDEX);
    return list;
  }, [stages, giftConfig]);

  // Creator chose "No main gift" (with bonus gifts) → skip the main-gift sub-screen.
  const skippedGiftSubScreens = useMemo<GiftSubScreen[]>(
    () => (giftConfig?.noMainGift ? ["main-gift"] : []),
    [giftConfig?.noMainGift],
  );

  // Fun facts now live on the final closing page (after all six chapters).
  const hiddenPhases = useMemo(() => ["facts"] as const, []);

  const { state, actions } = useExperienceState(
    normalizedFlowMode,
    skippedChapters,
    hiddenPhases,
    skippedGiftSubScreens,
  );
  const primaryColor = theme.colors.primary;

  const [isMusicPlaying, setIsMusicPlaying] = useState(false);

  // Preload all wish & gift photos immediately so the Photo Chapter renders
  // cached photos right away instead of flashing blank frames while downloading.
  useEffect(() => {
    const urls: string[] = [];
    for (const stage of stages) {
      for (const photo of stage.content.photos ?? []) {
        if (photo.url) urls.push(photo.url);
      }
    }
    for (const url of giftConfig?.mainGiftPhotoIds ?? []) {
      if (url) urls.push(url);
    }
    preloadPhotoUrls(urls);
  }, [stages, giftConfig?.mainGiftPhotoIds]);

  // ── DEBUG: ?debug=gift skips to gift-opening screen for testing ──
  const debugPhase =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("debug")
      : null;
  const activePhase = debugPhase === "gift" ? "gift-opening" : state.phase;

  // Resolve defaults
  const resolvedStartAction = useMemo(
    () => startAction ?? getDefaultStartAction(occasion),
    [startAction, occasion],
  );

  useEffect(() => {
    if (activePhase === "start" && resolvedStartAction.type === "none") {
      actions.next();
    }
  }, [activePhase, resolvedStartAction, actions]);

  // ── Render current screen ───────────────────────

  const renderScreen = () => {
    switch (activePhase) {
      // ── Common Beginning (Screens 1-5) ──

      case "introduction":
        return (
          <IntroductionScreen
            recipientName={recipientName}
            senderName={senderName}
            occasion={occasion}
            gateType={gateType}
            customDescription={customCopy?.introDescription}
            onNext={actions.next}
            primaryColor={theme.colors.primary}
            secondaryColor={theme.colors.secondary}
            backgroundColor={theme.colors.background}
            foregroundColor={theme.colors.foreground}
          />
        );

      case "start":
        return (
          <StartScreen
            recipientName={recipientName}
            recipientNickname={recipientNickname}
            startAction={resolvedStartAction}
            customGreeting={customCopy?.startGreeting}
            onNext={actions.next}
            onBack={actions.back}
            primaryColor={theme.colors.primary}
            secondaryColor={theme.colors.secondary}
            backgroundColor={theme.colors.background}
            foregroundColor={theme.colors.foreground}
          />
        );

      case "facts":
        return (
          <FancyFactsStage
            facts={facts}
            flowMode={normalizedFlowMode}
            onAdvance={actions.next}
            onBack={actions.back}
          />
        );

      case "gift-opening":
        return (
          <GiftOpeningScreen
            onNext={actions.next}
            onBack={actions.back}
            recipientName={recipientName}
            recipientNickname={recipientNickname}
            occasion={occasion}
            senderName={senderName}
            senderNickname={senderNickname}
            customBoxIntro={customCopy?.giftBoxIntro}
            customGiftsForYou={customCopy?.giftsForYou}
            primaryColor={theme.colors.primary}
            secondaryColor={theme.colors.secondary}
            backgroundColor={theme.colors.background}
          />
        );

      // ── Chapters (Screens 6-10) ──

      case "chapters":
        switch (normalizedFlowMode) {
          case "click-through":
            return (
              <ClickThrough
                chapterIndex={state.chapterIndex}
                giftSubScreen={state.giftSubScreen}
                stages={stages}
                giftConfig={giftConfig}
                customCopy={customCopy}
                recipientName={recipientName}
                senderName={senderName}
                recipientNickname={recipientNickname}
                senderNickname={senderNickname}
                primaryColor={primaryColor}
                onNext={actions.next}
                onBack={actions.back}
                onNextGiftSubScreen={actions.nextGiftSubScreen}
              />
            );
          case "scroll":
            return (
              <ScrollMode
                stages={stages}
                giftConfig={giftConfig}
                customCopy={customCopy}
                recipientName={recipientName}
                senderName={senderName}
                recipientNickname={recipientNickname}
                senderNickname={senderNickname}
                primaryColor={primaryColor}
                giftSubScreen={state.giftSubScreen}
                onNextGiftSubScreen={actions.nextGiftSubScreen}
                onSectionVisible={actions.observeChapter}
                onComplete={actions.next}
              />
            );
          case "interactive":
            return (
              <InteractiveMode
                stages={stages}
                giftConfig={giftConfig}
                customCopy={customCopy}
                recipientName={recipientName}
                senderName={senderName}
                recipientNickname={recipientNickname}
                senderNickname={senderNickname}
                primaryColor={primaryColor}
                giftSubScreen={state.giftSubScreen}
                onNextGiftSubScreen={actions.nextGiftSubScreen}
                observeChapter={actions.observeChapter}
                onComplete={() => actions.goToPhase("closing")}
              />
            );
        }
        break;

      // ── Closing (Screen 11) ──

      case "closing":
        return (
          <ClosingScreen
            senderName={senderName}
            recipientName={recipientName}
            senderNickname={senderNickname}
            recipientNickname={recipientNickname}
            occasion={occasion}
            customHeadline={customCopy?.closingHeadline}
            customThankYou={customCopy?.closingThankYou}
            facts={facts}
            onRestart={actions.restart}
            primaryColor={theme.colors.primary}
            secondaryColor={theme.colors.secondary}
            backgroundColor={theme.colors.background}
            foregroundColor={theme.colors.foreground}
          />
        );
    }
  };

  return (
    <div
      // overflow-x-hidden (not overflow-hidden): vertical page scroll must
      // work on mobile so tall chapters (song video card) reach the fold
      className="relative min-h-screen overflow-x-hidden"
      style={{
        ...themeToCSSVars(theme),
        backgroundColor: theme.colors.background,
        fontFamily: `var(--wish-font-body), Inter, sans-serif`,
      }}
    >
      {/* ── Overlays ──────────────────────────────── */}
      {wishId && wishSlug && (
        <WishLiveSync
          wishId={wishId}
          wishSlug={wishSlug}
          wishVersion={wishVersion}
        />
      )}
      {musicUrl && (
        <MusicPlayer
          src={musicUrl}
          startPlaying={activePhase !== "introduction"}
          hasBottomNav={activePhase === "chapters" && normalizedFlowMode === "click-through"}
          showMascot={!characterGif}
          onPlayingChange={setIsMusicPlaying}
        />
      )}
      {characterGif && activePhase !== "introduction" && (
        <CharacterGif
          {...characterGif}
          hasBottomNav={activePhase === "chapters" && normalizedFlowMode === "click-through"}
          hasMusicPlayer={Boolean(musicUrl)}
          isMusicPlaying={isMusicPlaying}
        />
      )}
      {activePhase !== "introduction" && (
        <Decorations
          config={
            decorations && decorations.elements.length > 0
              ? decorations
              : {
                  elements: [
                    (theme.decorations?.style as import("@/types/wish").DecorationElement) ||
                      "sparkles",
                  ],
                  density: theme.decorations?.density ?? "subtle",
                }
          }
        />
      )}

      {/* ── Progress Bar (chapters phase only) ────── */}
      <AnimatePresence>
        {activePhase === "chapters" && (
          <motion.div
            className="fixed left-0 right-0 top-0 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div
              className="h-1 w-full"
              style={{ backgroundColor: `${theme.colors.secondary}30` }}
            >
              <motion.div
                className="h-full"
                style={{ backgroundColor: theme.colors.primary }}
                animate={{ width: `${state.progress * 100}%` }}
                transition={{ type: "spring", stiffness: 200, damping: 25 }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Screen Content ────────────────────────── */}
      <AnimatePresence mode="wait">
        <motion.div
          // giftSubScreen intentionally NOT in the key — GiftChapter owns its
          // sub-screen transitions internally; remounting here would wipe
          // chapter state (e.g. won spin-wheel rewards) on every sub-screen change.
          // Scroll and interactive modes also exclude chapterIndex:
          // observeChapter updates it on scroll/open, and a key change would
          // remount the whole page (scroll jumps to top; interactive grid
          // and visited-chapter overlay state would be wiped).
          key={
            normalizedFlowMode === "click-through"
              ? `${activePhase}-${state.chapterIndex}`
              : activePhase
          }
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="min-h-screen w-full"
        >
          {renderScreen()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

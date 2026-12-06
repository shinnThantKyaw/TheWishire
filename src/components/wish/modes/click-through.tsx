"use client";

import { useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import type { ChapterIndex, GiftSubScreen } from "@/types/experience";
import { CHAPTER_NAMES, TOTAL_CHAPTERS, GIFT_CHAPTER_INDEX, POEM_CHAPTER_INDEX } from "@/types/experience";
import { hasGiftChapterContent, nextActiveChapter } from "@/lib/experience-state";
import { LetterChapter } from "../chapters/letter-chapter";
import { PhotosChapter } from "../chapters/photos-chapter";
import { PoemChapter } from "../chapters/poem-chapter";
import { SongChapter } from "../chapters/song-chapter";
import { TimelineChapter } from "../chapters/timeline-chapter";
import { GiftChapter } from "../chapters/gift-chapter";
import { copy } from "@/config/copy";
import type { MergedStage } from "@/types/wish";
import type { GiftChapterConfig, WishCustomCopy } from "@/types/wish";

interface ClickThroughProps {
  chapterIndex: ChapterIndex;
  giftSubScreen: GiftSubScreen;
  stages: MergedStage[];
  giftConfig?: GiftChapterConfig;
  customCopy?: WishCustomCopy;
  recipientName?: string;
  senderName?: string;
  recipientNickname?: string;
  senderNickname?: string;
  primaryColor: string;
  onNext: () => void;
  onBack: () => void;
  onNextGiftSubScreen: () => void;
}

/**
 * Click-through mode container (Screen 6-10).
 * Renders one chapter at a time with Next/Back navigation.
 *
 * In Phase 2.4, this will get:
 * - AnimatePresence slide transitions between chapters
 * - Keyboard arrow support
 * - Smooth slide left/right animations
 */
export const ClickThrough = ({
  chapterIndex,
  giftSubScreen,
  stages,
  giftConfig,
  customCopy,
  recipientName = "",
  senderName = "",
  recipientNickname,
  senderNickname,
  primaryColor,
  onNext,
  onBack,
  onNextGiftSubScreen,
}: ClickThroughProps) => {
  const findStage = (type: string) => stages.find((s) => s.type === type);
  const letterStage = findStage("letter");
  const photosStage = findStage("photos");
  const poemStage = findStage("poem");
  const songStage = findStage("song");
  const timelineStage = findStage("timeline");

  const chapterNames = Object.values(CHAPTER_NAMES);
  // No poem picked → no poem dot and no poem chapter render.
  const hasPoem = Boolean(poemStage?.content.poem);
  // No main gift & no bonus gifts → no gift dot and no gift chapter render.
  const hasGift = hasGiftChapterContent(giftConfig);
  const skippedChapters: ChapterIndex[] = [
    ...(!hasPoem ? [POEM_CHAPTER_INDEX as ChapterIndex] : []),
    ...(!hasGift ? [GIFT_CHAPTER_INDEX as ChapterIndex] : []),
  ];
  const isFirstChapter = chapterIndex === 0;
  const isLastChapter = nextActiveChapter(chapterIndex, skippedChapters) === null;

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") onNext();
      if (e.key === "ArrowLeft" && !isFirstChapter) onBack();
    },
    [onNext, onBack, isFirstChapter],
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="flex min-h-screen flex-col">
      {/* ── Progress Dots ────────────────────────── */}
      <div className="fixed left-0 right-0 top-6 z-50 flex justify-center gap-2">
        {chapterNames.map((_, index) => {
          if (index === POEM_CHAPTER_INDEX && !hasPoem) return null;
          if (index === GIFT_CHAPTER_INDEX && !hasGift) return null;
          const isActive = index === chapterIndex;
          const isPast = index < chapterIndex;

          return (
            <motion.div
              key={index}
              className="h-2 rounded-full"
              animate={{
                width: isActive ? 24 : 8,
                backgroundColor: isPast || isActive ? primaryColor : `${primaryColor}40`,
                opacity: isPast ? 0.5 : isActive ? 1 : 0.3,
              }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            />
          );
        })}
      </div>

      {/* ── Chapter Content ──────────────────────── */}
      {/* pb clears the fixed bottom nav so tall chapters (photo book) can scroll fully into view */}
      <div className="flex-1 pt-16 pb-28">
        <AnimatePresence mode="wait">
          <motion.div
            key={chapterIndex}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ type: "spring", stiffness: 200, damping: 25 }}
          >
            {chapterIndex === 0 && (
              <LetterChapter
                letter={letterStage?.content.letter}
                recipientName={recipientName}
                recipientNickname={recipientNickname}
                primaryColor={primaryColor}
              />
            )}
            {chapterIndex === 1 && (
              <PhotosChapter
                photos={photosStage?.content.photos ?? []}
                videoUrl={photosStage?.content.videoUrl}
                customTitle={customCopy?.photosTitle}
                customSubtitle={customCopy?.photosSubtitle}
                senderName={senderName}
                recipientName={recipientName}
                senderNickname={senderNickname}
                recipientNickname={recipientNickname}
                primaryColor={primaryColor}
              />
            )}
            {chapterIndex === POEM_CHAPTER_INDEX && hasPoem && (
              <PoemChapter
                poem={poemStage?.content.poem}
                recipientName={recipientName}
                recipientNickname={recipientNickname}
                primaryColor={primaryColor}
              />
            )}
            {chapterIndex === 3 && (
              <SongChapter
                song={songStage?.content.song}
                recipientName={recipientName}
                recipientNickname={recipientNickname}
                primaryColor={primaryColor}
              />
            )}
            {chapterIndex === 4 && (
              <TimelineChapter
                entries={timelineStage?.content.memoryTimeline ?? []}
                customTitle={customCopy?.timelineTitle}
                customSubtitle={customCopy?.timelineSubtitle}
                recipientName={recipientName}
                senderName={senderName}
                recipientNickname={recipientNickname}
                senderNickname={senderNickname}
                primaryColor={primaryColor}
              />
            )}
            {chapterIndex === GIFT_CHAPTER_INDEX && (
              <GiftChapter
                giftSubScreen={giftSubScreen}
                config={giftConfig}
                customIntro={customCopy?.giftChapterIntro}
                customIntroSub={customCopy?.giftChapterIntroSub}
                customLikeQuestion={customCopy?.mainGiftLikeQuestion}
                recipientName={recipientName}
                senderName={senderName}
                recipientNickname={recipientNickname}
                senderNickname={senderNickname}
                onNextSubScreen={onNextGiftSubScreen}
                primaryColor={primaryColor}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ── Bottom Navigation ────────────────────── */}
      <div className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-between border-t px-4 py-3 backdrop-blur-sm"
        style={{
          backgroundColor: "rgba(255,255,255,0.9)",
          borderColor: `${primaryColor}15`,
        }}
      >
        {/* Back button */}
        <motion.button
          onClick={onBack}
          disabled={isFirstChapter && giftSubScreen === "challenge"}
          className="rounded-full border px-4 py-2 text-sm font-medium disabled:opacity-30"
          style={{
            borderColor: `${primaryColor}30`,
            color: primaryColor,
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          ← Back
        </motion.button>

        {/* Chapter counter */}
        <span className="text-xs font-medium" style={{ opacity: 0.5 }}>
          {chapterIndex + 1}/{TOTAL_CHAPTERS}
        </span>

        {/* Next button */}
        <motion.button
          onClick={isLastChapter ? onNext : onNext}
          className="rounded-full px-4 py-2 text-sm font-semibold text-white shadow-lg"
          style={{
            background: `linear-gradient(135deg, ${primaryColor}, ${primaryColor}cc)`,
            boxShadow: `0 4px 16px ${primaryColor}40`,
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {isLastChapter ? copy.modes.finishArrow : copy.common.nextArrow}
        </motion.button>
      </div>
    </div>
  );
};

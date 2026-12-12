"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Gamepad2,
  Heart,
  Home as HomeIcon,
  Link2,
  Loader2,
  PenLine,
  Share2,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { StartCreatingButton } from "@/components/start-creating-button";
import { VpnNoticeBanner } from "@/components/auth/vpn-notice-banner";
import { useLandingLanguage } from "@/components/landing/language-provider";
import { displayFont } from "@/components/landing/display-font";

/** Pill badge above each section heading. */
const eyebrowClass =
  "inline-flex items-center gap-1.5 rounded-full border border-rose-200/80 bg-rose-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-rose-600 dark:border-rose-900/80 dark:bg-rose-950/50 dark:text-rose-300";

/** Gradient icon tile shared by audience / step / feature cards. */
const iconTileClass =
  "mb-4 inline-flex rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 p-3 text-white shadow-md shadow-rose-500/30 transition-transform duration-300 group-hover:scale-105";

/** Standard card shell: layered border, hover lift + rose glow. */
const cardShellClass =
  "group relative overflow-hidden rounded-2xl border border-border/70 bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-rose-300/70 hover:shadow-lg hover:shadow-rose-500/10 dark:hover:border-rose-800/70";

/** Icons aligned by index with the translated copy arrays. */
const audienceIcons: readonly LucideIcon[] = [Heart, Users, HomeIcon];
const stepIcons: readonly LucideIcon[] = [Zap, PenLine, Gamepad2, Share2];
// Feature order: easy to create · emotional · challenges · share
const featureIcons: readonly LucideIcon[] = [Zap, Heart, Gamepad2, Link2];
const FEATURE_HIGHLIGHT_INDEX = 1;

/**
 * Landing page body (hero → footer). Text comes from the language
 * dictionary so the EN/မြန်မာ switch updates everything instantly;
 * icons stay here because they are language-independent.
 */
export const LandingContent = () => {
  const { lang, t } = useLandingLanguage();
  const isMy = lang === "my";
  const headingStyle = isMy
    ? { fontFamily: "var(--font-padauk), var(--font-geist-sans), sans-serif" }
    : displayFont;
  const h2Class = isMy
    ? "mt-4 text-2xl font-bold leading-[1.55] tracking-normal sm:text-3xl sm:leading-[1.5]"
    : "mt-4 text-3xl font-bold tracking-tight sm:text-4xl";
  const [goingToDashboard, setGoingToDashboard] = useState(false);

  useEffect(() => {
    if (!goingToDashboard) return;
    const timer = setTimeout(() => setGoingToDashboard(false), 10_000);
    return () => clearTimeout(timer);
  }, [goingToDashboard]);

  return (
    <>
      <main id="main" className="flex-1">
        {/* ── Hero ──────────────────────────────────────── */}
        <section className="relative overflow-hidden bg-gradient-to-b from-rose-50 via-background to-background dark:from-rose-950/25 dark:via-background dark:to-background">
          {/* Decorative orbs + confetti (hidden from AT, motion-safe) */}
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-rose-400/25 blur-3xl dark:bg-rose-600/15" />
            <div className="absolute -right-24 -top-16 h-72 w-72 rounded-full bg-pink-400/25 blur-3xl dark:bg-pink-600/15" />
            <span className="absolute left-[12%] top-[22%] h-2.5 w-2.5 rotate-12 rounded-sm bg-rose-400/70 motion-safe:animate-pulse" />
            <span className="absolute right-[14%] top-[30%] h-2 w-2 rounded-full bg-amber-400/80" />
            <span className="absolute left-[20%] top-[64%] h-2 w-2 rounded-full bg-pink-400/70" />
            <span className="absolute right-[22%] top-[62%] h-3 w-3 rotate-45 rounded-sm bg-rose-300/60 dark:bg-rose-400/40" />
          </div>

          <div className="relative mx-auto max-w-4xl px-4 pt-10 pb-14 text-center sm:pt-14 sm:pb-20">
            <Image
              src="/Logo/LogoWithText.png"
              alt="Wishire — surprise gift box with a letter"
              width={1254}
              height={1254}
              priority
              className="mx-auto mb-6 h-36 w-auto sm:h-44 lg:h-52"
            />
            {/* Badge: pill on one line (sm+); wrapped text becomes a
                rounded rectangle on phones — a multi-line pill looks broken. */}
            <p className="mb-5 inline-flex max-w-full items-start gap-2 rounded-2xl border border-rose-200/80 bg-white/70 px-4 py-1.5 text-left text-sm font-medium text-rose-600 shadow-sm backdrop-blur dark:border-rose-900/80 dark:bg-rose-950/40 dark:text-rose-300 sm:items-center sm:rounded-full sm:text-center">
              <Heart aria-hidden className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0" />
              <span>
                <strong className="font-bold">Wishire</strong> · {t.hero.badge}
              </span>
            </p>
            <h1
              style={headingStyle}
              className={
                isMy
                  ? "mx-auto max-w-3xl text-2xl font-bold leading-[1.65] tracking-normal sm:text-3xl sm:leading-[1.6] lg:text-[2.35rem] lg:leading-[1.55]"
                  : "text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl"
              }
            >
              {t.hero.headlineBefore}{" "}
              <span className="text-rose-600 dark:text-rose-400">
                {t.hero.headlineAccent}
              </span>{" "}
              {t.hero.headlineAfter}
            </h1>
            <p
              className={`mx-auto mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg ${
                isMy ? "leading-[1.85]" : ""
              }`}
            >
              {t.hero.sub}
            </p>

            <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <StartCreatingButton buttonClassName="h-12 px-6 text-base">
                {t.hero.startCreating}
              </StartCreatingButton>
              <Button
                size="lg"
                variant="outline"
                render={<Link href="/dashboard" onClick={() => setGoingToDashboard(true)} />}
                aria-busy={goingToDashboard}
                className="h-12 px-6 text-base"
              >
                {goingToDashboard && (
                  <Loader2 aria-hidden className="mr-2 h-4 w-4 animate-spin" />
                )}
                {t.hero.goToDashboard}
              </Button>
            </div>

            <div className="mt-4 flex justify-center">
              <VpnNoticeBanner variant="inline" />
            </div>

            <ul className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              {t.hero.trust.map((point) => (
                <li
                  key={point}
                  className="flex items-center gap-2 rounded-full border border-border/70 bg-card/80 px-3.5 py-1.5 text-sm text-foreground/80 shadow-sm backdrop-blur"
                >
                  <Check
                    aria-hidden
                    className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
                  />
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── What is Wishire ───────────────────────────── */}
        <section
          id="about"
          aria-labelledby="about-heading"
          className="scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20"
        >
          <div className="mx-auto max-w-3xl text-center">
            <p className={eyebrowClass}>{t.about.eyebrow}</p>
            <h2
              id="about-heading"
              style={headingStyle}
              className={h2Class}
            >
              {t.about.title}
            </h2>
            <p
              className={`mt-4 text-base text-muted-foreground sm:text-lg ${
                isMy ? "leading-[1.9]" : "leading-relaxed"
              }`}
            >
              {t.about.p1}
            </p>
            <p
              className={`mt-3 text-base text-muted-foreground sm:text-lg ${
                isMy ? "leading-[1.9]" : "leading-relaxed"
              }`}
            >
              {t.about.p2}
            </p>
          </div>
        </section>

        {/* ── Who it's for ───────────────────────────────── */}
        <section
          id="for-who"
          aria-labelledby="for-who-heading"
          className="scroll-mt-20 bg-muted/40 px-4 py-16 dark:bg-muted/15 sm:px-6 sm:py-20"
        >
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className={eyebrowClass}>{t.audiences.eyebrow}</p>
              <h2
                id="for-who-heading"
                style={headingStyle}
                className={h2Class}
              >
                {t.audiences.title}
              </h2>
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-3">
              {t.audiences.items.map(({ title, description }, index) => {
                const Icon = audienceIcons[index];
                return (
                  <div key={title} className={`${cardShellClass} h-full`}>
                    <div
                      aria-hidden
                      className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-500 via-pink-500 to-rose-400 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    />
                    <div
                      aria-hidden
                      className="absolute -right-14 -top-14 h-36 w-36 rounded-full bg-rose-500/5 blur-2xl transition-colors duration-300 group-hover:bg-rose-500/10 dark:bg-rose-500/10"
                    />
                    <div className="relative">
                      <div className={iconTileClass}>
                        <Icon aria-hidden className="h-5 w-5" />
                      </div>
                      <h3 className="font-semibold">{title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── How it works ──────────────────────────────── */}
        <section
          id="how"
          aria-labelledby="how-heading"
          className="scroll-mt-20 px-4 py-16 sm:px-6 sm:py-20"
        >
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className={eyebrowClass}>{t.steps.eyebrow}</p>
              <h2
                id="how-heading"
                style={headingStyle}
                className={h2Class}
              >
                {t.steps.title}
              </h2>
            </div>
            <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {t.steps.items.map(({ title, description }, index) => {
                const Icon = stepIcons[index];
                return (
                  <li
                    key={title}
                    className={`relative ${
                      index < t.steps.items.length - 1
                        ? "after:hidden after:content-[''] lg:after:absolute lg:after:left-full lg:after:top-1/2 lg:after:ml-2 lg:after:-mt-1 lg:after:block lg:after:h-2.5 lg:after:w-2.5 lg:after:rotate-45 lg:after:border-r-2 lg:after:border-t-2 lg:after:border-rose-300 dark:lg:after:border-rose-700"
                        : ""
                    }`}
                  >
                    <div className={`${cardShellClass} h-full`}>
                      <span
                        style={displayFont}
                        aria-hidden
                        className="absolute right-4 top-2 text-4xl font-bold text-rose-500/15 dark:text-rose-400/20"
                      >
                        0{index + 1}
                      </span>
                      <div className="relative">
                        <div className={iconTileClass}>
                          <Icon aria-hidden className="h-5 w-5" />
                        </div>
                        <h3 className="font-semibold">{title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                          {description}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* ── Features ──────────────────────────────────── */}
        <section
          id="features"
          aria-labelledby="features-heading"
          className="scroll-mt-20 bg-muted/40 px-4 py-16 dark:bg-muted/15 sm:px-6 sm:py-20"
        >
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className={eyebrowClass}>{t.features.eyebrow}</p>
              <h2
                id="features-heading"
                style={headingStyle}
                className={h2Class}
              >
                {t.features.title}
              </h2>
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {t.features.items.map(({ title, description }, index) => {
                const Icon = featureIcons[index];
                const featured = index === FEATURE_HIGHLIGHT_INDEX;
                return featured ? (
                  <div
                    key={title}
                    className="group relative h-full overflow-hidden rounded-2xl bg-gradient-to-br from-rose-600 via-pink-600 to-rose-500 p-6 text-white shadow-lg shadow-rose-500/25 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-rose-500/35"
                  >
                    <div
                      aria-hidden
                      className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-white/10 blur-2xl"
                    />
                    <div
                      aria-hidden
                      className="absolute -bottom-20 -left-10 h-44 w-44 rounded-full bg-white/10 blur-2xl"
                    />
                    <div className="relative">
                      <div className="mb-4 inline-flex rounded-xl bg-white/20 p-3 text-white shadow-inner backdrop-blur-sm transition-transform duration-300 group-hover:scale-105">
                        <Icon aria-hidden className="h-5 w-5" />
                      </div>
                      <h3 className="font-semibold">{title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-rose-100">
                        {description}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div key={title} className={`${cardShellClass} h-full`}>
                    <div
                      aria-hidden
                      className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-500 via-pink-500 to-rose-400 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    />
                    <div
                      aria-hidden
                      className="absolute -right-14 -top-14 h-36 w-36 rounded-full bg-rose-500/5 blur-2xl transition-colors duration-300 group-hover:bg-rose-500/10 dark:bg-rose-500/10"
                    />
                    <div className="relative">
                      <div className={iconTileClass}>
                        <Icon aria-hidden className="h-5 w-5" />
                      </div>
                      <h3 className="font-semibold">{title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── Final CTA ─────────────────────────────────── */}
        <section
          aria-labelledby="cta-heading"
          className="px-4 py-16 sm:px-6 sm:py-20"
        >
          <div className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl bg-gradient-to-br from-rose-600 via-pink-600 to-rose-500 px-6 py-14 text-center shadow-xl shadow-rose-500/25 sm:px-12 sm:py-16">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-15"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.9) 1px, transparent 0)",
                backgroundSize: "22px 22px",
              }}
            />
            <div
              aria-hidden
              className="absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl"
            />
            <div
              aria-hidden
              className="absolute -bottom-20 -right-12 h-56 w-56 rounded-full bg-white/10 blur-2xl"
            />
            <div className="relative mx-auto max-w-2xl">
              <h2
                id="cta-heading"
                style={headingStyle}
                className={
                  isMy
                    ? "text-2xl font-bold leading-[1.55] tracking-normal text-white sm:text-3xl sm:leading-[1.5]"
                    : "text-3xl font-bold tracking-tight text-white sm:text-4xl"
                }
              >
                {t.cta.title}
              </h2>
              <p
                className={`mt-3 text-base text-rose-100 sm:text-lg ${
                  isMy ? "leading-[1.85]" : ""
                }`}
              >
                {t.cta.subtitle}
              </p>
              <div className="mt-8 flex flex-col items-center gap-3">
                <StartCreatingButton buttonClassName="h-12 bg-white px-6 text-base text-rose-700 shadow-lg shadow-rose-900/20 hover:bg-rose-50 dark:bg-white dark:text-rose-700">
                  {t.cta.button}
                </StartCreatingButton>
                <p className="text-xs font-medium text-white/90">
                  {t.vpnNotice.short}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ──────────────────────────────────────── */}
      <footer className="border-t border-border bg-background">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2" aria-label="Wishire home">
              <Image
                src="/Logo/Logo.png"
                alt=""
                width={500}
                height={500}
                className="h-7 w-7"
              />
              <span
                style={displayFont}
                className="text-base font-semibold text-rose-600 dark:text-rose-400"
              >
                Wishire
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
              {t.footer.tagline}
            </p>
          </div>

          <nav aria-label="Product">
            <h3 className="text-sm font-semibold">{t.footer.product}</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <a
                  href="#about"
                  className="transition-colors hover:text-foreground"
                >
                  {t.footer.about}
                </a>
              </li>
              <li>
                <a
                  href="#how"
                  className="transition-colors hover:text-foreground"
                >
                  {t.footer.how}
                </a>
              </li>
              <li>
                <a
                  href="#features"
                  className="transition-colors hover:text-foreground"
                >
                  {t.footer.features}
                </a>
              </li>
              <li>
                <Link
                  href="/dashboard"
                  className="transition-colors hover:text-foreground"
                >
                  {t.footer.dashboard}
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Account">
            <h3 className="text-sm font-semibold">{t.footer.account}</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <Link
                  href="/login"
                  className="transition-colors hover:text-foreground"
                >
                  {t.footer.signIn}
                </Link>
              </li>
              <li>
                <Link
                  href="/signup"
                  className="transition-colors hover:text-foreground"
                >
                  {t.footer.createAccount}
                </Link>
              </li>
              <li>
                <StartCreatingButton buttonClassName="min-h-11 px-3">
                  <span className="inline-flex items-center gap-1.5">
                    {t.footer.startCreating}
                    <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                  </span>
                </StartCreatingButton>
              </li>
            </ul>
          </nav>
        </div>

        <div className="border-t border-border/60 py-4 text-center text-sm text-muted-foreground">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4">
            <span>
              © {new Date().getFullYear()} Wishire. {t.footer.rights}
            </span>
            <Link
              href="/privacy"
              className="transition-colors hover:text-foreground hover:underline"
            >
              {t.footer.privacy}
            </Link>
            <Link
              href="/terms"
              className="transition-colors hover:text-foreground hover:underline"
            >
              {t.footer.terms}
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
};

"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Check, Languages, LogOut, Menu, Moon, Sun, X } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { StartCreatingButton } from "@/components/start-creating-button";
import { startNavigationProgress } from "@/components/navigation-progress";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { langLabels, langNames, landingLangs } from "@/config/landing-copy";
import { useLandingLanguage } from "@/components/landing/language-provider";
import { displayFont } from "@/components/landing/display-font";

const primaryLinks = [
  { href: "#about", labelKey: "about" as const },
  { href: "#how", labelKey: "how" as const },
  { href: "#features", labelKey: "features" as const },
];

/**
 * Landing header: scroll-aware glass bar, logo + gradient wordmark,
 * animated nav underlines, theme toggle, EN/မြန်မာ dropdown, mobile menu.
 *
 * Auth state: anonymous / no session → "Sign In" ghost button.
 * Claimed account → avatar initials button + profile dropdown
 * (Dashboard, New Wish, Sign Out).
 */
export const LandingHeader = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  // undefined = auth not yet resolved (loading); null = no claimed session
  const [authUser, setAuthUser] = useState<User | null | undefined>(undefined);

  const { resolvedTheme, setTheme } = useTheme();
  const { lang, setLang, t } = useLandingLanguage();
  const langRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Mount + scroll listener
  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Resolve auth state: only claimed (non-anonymous) users get the avatar.
  // Anonymous users see Sign In so they can claim their account.
  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(({ data: { user } }) => {
      setAuthUser(user?.is_anonymous ? null : (user ?? null));
    });

    // Keep the header in sync when the user signs in / out in another tab
    // or completes the magic-link flow.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_, session) => {
      const user = session?.user ?? null;
      setAuthUser(user?.is_anonymous ? null : user);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Close language dropdown on outside click or Escape.
  useEffect(() => {
    if (!langOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLangOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [langOpen]);

  // Close profile dropdown on outside click or Escape.
  useEffect(() => {
    if (!profileOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProfileOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [profileOpen]);

  const isDark = mounted && resolvedTheme === "dark";

  const handleToggleTheme = () => setTheme(isDark ? "light" : "dark");

  const handleLangPick = (next: (typeof landingLangs)[number]) => {
    setLang(next);
    setLangOpen(false);
  };

  const handleSignOut = async () => {
    setProfileOpen(false);
    setMenuOpen(false);
    const supabase = createClient();
    await supabase.auth.signOut();
    setAuthUser(null);
    startNavigationProgress();
    router.push("/");
    router.refresh(); // revalidate server components (dashboard layout, etc.)
  };

  /** First character of email, uppercased — used as avatar initials. */
  const avatarInitial = authUser?.email?.charAt(0).toUpperCase() ?? "?";

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-all duration-300",
        scrolled
          ? "border-border/60 bg-background/90 shadow-[0_8px_30px_-16px_rgba(0,0,0,0.22)] backdrop-blur-xl"
          : "border-transparent bg-background/70 backdrop-blur-md",
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand */}
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2 sm:gap-2.5"
          aria-label="Wishire home"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-50 to-pink-100 ring-1 ring-rose-200/70 shadow-sm transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-md dark:from-rose-950/60 dark:to-pink-950/50 dark:ring-rose-900/70">
            <Image
              src="/Logo/Logo.png"
              alt=""
              width={500}
              height={500}
              className="size-7 sm:size-[30px]"
            />
          </span>
          <span
            style={displayFont}
            className="bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-lg font-semibold text-transparent sm:text-2xl dark:from-rose-400 dark:to-pink-400"
          >
            Wishire
          </span>
        </Link>

        {/* Desktop nav */}
        <nav aria-label="Primary" className="hidden items-center lg:flex">
          {primaryLinks.map(({ href, labelKey }) => (
            <a
              key={href}
              href={href}
              className="group relative whitespace-nowrap px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {t.nav[labelKey]}
              <span
                aria-hidden
                className="absolute inset-x-3 -bottom-0.5 h-0.5 origin-left scale-x-0 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 transition-transform duration-300 group-hover:scale-x-100"
              />
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Theme toggle */}
          <Button
            variant="ghost"
            size="icon-lg"
            className="size-10"
            onClick={handleToggleTheme}
            aria-label={isDark ? t.nav.switchToLight : t.nav.switchToDark}
            title={isDark ? t.nav.switchToLight : t.nav.switchToDark}
          >
            {isDark ? (
              <Sun className="size-[18px]" />
            ) : (
              <Moon className="size-[18px]" />
            )}
          </Button>

          {/* Language — desktop/tablet; moved into mobile menu below sm */}
          <div ref={langRef} className="relative hidden sm:block">
            <Button
              variant="ghost"
              size="sm"
              aria-haspopup="menu"
              aria-expanded={langOpen}
              onClick={() => setLangOpen((o) => !o)}
              className="gap-1.5 px-2.5"
            >
              <Languages className="size-4" />
              <span className="text-xs font-semibold">{langLabels[lang]}</span>
            </Button>
            {langOpen && (
              <div
                role="menu"
                aria-label="Language"
                className="absolute right-0 top-[calc(100%+6px)] w-40 overflow-hidden rounded-xl border border-border/70 bg-popover p-1 shadow-lg"
              >
                {landingLangs.map((code) => (
                  <button
                    key={code}
                    type="button"
                    role="menuitemradio"
                    aria-checked={lang === code}
                    onClick={() => handleLangPick(code)}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-muted",
                      lang === code && "font-semibold text-rose-600 dark:text-rose-400",
                    )}
                  >
                    {langNames[code]}
                    {lang === code && <Check className="size-4" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Auth: Sign In button OR avatar + profile dropdown ── */}
          {authUser === undefined ? (
            // Auth not yet resolved — invisible placeholder to prevent layout shift
            <div className="size-9 shrink-0" aria-hidden />
          ) : authUser ? (
            // Claimed account → avatar dropdown
            <div ref={profileRef} className="relative">
              <button
                type="button"
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                aria-label={t.nav.openProfile}
                onClick={() => setProfileOpen((o) => !o)}
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-pink-600 text-sm font-semibold text-white shadow-sm ring-2 ring-transparent transition-all hover:shadow-md hover:ring-rose-300 dark:hover:ring-rose-700"
              >
                {avatarInitial}
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  aria-label={t.nav.openProfile}
                  className="absolute right-0 top-[calc(100%+8px)] z-50 w-56 overflow-hidden rounded-xl border border-border/70 bg-popover shadow-lg"
                >
                  {/* Email */}
                  <div className="border-b border-border/60 px-3 py-2.5">
                    <p className="truncate text-xs text-muted-foreground">
                      {authUser.email}
                    </p>
                  </div>

                  {/* Links */}
                  <div className="p-1">
                    <Link
                      href="/dashboard"
                      role="menuitem"
                      onClick={() => setProfileOpen(false)}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-muted"
                    >
                      {t.nav.dashboard}
                    </Link>
                    <Link
                      href="/dashboard/create"
                      role="menuitem"
                      onClick={() => setProfileOpen(false)}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-muted"
                    >
                      {t.nav.newWish}
                    </Link>
                  </div>

                  {/* Sign out */}
                  <div className="border-t border-border/60 p-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-destructive transition-colors hover:bg-muted"
                    >
                      <LogOut className="size-4 shrink-0" />
                      {t.nav.signOut}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            // No claimed session → Sign In ghost button (desktop/tablet)
            <Button
              variant="ghost"
              size="sm"
              render={<Link href="/login" />}
              className="hidden whitespace-nowrap sm:inline-flex"
            >
              {t.nav.signIn}
            </Button>
          )}

          {/* Primary CTA */}
          <StartCreatingButton
            className="flex"
            buttonClassName="min-h-11 px-3.5 shadow-sm shadow-primary/25 hover:shadow-md hover:shadow-primary/30 sm:px-4"
          >
            <span className="hidden sm:inline">{t.nav.startCreating}</span>
            <span className="sm:hidden">{t.nav.startCreatingShort}</span>
          </StartCreatingButton>

          {/* Burger — mobile/tablet */}
          <Button
            variant="ghost"
            size="icon-lg"
            className="size-10 lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="landing-mobile-nav"
            aria-label={menuOpen ? t.nav.closeMenu : t.nav.openMenu}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile menu */}
      <nav
        id="landing-mobile-nav"
        aria-label={t.nav.mobileNav}
        className={cn(
          "mx-auto max-w-6xl overflow-hidden border-t border-border/60 px-4 transition-all duration-200 lg:hidden",
          menuOpen
            ? "max-h-96 pb-4 pt-2 opacity-100"
            : "max-h-0 border-t-0 pt-0 opacity-0",
        )}
      >
        <div className="space-y-1">
          {primaryLinks.map(({ href, labelKey }) => (
            <a
              key={href}
              href={href}
              onClick={() => setMenuOpen(false)}
              className="block rounded-lg px-3 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {t.nav[labelKey]}
            </a>
          ))}
          <Link
            href="/dashboard"
            onClick={() => setMenuOpen(false)}
            className="block rounded-lg px-3 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {t.nav.dashboard}
          </Link>

          {/* Auth row in mobile menu */}
          {authUser ? (
            // Signed-in: show email + sign out
            <div className="border-t border-border/60 pt-3">
              <p className="truncate px-3 pb-1 text-xs text-muted-foreground">
                {authUser.email}
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-destructive transition-colors hover:bg-muted"
              >
                <LogOut className="size-4 shrink-0" />
                {t.nav.signOut}
              </button>
            </div>
          ) : (
            // Guest/no session: show Sign In link
            <Link
              href="/login"
              onClick={() => setMenuOpen(false)}
              className="block rounded-lg px-3 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {t.nav.signIn}
            </Link>
          )}

          {/* Language switcher */}
          <div className="mt-2 flex items-center gap-1.5 border-t border-border/60 px-1 pt-3">
            <Languages aria-hidden className="ml-2 size-4 text-muted-foreground" />
            {landingLangs.map((code) => (
              <button
                key={code}
                type="button"
                aria-pressed={lang === code}
                onClick={() => handleLangPick(code)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                  lang === code
                    ? "bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400"
                    : "text-muted-foreground hover:bg-muted",
                )}
              >
                {langNames[code]}
              </button>
            ))}
          </div>
        </div>
      </nav>
    </header>
  );
};

import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";
import { displayFont } from "@/components/landing/display-font";
import { getSessionUser } from "@/lib/auth";
import { ClaimBanner } from "@/components/auth/claim-banner";
import { DashboardNavButton } from "@/components/dashboard/dashboard-nav-button";
import { NewWishButton } from "@/components/dashboard/new-wish-button";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();

  return (
    <div
      className="relative flex min-h-screen flex-col bg-gradient-to-b from-rose-50/60 via-background to-background dark:from-rose-950/20 dark:via-background dark:to-background"
      style={{ fontFamily: "var(--font-geist-sans), var(--font-padauk), sans-serif" }}
    >
      {/* Subtle ambient glow behind workspace */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-28 -top-24 h-80 w-80 rounded-full bg-rose-300/20 blur-3xl dark:bg-rose-600/10" />
        <div className="absolute -right-24 top-20 h-72 w-72 rounded-full bg-pink-300/20 blur-3xl dark:bg-pink-600/10" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-rose-200/50 bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/65 dark:border-rose-900/35">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2.5"
            aria-label="Wishire home"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-50 to-pink-100 ring-1 ring-rose-200/80 shadow-sm transition-transform duration-200 group-hover:scale-105 dark:from-rose-950/70 dark:to-pink-950/50 dark:ring-rose-900/70">
              <Image
                src="/Logo/Logo.png"
                alt=""
                width={500}
                height={500}
                className="size-5"
              />
            </span>
            <span
              style={displayFont}
              className="bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-lg font-semibold text-transparent dark:from-rose-400 dark:to-pink-400"
            >
              Wishire
            </span>
          </Link>
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {!user && (
              <Link
                href="/login"
                className="rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                Sign in
              </Link>
            )}
            {/* Theme + language — available on every dashboard/editor screen */}
            <div className="flex items-center gap-0.5">
              <ThemeToggle />
              <LanguageSwitcher hideLabelOnMobile />
            </div>
            <DashboardNavButton size="sm" />
            <NewWishButton size="sm" />
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:py-10">
        <ClaimBanner />
        {children}
      </main>
    </div>
  );
}

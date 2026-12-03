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
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2"
            aria-label="Wishire home"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-rose-50 to-pink-100 ring-1 ring-rose-200/70 shadow-sm dark:from-rose-950/60 dark:to-pink-950/50 dark:ring-rose-900/70">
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
              className="bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text font-semibold text-transparent dark:from-rose-400 dark:to-pink-400"
            >
              Wishire
            </span>
          </Link>
          <div className="flex items-center gap-1.5 sm:gap-3">
            {!user && (
              <Link
                href="/login"
                className="text-sm text-muted-foreground hover:text-foreground"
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
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <ClaimBanner />
        {children}
      </main>
    </div>
  );
}

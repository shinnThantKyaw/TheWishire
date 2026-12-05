import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { displayFont } from "@/components/landing/display-font";

interface LegalPageLayoutProps {
  badge: string;
  title: string;
  lastUpdated: string;
  children: React.ReactNode;
}

/** Clean public editorial shell for /privacy and /terms (no auth UI clutter). */
export const LegalPageLayout = ({
  badge,
  title,
  lastUpdated,
  children,
}: LegalPageLayoutProps) => (
  <div className="flex min-h-dvh flex-col bg-gradient-to-b from-rose-50/60 via-background to-background dark:from-rose-950/20">
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
        <Link
          href="/"
          className="flex items-center gap-2.5"
          aria-label="Wishire home"
        >
          <span className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-rose-50 to-pink-100 ring-1 ring-rose-200/80 shadow-xs dark:from-rose-950/60 dark:to-pink-950/50 dark:ring-rose-900/70">
            <Image
              src="/Logo/Logo.png"
              alt="Wishire"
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

        <nav aria-label="Legal navigation" className="flex items-center gap-4 text-sm text-muted-foreground">
          <Link href="/privacy" className="transition-colors hover:text-foreground">
            Privacy Policy
          </Link>
          <Link href="/terms" className="transition-colors hover:text-foreground">
            Terms of Service
          </Link>
        </nav>
      </div>
    </header>

    <main className="flex-1 py-10 sm:py-14">
      <div className="mx-auto max-w-3xl px-4">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to Wishire
        </Link>

        <article className="rounded-3xl border border-rose-200/70 bg-card p-6 shadow-sm sm:p-10 dark:border-rose-900/40">
          <header className="border-b border-border/70 pb-6">
            <span className="inline-flex items-center rounded-full border border-rose-200/80 bg-rose-50 px-3 py-1 text-xs font-semibold tracking-wider text-rose-600 uppercase dark:border-rose-900/70 dark:bg-rose-950/60 dark:text-rose-300">
              {badge}
            </span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              {title}
            </h1>
            <p className="mt-2 text-xs text-muted-foreground">
              Last updated: {lastUpdated}
            </p>
          </header>

          <div className="mt-8 space-y-7 text-sm leading-relaxed text-muted-foreground [&_h2]:mb-2 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-foreground [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
            {children}
          </div>
        </article>
      </div>
    </main>

    <footer className="border-t border-border/60 bg-background py-6 text-center text-xs text-muted-foreground">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-4 px-4">
        <span>© {new Date().getFullYear()} Wishire</span>
        <Link href="/" className="hover:text-foreground hover:underline">
          Home
        </Link>
        <Link href="/privacy" className="hover:text-foreground hover:underline">
          Privacy Policy
        </Link>
        <Link href="/terms" className="hover:text-foreground hover:underline">
          Terms of Service
        </Link>
      </div>
    </footer>
  </div>
);

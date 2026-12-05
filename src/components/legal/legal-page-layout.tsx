import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LandingShell } from "@/components/landing/landing-shell";
import { LandingHeader } from "@/components/landing/landing-header";

interface LegalPageLayoutProps {
  badge: string;
  title: string;
  lastUpdated: string;
  children: React.ReactNode;
}

/** Shared editorial shell for /privacy and /terms. */
export const LegalPageLayout = ({
  badge,
  title,
  lastUpdated,
  children,
}: LegalPageLayoutProps) => (
  <LandingShell>
    <LandingHeader />
    <main className="flex-1 bg-gradient-to-b from-rose-50/60 via-background to-background py-10 sm:py-14 dark:from-rose-950/20">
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
        <Link href="/privacy" className="hover:text-foreground hover:underline">
          Privacy Policy
        </Link>
        <Link href="/terms" className="hover:text-foreground hover:underline">
          Terms of Service
        </Link>
      </div>
    </footer>
  </LandingShell>
);

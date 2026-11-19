import { LanguageProvider } from "@/components/landing/language-provider";
import { LandingShell } from "@/components/landing/landing-shell";
import { LandingHeader } from "@/components/landing/landing-header";
import { LandingContent } from "@/components/landing/landing-content";

/**
 * Landing page: server shell composes the client pieces — language
 * context first so header + content share the EN/မြန်မာ switch.
 */
export default function Home() {
  return (
    <LanguageProvider>
      <LandingShell>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-rose-600 focus:px-4 focus:py-2 focus:text-sm focus:text-white"
        >
          Skip to content
        </a>
        <LandingHeader />
        <LandingContent />
      </LandingShell>
    </LanguageProvider>
  );
}

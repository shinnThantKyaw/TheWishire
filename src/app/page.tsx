import { LandingShell } from "@/components/landing/landing-shell";
import { LandingHeader } from "@/components/landing/landing-header";
import { LandingContent } from "@/components/landing/landing-content";
import { VpnNoticeBanner } from "@/components/auth/vpn-notice-banner";

/**
 * Landing page: server shell composes the client pieces. Language
 * context now lives in the root layout (one provider for the whole
 * app), so header + content + dashboard share the same switch.
 */
export default function Home() {
  return (
    <LandingShell>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-rose-600 focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to content
      </a>
      <LandingHeader />
      <LandingContent />
      <VpnNoticeBanner variant="banner" />
    </LandingShell>
  );
}

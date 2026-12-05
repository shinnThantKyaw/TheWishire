import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/legal/legal-page-layout";

export const metadata: Metadata = {
  title: "Terms of Service — Wishire",
  description:
    "Terms and conditions for creating and sharing digital gift experiences on Wishire.",
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    title: "Terms of Service — Wishire",
    description:
      "Terms and conditions for creating and sharing digital gift experiences on Wishire.",
    url: "/terms",
  },
};

export default function TermsOfServicePage() {
  return (
    <LegalPageLayout
      badge="Legal"
      title="Terms of Service"
      lastUpdated="December 5, 2026"
    >
      <section>
        <h2>1. Acceptance of Terms</h2>
        <p>
          By accessing or using Wishire (
          <span className="font-medium text-foreground">
            https://the-wishire.vercel.app
          </span>
          ), you agree to be bound by these Terms of Service. If you do not
          agree with these terms, please do not use the service.
        </p>
      </section>

      <section>
        <h2>2. Description of Service</h2>
        <p>
          Wishire lets creators design personalized, interactive digital gift
          websites — including letters, photo albums, timelines, poems, music,
          and mini-games — and share them via private links with recipients.
        </p>
      </section>

      <section>
        <h2>3. Accounts &amp; Guest Sessions</h2>
        <ul>
          <li>
            You may create wishes using an anonymous guest session or by signing
            in with an email magic link or Google account.
          </li>
          <li>
            You are responsible for maintaining access to your account and for
            keeping links to your wishes only with intended recipients.
          </li>
        </ul>
      </section>

      <section>
        <h2>4. User Content &amp; Acceptable Use</h2>
        <ul>
          <li>
            You retain full ownership of all text, photos, and personal memories
            you upload to Wishire. By publishing a wish, you grant Wishire a
            limited license strictly to store, host, and display that content to
            anyone opening your wish link.
          </li>
          <li>
            You agree not to upload content that is unlawful, harassing,
            defamatory, infringing on others&apos; intellectual property or
            privacy rights, or containing malware.
          </li>
          <li>
            We reserve the right to remove content or suspend access if it
            violates these terms or applicable laws.
          </li>
        </ul>
      </section>

      <section>
        <h2>5. Deletion &amp; Availability</h2>
        <p>
          You may delete your wishes at any time from your Dashboard. While we
          strive to keep Wishire reliable and available, the service is provided
          on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without
          warranties of uninterrupted uptime.
        </p>
      </section>

      <section>
        <h2>6. Changes &amp; Contact</h2>
        <p>
          We may update these Terms from time to time; continued use of Wishire
          after updates constitutes acceptance of the revised Terms. For
          questions, contact us at{" "}
          <span className="font-medium text-foreground">
            shinthantkyaw1818@gmail.com
          </span>
          .
        </p>
      </section>
    </LegalPageLayout>
  );
}

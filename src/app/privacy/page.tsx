import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/legal/legal-page-layout";

export const metadata: Metadata = {
  title: "Privacy Policy — Wishire",
  description:
    "Learn how Wishire collects, uses, stores, protects, and deletes your account data, Google Sign-In information, and digital gift content.",
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    title: "Privacy Policy — Wishire",
    description:
      "How Wishire collects, uses, protects, and deletes your account information and digital gift content.",
    url: "/privacy",
  },
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      badge="Wishire Legal"
      title="Privacy Policy"
      lastUpdated="December 5, 2026"
    >
      <section>
        <h2>1. Introduction &amp; Scope</h2>
        <p>
          Wishire (&ldquo;Wishire&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;,
          or &ldquo;us&rdquo;) operates the digital greeting and gift website
          builder available at{" "}
          <span className="font-medium text-foreground">
            https://the-wishire.vercel.app
          </span>
          . Wishire enables users to craft interactive, personal celebration
          pages (such as birthday, anniversary, and holiday keepsakes) using
          user-written messages, timelines, poems, music links, and user-uploaded
          photos. Wishire does not generate synthetic imagery or AI media.
        </p>
        <p className="mt-2">
          This Privacy Policy explains what personal data we collect, why we
          collect it, how Google Sign-In data is handled, who processes it on
          our behalf, how long we keep it, and how you can delete your data.
        </p>
      </section>

      <section>
        <h2>2. Information We Collect</h2>
        <ul>
          <li>
            <strong className="text-foreground">
              Account &amp; Google Sign-In information:
            </strong>{" "}
            If you sign in with Google or an email magic link, we collect your
            email address, authentication user ID, and basic profile display
            information (such as your name and avatar URL if provided by Google)
            via Supabase Authentication.
          </li>
          <li>
            <strong className="text-foreground">
              Anonymous guest sessions:
            </strong>{" "}
            If you start creating without signing in, we assign a temporary
            anonymous session identifier stored in browser session cookies so
            your draft wishes persist while you edit.
          </li>
          <li>
            <strong className="text-foreground">
              User-created wish content &amp; uploaded media:
            </strong>{" "}
            Text, names, nicknames, birthdates, custom messages, poems, timeline
            entries, mini-game settings, and photographs you voluntarily upload
            to compose your digital gift websites.
          </li>
          <li>
            <strong className="text-foreground">
              Essential technical &amp; security data:
            </strong>{" "}
            Essential authentication cookies, language/theme preferences stored
            in local storage, and standard HTTP request logs used strictly for
            reliability, security, and rate limiting.
          </li>
        </ul>
      </section>

      <section>
        <h2>3. How We Use Your Information</h2>
        <ul>
          <li>
            To authenticate your account and give you access to your Wishire
            Dashboard and saved drafts across devices.
          </li>
          <li>
            To store, assemble, preview, and publish your digital gift websites
            at the share links you choose to send to recipients.
          </li>
          <li>
            To prevent spam, unauthorized access, and abuse through rate
            limiting and server error monitoring.
          </li>
          <li>
            To respond to support, privacy, or account-deletion requests.
          </li>
        </ul>
      </section>

      <section>
        <h2>4. Google API Services User Data Policy &amp; Limited Use</h2>
        <p>
          When you choose &ldquo;Sign in with Google&rdquo; or &ldquo;Link
          Google&rdquo;, Wishire requests only standard authentication scopes (
          <code>openid</code>, <code>email</code>, and basic{" "}
          <code>profile</code>) through Supabase Auth. We use this information
          exclusively to verify your identity and associate your created wishes
          with your Wishire account.
        </p>
        <ul>
          <li>
            Wishire&apos;s use and transfer to any other app of information
            received from Google APIs will adhere to the{" "}
            <strong className="text-foreground">
              Google API Services User Data Policy
            </strong>
            , including the{" "}
            <strong className="text-foreground">Limited Use</strong>{" "}
            requirements.
          </li>
          <li>
            We never access your Gmail, Google Drive, Google Photos, Calendar,
            or Contacts.
          </li>
          <li>
            We never sell, rent, or transfer your Google user data to third
            parties, data brokers, or advertisers, and we never use Google user
            data to train machine-learning or AI models.
          </li>
        </ul>
      </section>

      <section>
        <h2>5. Data Sharing &amp; Service Providers</h2>
        <p>
          We do not sell your personal information. We share data only with
          essential infrastructure providers acting strictly as processors to
          operate Wishire, or when required by law:
        </p>
        <ul>
          <li>
            <strong className="text-foreground">Supabase:</strong> Provides
            authentication, managed PostgreSQL database storage, and cloud
            object storage for user-uploaded wish media.
          </li>
          <li>
            <strong className="text-foreground">Vercel:</strong> Hosts and
            serves the Wishire web application and serverless API routes.
          </li>
          <li>
            <strong className="text-foreground">Share-link recipients:</strong>{" "}
            Published wishes are accessible to anyone opening the unique share
            URL (<code>/w/...</code>) that you distribute. Draft wishes remain
            private to your account.
          </li>
        </ul>
      </section>

      <section>
        <h2>6. Cookies &amp; Local Storage</h2>
        <p>
          Wishire uses strictly necessary first-party authentication cookies
          (set via Supabase SSR) to maintain signed-in and guest sessions, plus
          browser local/session storage for UI preferences (light/dark theme,
          English/Myanmar display language, and dismissing notices). We do not
          use third-party advertising cookies or cross-site ad trackers.
        </p>
      </section>

      <section>
        <h2>7. Data Security &amp; Retention</h2>
        <p>
          All traffic between your browser, Wishire, Vercel, and Supabase is
          encrypted in transit using HTTPS/TLS. Database access is protected by
          owner-scoped authorization checks on API routes. We retain your wishes
          and account data for as long as your account remains active or until
          you delete them.
        </p>
      </section>

      <section>
        <h2>8. Your Privacy Rights &amp; Data Deletion</h2>
        <ul>
          <li>
            <strong className="text-foreground">Self-service deletion:</strong>{" "}
            You can edit or permanently delete any wish (along with its uploaded
            media) anytime directly from your Wishire Dashboard.
          </li>
          <li>
            <strong className="text-foreground">
              Full account &amp; data deletion:
            </strong>{" "}
            Email{" "}
            <span className="font-medium text-foreground">
              shinthantkyaw1818@gmail.com
            </span>{" "}
            from your account email address to request deletion of your account
            and all associated records; we process deletion requests within 30
            days.
          </li>
          <li>
            <strong className="text-foreground">Revoke Google access:</strong>{" "}
            You may revoke Wishire&apos;s Google Sign-In permission at any time
            from your Google Account{" "}
            <span className="font-medium text-foreground">
              Third-party apps &amp; services
            </span>{" "}
            settings.
          </li>
        </ul>
      </section>

      <section>
        <h2>9. Children&apos;s Privacy</h2>
        <p>
          Wishire is not directed to children under the age of 13 (or the
          applicable minimum digital consent age in your jurisdiction), and we do
          not knowingly collect personal data from children.
        </p>
      </section>

      <section>
        <h2>10. Changes to This Policy &amp; Contact</h2>
        <p>
          We may update this Privacy Policy periodically and will update the
          &ldquo;Last updated&rdquo; date above when changes take effect. If you
          have questions about privacy, security, or data removal, contact:{" "}
          <span className="font-medium text-foreground">
            shinthantkyaw1818@gmail.com
          </span>
          .
        </p>
      </section>
    </LegalPageLayout>
  );
}

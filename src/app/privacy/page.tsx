import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/legal/legal-page-layout";

export const metadata: Metadata = {
  title: "Privacy Policy — Wishire",
  description:
    "How Wishire collects, uses, and protects your account information and digital gift content.",
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      badge="Legal"
      title="Privacy Policy"
      lastUpdated="December 5, 2026"
    >
      <section>
        <h2>1. Overview</h2>
        <p>
          Wishire (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;)
          provides a digital gift creation platform at{" "}
          <span className="font-medium text-foreground">
            https://the-wishire.vercel.app
          </span>{" "}
          where users can build personalized, interactive surprise websites for
          friends and loved ones. This Privacy Policy explains what information
          we collect, how we use it, and your rights over your data.
        </p>
      </section>

      <section>
        <h2>2. Information We Collect</h2>
        <ul>
          <li>
            <strong className="text-foreground">Account information:</strong>{" "}
            When you sign in with Google or via email magic link, we receive
            your email address (and basic Google profile name if provided by
            Google OAuth) through Supabase Authentication to identify your
            account and keep your wishes accessible across devices.
          </li>
          <li>
            <strong className="text-foreground">Guest sessions:</strong> If you
            start creating without signing in, we create a temporary anonymous
            session ID stored in browser cookies so your draft wishes are saved
            until you choose to link an email or Google account.
          </li>
          <li>
            <strong className="text-foreground">Wish content &amp; media:</strong>{" "}
            Letters, names, nicknames, birthdates, timelines, poems, song links,
            mini-game rewards, and photos you upload are stored solely to build
            and display your wish experience.
          </li>
          <li>
            <strong className="text-foreground">Technical data:</strong> Basic
            server logs and essential session cookies needed for authentication,
            security, and rate limiting.
          </li>
        </ul>
      </section>

      <section>
        <h2>3. How We Use Google Sign-In Data</h2>
        <p>
          If you choose to sign in or link your account with Google, Wishire
          requests only basic authentication scopes (your email address and
          public profile identifier) via Supabase Auth. We use this data
          exclusively to authenticate you and associate your created wishes with
          your account. We do not access your Gmail, Google Drive, contacts, or
          other Google services, and we never sell or rent your Google user data
          to third parties or use it for advertising.
        </p>
      </section>

      <section>
        <h2>4. Sharing &amp; Storage</h2>
        <p>
          Published wishes are accessible via their unique share link (
          <code>/w/...</code>) to anyone with whom you share that link. Draft
          wishes remain private to your session. Data is hosted using Supabase
          (PostgreSQL &amp; Object Storage) and Vercel infrastructure.
        </p>
      </section>

      <section>
        <h2>5. Data Retention &amp; Deletion</h2>
        <p>
          You can edit or permanently delete any wish (along with its uploaded
          media) at any time directly from your Wishire Dashboard. If you want
          your entire account and associated data deleted, contact us at{" "}
          <span className="font-medium text-foreground">
            shinthantkyaw1818@gmail.com
          </span>
          .
        </p>
      </section>

      <section>
        <h2>6. Contact Us</h2>
        <p>
          For any questions about this Privacy Policy or your data, please
          contact us at{" "}
          <span className="font-medium text-foreground">
            shinthantkyaw1818@gmail.com
          </span>
          .
        </p>
      </section>
    </LegalPageLayout>
  );
}

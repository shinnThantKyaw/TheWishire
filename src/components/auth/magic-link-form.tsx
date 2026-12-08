"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { VpnNoticeBanner } from "@/components/auth/vpn-notice-banner";
import { createClient } from "@/lib/supabase/client";

interface MagicLinkFormProps {
  mode: "login" | "signup";
}

/**
 * Passwordless email sign-in (magic link) — single auth code path for
 * both returning users and account claims. The link lands on
 * /auth/callback which exchanges the code for a session.
 */
export const MagicLinkForm = ({ mode }: MagicLinkFormProps) => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "sending_email" | "redirecting_google" | "sent"
  >("idle");
  const [error, setError] = useState<string | null>(null);
  const isBusy = status === "sending_email" || status === "redirecting_google";

  useEffect(() => {
    const resetIfRestored = (e: PageTransitionEvent) => {
      if (e.persisted) setStatus("idle");
    };
    window.addEventListener("pageshow", resetIfRestored);
    return () => window.removeEventListener("pageshow", resetIfRestored);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBusy) return;
    setStatus("sending_email");
    setError(null);
    try {
      const supabase = createClient();
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        },
      });
      if (otpError) throw otpError;
      setStatus("sent");
    } catch (err) {
      console.error("Magic link failed:", err);
      setError("Unable to send the sign-in link. Please check your email and try again.");
      setStatus("idle");
    }
  };

  const handleGoogleSignIn = async () => {
    if (isBusy) return;
    setStatus("redirecting_google");
    setError(null);
    try {
      const supabase = createClient();
      const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        },
      });
      if (oauthError) throw oauthError;
      if (data?.url) {
        window.location.assign(data.url);
        return;
      }
      setStatus("idle");
    } catch (err: unknown) {
      console.error("Google sign in failed:", err);
      const raw = err instanceof Error ? err.message : "";
      const message = raw.toLowerCase().includes("not enabled")
        ? "Google sign-in is not enabled yet in Supabase Authentication settings. Please sign in with your email below."
        : raw || "Unable to start Google sign-in. Please try again.";
      setError(message);
      setStatus("idle");
    }
  };

  if (status === "sent") {
    return (
      <div className="space-y-3 text-center" role="status">
        <p className="text-sm font-medium">Check your email</p>
        <p className="text-sm text-muted-foreground">
          We emailed a magic sign-in link to <span className="font-medium">{email}</span>.
          Click the link to continue right away.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setStatus("idle")}
        >
          Use a different email
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <VpnNoticeBanner variant="auth" />
      <Button
        type="button"
        variant="outline"
        className="w-full flex items-center justify-center gap-2"
        onClick={handleGoogleSignIn}
        disabled={isBusy}
      >
        {status === "redirecting_google" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Continuing with Google…
          </>
        ) : (
          <>
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            {mode === "login" ? "Sign in with Google" : "Sign up with Google"}
          </>
        )}
      </Button>

      <div className="relative my-2">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-2 text-muted-foreground">Or continue with email</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </div>
        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={isBusy}>
          {status === "sending_email"
            ? "Sending…"
            : mode === "login"
              ? "Send magic link"
              : "Send sign-up link"}
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          {mode === "login"
            ? "Password-free — we'll email you a secure one-click sign-in link."
            : "No password needed — we'll email you a secure link to activate your account."}
        </p>
      </form>
    </div>
  );
};

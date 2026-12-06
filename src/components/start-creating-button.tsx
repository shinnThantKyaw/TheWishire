"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { startNavigationProgress } from "@/components/navigation-progress";
import { useOptionalLandingLanguage } from "@/components/landing/language-provider";
import { createClient } from "@/lib/supabase/client";

interface StartCreatingButtonProps {
  className?: string;
  /** Applied to the inner Button — hero/footer CTAs need custom size/color. */
  buttonClassName?: string;
  children?: React.ReactNode;
}

/**
 * Model C entry: silently creates an anonymous Supabase session (no login
 * wall) and opens the builder. Returns visitors with an existing session
 * skip straight through. If anonymous sign-in fails (provider disabled),
 * fall back to the login page instead of dead-ending.
 */
export const StartCreatingButton = ({
  className,
  buttonClassName,
  children,
}: StartCreatingButtonProps) => {
  const router = useRouter();
  const langCtx = useOptionalLandingLanguage();
  const isMy = (langCtx?.lang ?? "my") === "my";
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const handleStart = async () => {
    if (loading) return;
    setLoading(true);
    setFailed(false);
    startNavigationProgress();
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        const { error } = await supabase.auth.signInAnonymously();
        if (error) throw error;
      }
      router.push("/dashboard/create");
      // Keep loading=true through navigation — the button must stay
      // disabled (and visibly busy) until this page unmounts.
    } catch (error) {
      console.error("Anonymous sign-in failed:", error);
      setFailed(true);
      setLoading(false);
    }
  };

  return (
    <div className={className}>
      <Button
        size="lg"
        onClick={handleStart}
        disabled={loading}
        aria-busy={loading}
        className={buttonClassName}
      >
        {loading ? (
          <Loader2 aria-hidden className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Sparkles aria-hidden className="mr-2 h-4 w-4" />
        )}
        {children ?? "Start Creating"}
      </Button>
      {failed && (
        <p className="mt-2 text-sm text-destructive" role="alert">
          {isMy
            ? "စတင်မရဖြစ်နေပါသည် — VPN ဖွင့်ထားကြောင်း စစ်ဆေးပြီး ထပ်စမ်းကြည့်ပါ။ "
            : "Couldn't start a session. Make sure your VPN is connected and try again, or try signing in. "}
          <button
            type="button"
            onClick={() => {
              startNavigationProgress();
              router.push("/login");
            }}
            className="underline"
          >
            {isMy ? "Sign in ဝင်မယ်" : "Sign in"}
          </button>
        </p>
      )}
    </div>
  );
};

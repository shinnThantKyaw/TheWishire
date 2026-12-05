"use client";

import Image from "next/image";
import Link from "next/link";
import { Gift, Heart, Sparkles } from "lucide-react";
import { StartCreatingButton } from "@/components/start-creating-button";
import { VpnNoticeBanner } from "@/components/auth/vpn-notice-banner";
import { NewWishButton } from "@/components/dashboard/new-wish-button";
import { displayFont } from "@/components/landing/display-font";
import { useLandingLanguage } from "@/components/landing/language-provider";
import { useBuilderText } from "@/lib/builder-text";

/** Signed-out studio welcome card. */
export const DashboardSignedOut = () => {
  const t = useBuilderText();
  const { lang } = useLandingLanguage();
  const headingStyle = lang === "my" ? undefined : displayFont;

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-rose-200/75 bg-gradient-to-br from-white via-rose-50/85 to-pink-100/60 px-6 py-14 text-center shadow-xl shadow-rose-500/[0.06] sm:px-10 sm:py-18 dark:border-rose-900/45 dark:from-card dark:via-rose-950/35 dark:to-pink-950/20">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.045] dark:opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
            backgroundSize: "22px 22px",
          }}
        />
        <div className="absolute -left-16 -top-16 h-60 w-60 rounded-full bg-rose-400/20 blur-3xl dark:bg-rose-600/15" />
        <div className="absolute -bottom-16 -right-16 h-60 w-60 rounded-full bg-pink-400/20 blur-3xl dark:bg-pink-600/15" />
      </div>

      <div className="relative mx-auto max-w-md space-y-6">
        <div className="mx-auto flex size-22 items-center justify-center rounded-3xl bg-gradient-to-br from-white to-rose-50 shadow-lg shadow-rose-500/15 ring-1 ring-rose-200/80 dark:from-rose-950/70 dark:to-pink-950/50 dark:ring-rose-800/60">
          <Image
            src="/Logo/Logo.png"
            alt="Wishire"
            width={500}
            height={500}
            className="size-14"
          />
        </div>

        <div className="space-y-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200/80 bg-white/80 px-3 py-1 text-[11px] font-semibold tracking-wider text-rose-600 uppercase shadow-2xs backdrop-blur-sm dark:border-rose-900/70 dark:bg-rose-950/60 dark:text-rose-300">
            <Sparkles className="h-3 w-3" />
            {t("Creative Studio", "ဖန်တီးမှု စတူဒီယို")}
          </span>
          <h1
            style={headingStyle}
            className="text-3xl font-bold tracking-tight sm:text-4xl"
          >
            {t("Your Digital Gift Studio", "သင့်ရဲ့ Digital Gift Studio")}
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {t(
              "Start creating anytime — we'll set up a guest session for you with no password required.",
              "Password မလိုဘဲ အခုချက်ချင်း ဧည့်သည်အကောင့်ဖြင့် Wish အသစ်တစ်ခု စတင်ဖန်တီးနိုင်ပါတယ်။",
            )}
          </p>
        </div>

        <div className="flex justify-center">
          <VpnNoticeBanner variant="inline" />
        </div>

        <div className="flex flex-col items-center gap-3 pt-1">
          <StartCreatingButton buttonClassName="h-11 rounded-full px-7 text-sm font-semibold shadow-lg shadow-rose-500/25" />
          <p className="text-sm text-muted-foreground">
            {t("Already have an account?", "အကောင့်ရှိပြီးသားလား?")}{" "}
            <Link
              href="/login"
              className="font-medium text-rose-600 underline-offset-4 hover:underline dark:text-rose-400"
            >
              {t("Sign in", "အကောင့်ဝင်မယ်")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

/** Editorial studio hero banner + unified glass metrics bar for signed-in creators. */
export const DashboardHero = ({
  totalCount,
  publishedCount,
  draftCount,
}: {
  totalCount: number;
  publishedCount: number;
  draftCount: number;
}) => {
  const t = useBuilderText();
  const { lang } = useLandingLanguage();
  const headingStyle = lang === "my" ? undefined : displayFont;

  return (
    <section className="relative overflow-hidden rounded-[28px] border border-rose-200/75 bg-gradient-to-br from-white via-rose-50/85 to-pink-100/55 p-6 shadow-xl shadow-rose-500/[0.06] sm:p-9 dark:border-rose-900/45 dark:from-card dark:via-rose-950/30 dark:to-pink-950/20">
      {/* Subtle architectural dot grid & ambient glows */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.045] dark:opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
            backgroundSize: "20px 20px",
          }}
        />
        <div className="absolute -right-14 -top-16 h-64 w-64 rounded-full bg-rose-400/20 blur-3xl dark:bg-rose-500/15" />
        <div className="absolute -bottom-16 -left-12 h-52 w-52 rounded-full bg-pink-300/20 blur-3xl dark:bg-pink-500/10" />
      </div>

      <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        {/* Left editorial copy + action + unified metric bar */}
        <div className="flex-1 space-y-5">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-rose-200/80 bg-white/85 px-3.5 py-1 text-[11px] font-semibold tracking-wider text-rose-600 uppercase shadow-2xs backdrop-blur-md dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500 motion-safe:animate-pulse" />
              {t("Wishire Studio", "Wishire စတူဒီယို")}
            </span>

            <h1
              style={headingStyle}
              className="text-3xl font-bold tracking-tight sm:text-4xl"
            >
              {lang === "my" ? (
                "သင့်ရဲ့ Wish များ"
              ) : (
                <>
                  Your{" "}
                  <span className="bg-gradient-to-r from-rose-600 to-pink-500 bg-clip-text text-transparent dark:from-rose-400 dark:to-pink-300">
                    Wishes
                  </span>
                </>
              )}
            </h1>

            <p className="max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
              {t(
                "Design, refine, and share interactive gift websites crafted for the people you love.",
                "ချစ်ရသူတွေအတွက် အမှတ်တရ Digital Gift Website လေးတွေကို ဖန်တီး၊ ပြင်ဆင်ပြီး မျှဝေလိုက်ပါ။",
              )}
            </p>
          </div>

          {/* CTA + compact glass metrics pill */}
          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <NewWishButton
              size="lg"
              className="h-11 rounded-full px-6 font-semibold shadow-lg shadow-rose-500/25"
            />

            <div className="inline-flex flex-wrap items-center divide-x divide-border/70 rounded-full border border-rose-200/70 bg-white/75 px-1 py-1.5 text-xs shadow-xs backdrop-blur-md dark:border-rose-900/50 dark:bg-card/80">
              <div className="flex items-center gap-1.5 px-3.5 py-0.5">
                <span className="font-bold tabular-nums text-foreground">
                  {totalCount}
                </span>
                <span className="text-muted-foreground">
                  {t("Total", "စုစုပေါင်း")}
                </span>
              </div>
              <div className="flex items-center gap-1.5 px-3.5 py-0.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <span className="font-bold tabular-nums text-foreground">
                  {publishedCount}
                </span>
                <span className="text-muted-foreground">
                  {t("Live", "လွှင့်တင်ပြီး")}
                </span>
              </div>
              <div className="flex items-center gap-1.5 px-3.5 py-0.5">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                <span className="font-bold tabular-nums text-foreground">
                  {draftCount}
                </span>
                <span className="text-muted-foreground">
                  {t("Drafts", "မူကြမ်း")}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right visual showcase: layered floating miniature gift card */}
        <div
          aria-hidden
          className="relative hidden shrink-0 select-none md:flex md:items-center md:justify-center lg:pr-2"
        >
          <div className="relative h-44 w-56">
            {/* Soft aura behind showcase */}
            <div className="absolute inset-4 rounded-full bg-gradient-to-tr from-rose-400/35 to-pink-400/30 blur-2xl dark:from-rose-500/25 dark:to-pink-500/20" />

            {/* Back tilted preview card */}
            <div className="absolute right-2 top-3 h-36 w-44 rotate-6 rounded-2xl border border-rose-200/80 bg-gradient-to-br from-rose-100/90 to-pink-50/90 shadow-md dark:border-rose-800/50 dark:from-rose-950/80 dark:to-pink-950/60" />

            {/* Front glass gift studio card */}
            <div className="relative flex h-38 w-48 -rotate-2 flex-col items-center justify-center gap-2 rounded-2xl border border-white/80 bg-white/85 p-4 text-center shadow-xl shadow-rose-500/12 backdrop-blur-md transition-transform duration-500 hover:rotate-0 dark:border-rose-800/60 dark:bg-card/90">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-50 to-pink-100 shadow-inner ring-1 ring-rose-200/70 dark:from-rose-950/80 dark:to-pink-900/50 dark:ring-rose-800/60">
                <Image
                  src="/Logo/Logo.png"
                  alt=""
                  width={500}
                  height={500}
                  className="size-9 drop-shadow-sm"
                />
              </div>
              <div className="space-y-0.5">
                <p
                  style={displayFont}
                  className="bg-gradient-to-r from-rose-600 to-pink-500 bg-clip-text text-sm font-semibold text-transparent dark:from-rose-400 dark:to-pink-300"
                >
                  Digital Keepsake
                </p>
                <p className="text-[10px] font-medium text-muted-foreground">
                  Photos • Poems • Music • Gifts
                </p>
              </div>
            </div>

            {/* Floating mini heart pill */}
            <div className="absolute -left-3 bottom-4 flex items-center gap-1 rounded-full border border-rose-200/80 bg-white/95 px-2.5 py-1 text-[10px] font-semibold text-rose-600 shadow-md dark:border-rose-800/70 dark:bg-card dark:text-rose-300">
              <Heart className="h-3 w-3 fill-rose-500 text-rose-500" />
              Made with love
            </div>

            {/* Floating top-right sparkle pill */}
            <div className="absolute -right-1 top-1 flex size-8 items-center justify-center rounded-full border border-amber-200/80 bg-white/95 text-amber-500 shadow-md dark:border-amber-800/60 dark:bg-card">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/** Empty state shown when the signed-in user has no wishes yet. */
export const DashboardEmptyState = () => {
  const t = useBuilderText();
  const { lang } = useLandingLanguage();
  const headingStyle = lang === "my" ? undefined : displayFont;

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-dashed border-rose-300/75 bg-gradient-to-b from-card to-rose-50/40 px-6 py-16 text-center shadow-sm dark:border-rose-900/50 dark:to-rose-950/15">
      <div className="mx-auto max-w-md space-y-5">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-100 to-pink-100 text-rose-600 ring-1 ring-rose-200/80 shadow-sm dark:from-rose-950/70 dark:to-pink-950/60 dark:text-rose-300 dark:ring-rose-800/60">
          <Gift className="h-8 w-8" />
        </div>
        <div className="space-y-1.5">
          <h2
            style={headingStyle}
            className="text-xl font-bold tracking-tight sm:text-2xl"
          >
            {t("No wishes yet", "Wish မရှိသေးပါ")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t(
              "Create your first interactive surprise experience — complete with photos, timeline, poem, music, and a gift reveal.",
              "ဓာတ်ပုံများ၊ အမှတ်တရ Timeline၊ ကဗျာ၊ သီချင်းနှင့် လက်ဆောင်ဂိမ်းများပါဝင်တဲ့ ပထမဆုံး Wish လေးကို စတင်ဖန်တီးလိုက်ပါ။",
            )}
          </p>
        </div>
        <div className="flex justify-center pt-1">
          <StartCreatingButton buttonClassName="h-11 rounded-full px-7 text-sm font-semibold shadow-md shadow-rose-500/20" />
        </div>
      </div>
    </div>
  );
};

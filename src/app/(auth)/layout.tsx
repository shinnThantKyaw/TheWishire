import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";

/**
 * Auth pages (login/signup) are bare centered cards — this layout
 * floats the global theme + language switches top-right so users can
 * flip either before they even sign in.
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="fixed right-3 top-3 z-50 flex items-center gap-0.5 rounded-full border border-border/70 bg-background/80 px-1.5 py-1 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <ThemeToggle />
        <LanguageSwitcher hideLabelOnMobile />
      </div>
      {children}
    </>
  );
}

import type { Metadata } from "next";
import {
  Geist,
  Geist_Mono,
  Great_Vibes,
  Padauk,
  Playfair_Display,
} from "next/font/google";
import { AppThemeProvider } from "@/components/app-theme-provider";
import { LanguageProvider } from "@/components/landing/language-provider";
import { NavigationProgress } from "@/components/navigation-progress";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const padauk = Padauk({
  variable: "--font-padauk",
  subsets: ["myanmar"],
  weight: ["400", "700"],
});

/** Romantic serif used by wish headings when template font is unavailable. */
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

/** Script face for scrapbook-style annotations on wish chapters. */
const greatVibes = Great_Vibes({
  variable: "--font-script",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Wishire — Create Interactive Surprise Experiences",
  description:
    "Create personalized, interactive surprise websites for special occasions. Make someone you love feel like they're opening a special gift.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      /* next-themes sets the theme class before hydration */
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${padauk.variable} ${playfair.variable} ${greatVibes.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {/* class strategy matches @custom-variant dark in globals.css;
            AppThemeProvider wraps next-themes with the React19
            inline-script type fix — see app-theme-provider.tsx */}
        <AppThemeProvider>
          {/* EN/မြန်မာ preference — root-level so it survives
              landing → dashboard → editor navigation (the layout never
              remounts, so one provider = one source of truth). */}
          <LanguageProvider>
            <NavigationProgress />
            {children}
          </LanguageProvider>
        </AppThemeProvider>
      </body>
    </html>
  );
}

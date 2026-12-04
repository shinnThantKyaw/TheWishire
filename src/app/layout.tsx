import type { Metadata, Viewport } from "next";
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

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "https://the-wishire.vercel.app");

const SITE_TITLE =
  "Wishire — လှပနွေးထွေးပြီး ချစ်ခြင်းမေတ္တာလွှမ်းခြုံတဲ့ အမှတ်တရများ မွေးဖွားရာ";
const SITE_DESCRIPTION =
  "Wishire မှာ Digital Gift Website လေးတွေဖန်တီးပြီး သင်ရဲ့ ချစ်ခြင်းမေတ္တာနဲ့နွေးထွေးမှုကို ချစ်ရသူတွေဆီမျှဝေလိုက်ပါ";

export const viewport: Viewport = {
  themeColor: "#F43F5E",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "Wishire",
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/Logo/Logo.png", type: "image/png", sizes: "500x500" },
    ],
    apple: [{ url: "/Logo/Logo.png", sizes: "500x500", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "my_MM",
    alternateLocale: ["en_US"],
    siteName: "Wishire",
    url: "/",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Wishire — Digital Gift Website Platform",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/og-image.png"],
  },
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

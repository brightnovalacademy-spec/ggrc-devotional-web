import type { Metadata, Viewport } from "next";
import { Inter, Newsreader } from "next/font/google";
import "@/styles/globals.css";
import { ReaderSettingsProvider } from "@/components/ui/ThemeProvider";
import { BibleModalProvider } from "@/components/bible/BibleModalProvider";
import { SeasonalThemeProvider } from "@/components/layout/SeasonalThemeProvider";
import { GlobalParallaxBackdrop } from "@/components/ui/GlobalParallaxBackdrop";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PwaInstallBanner } from "@/components/pwa/PwaInstallBanner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  style: ["normal", "italic"],
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://ggrcglobal.org";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Grace Generation Revival Centre — 2027 Daily Devotional",
    template: "%s · GGRC Daily Devotional",
  },
  description:
    "Daily biblical teaching, anchor scripture (KJV), reflection, and prayer from Grace Generation Revival Centre (GGRC).",
  openGraph: {
    type: "website",
    locale: "en_GB",
    siteName: "Grace Generation Revival Centre (GGRC)",
    title: "Grace Generation Revival Centre — Daily Devotional",
    description:
      "Daily biblical teaching, anchor scripture (KJV), reflection, and prayer from Pastor Oyekunle Julius Oyewale at Grace Generation Revival Centre.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Grace Generation Revival Centre — Daily Devotional",
    description:
      "Daily biblical teaching, anchor scripture (KJV), reflection, and prayer from Pastor Oyekunle Julius Oyewale.",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "GGRC Devotional",
  },
  icons: {
    icon: "/brand/ggrc-logo.jpg",
    apple: "/brand/ggrc-logo.jpg",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#07112B" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${newsreader.variable}`} suppressHydrationWarning>
      <body className="relative min-h-screen bg-transparent font-sans antialiased">
        <ReaderSettingsProvider>
          <GlobalParallaxBackdrop />
          <BibleModalProvider>
            <SeasonalThemeProvider>
              <div className="relative z-10 flex min-h-screen flex-col">
                <SiteHeader />
                <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
                  {children}
                </main>
                <SiteFooter />
                <PwaInstallBanner />
              </div>
            </SeasonalThemeProvider>
          </BibleModalProvider>
        </ReaderSettingsProvider>
      </body>
    </html>
  );
}

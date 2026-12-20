import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Noto_Sans_Devanagari } from "next/font/google";
import { SessionProvider } from "@/features/auth";
import { LanguageProvider } from "@/shared/i18n/language-provider";
import { siteUrl } from "@/shared/config/site";
import "./globals.css";

/* Same family as the Flutter app's BricolageGrotesque assets.
   next/font self-hosts it, so there is no render-blocking request
   to Google and no layout shift when it swaps in. */
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

/* Bricolage Grotesque has no Devanagari glyphs, so Nepali would fall back to
   whatever the OS happens to have. This keeps नेपाली legible and on-brand. */
const devanagari = Noto_Sans_Devanagari({
  variable: "--font-devanagari",
  subsets: ["devanagari"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

// Set NEXT_PUBLIC_SITE_URL in production; see shared/config/site.ts

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Blood Link — Find blood donors near you",
    template: "%s · Blood Link",
  },
  description:
    "Blood Link connects blood donors, recipients and hospitals. Post a request, find verified donors nearby by blood group and location, and track every donation from accepted to complete.",
  keywords: [
    "blood donation",
    "blood donors",
    "find blood",
    "blood bank",
    "donate blood",
    "Blood Link",
  ],
  openGraph: {
    title: "Blood Link — Find blood donors near you",
    description:
      "Connecting blood donors, recipients and hospitals. Post a request and find verified donors nearby.",
    url: siteUrl,
    siteName: "Blood Link",
    images: [{ url: "/bloodlink-logo.png", width: 960, height: 960, alt: "Blood Link" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Blood Link — Find blood donors near you",
    description:
      "Connecting blood donors, recipients and hospitals. Post a request and find verified donors nearby.",
    images: ["/bloodlink-logo.png"],
  },
  icons: { icon: "/bloodlink-logo.png", apple: "/bloodlink-logo.png" },
};

export const viewport: Viewport = {
  themeColor: "#A72636",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bricolage.variable} ${devanagari.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white">
        <a
          href="#main"
          className="sr-only rounded-control focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-brand-600 focus:px-5 focus:py-3 focus:text-white"
        >
          Skip to main content
        </a>
        <LanguageProvider>
          <SessionProvider>{children}</SessionProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

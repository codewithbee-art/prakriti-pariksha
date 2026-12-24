import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Noto_Sans_Devanagari, Playfair_Display, Source_Sans_3 } from "next/font/google";
import { DEFAULT_LANG } from "@/lib/i18n";
import { LanguageProvider } from "@/components/LanguageProvider";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import SkipLink from "@/components/SkipLink";
import {
  getStructuredData,
  HOME_DESCRIPTION,
  HOME_TITLE,
  KEYWORDS,
  ROBOTS,
  SITE_URL,
  socialMetadata,
} from "@/lib/seo";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: "variable",
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  weight: "variable",
  style: ["normal", "italic"],
  variable: "--font-source-sans",
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari", "latin"],
  weight: "variable",
  variable: "--font-noto-devanagari",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: HOME_TITLE,
    template: "%s | Dr. Bishnu Acharya",
  },
  description: HOME_DESCRIPTION,
  applicationName: "Prakriti Pariksha",
  keywords: KEYWORDS,
  authors: [{ name: "Dr. Bishnu Acharya", url: "https://www.drbishnuacharya.com" }],
  creator: "Dr. Bishnu Acharya",
  publisher: "Dr. Bishnu Acharya",
  category: "health",
  robots: ROBOTS,
  ...socialMetadata({ title: HOME_TITLE, description: HOME_DESCRIPTION, path: "/" }),
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const jsonLd = JSON.stringify(getStructuredData()).replace(/</g, "\\u003c");

  return (
    <html
      lang={DEFAULT_LANG}
      data-lang={DEFAULT_LANG}
      className={`${playfair.variable} ${sourceSans.variable} ${notoDevanagari.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd }}
        />
        <LanguageProvider>
          <SkipLink />
          <div className="ambientCanvas" aria-hidden="true" />
          <SiteHeader />
          <main id="main" className="siteMain">
            {children}
          </main>
          <SiteFooter />
        </LanguageProvider>
      </body>
    </html>
  );
}

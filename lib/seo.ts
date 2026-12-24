import type { Metadata } from "next";

const FALLBACK_SITE_URL = "https://prakriti.drbishnuacharya.com";

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");

  const vercelProduction = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProduction) return `https://${vercelProduction.replace(/\/+$/, "")}`;

  const vercelPreview = process.env.VERCEL_URL?.trim();
  if (vercelPreview) return `https://${vercelPreview.replace(/\/+$/, "")}`;

  return FALLBACK_SITE_URL;
}

/** Canonical origin used for Open Graph image and URL resolution. */
export const SITE_URL = resolveSiteUrl();

export const OG_IMAGE = {
  path: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "प्रकृति परीक्षण — Prakriti Pariksha Online with Dr. Bishnu Acharya",
  type: "image/png",
} as const;

export const HOME_TITLE =
  "प्रकृति परीक्षण | Prakriti Pariksha Online – Dr. Bishnu Acharya";

export const HOME_DESCRIPTION =
  "प्रकृति परीक्षण (Prakriti Pariksha Online) — डा. बिष्णु आचार्यद्वारा ३० प्रश्नको निःशुल्क आयुर्वेदीय शरीर-प्रकृति परीक्षा। वात, पित्त र कफको अनुपात, व्यक्तिगत आहार योजना र दिनचर्या तुरुन्तै पाउनुहोस्। Free 30-question Ayurvedic body constitution test with a personalised Vata-Pitta-Kapha report, diet blueprint and daily routine.";

export const KEYWORDS = [
  "प्रकृति परीक्षण",
  "प्रकृति परीक्षण अनलाइन",
  "आयुर्वेद",
  "वात पित्त कफ",
  "शरीर प्रकृति परीक्षा",
  "डा. बिष्णु आचार्य",
  "नाडी परीक्षण",
  "Prakriti Pariksha",
  "Prakriti Pariksha Online",
  "Prakriti test",
  "Ayurvedic body constitution test",
  "Vata Pitta Kapha quiz",
  "dosha test",
  "Dr. Bishnu Acharya",
];

interface SocialMetadataInput {
  /** Full title as it should appear in link previews. */
  title: string;
  description: string;
  /** Route path beginning with "/" — also used as the canonical URL. */
  path: string;
}

/** Canonical, Open Graph and Twitter cards shared by every route. */
export function socialMetadata({ title, description, path }: SocialMetadataInput) {
  return {
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: "website" as const,
      locale: "ne_NP",
      alternateLocale: ["en_US"],
      siteName: "Prakriti Pariksha · Dr. Bishnu Acharya",
      title,
      description,
      url: path,
      images: [
        {
          url: OG_IMAGE.path,
          width: OG_IMAGE.width,
          height: OG_IMAGE.height,
          alt: OG_IMAGE.alt,
          type: OG_IMAGE.type,
        },
      ],
    },
    twitter: {
      card: "summary_large_image" as const,
      title,
      description,
      images: [OG_IMAGE.path],
    },
  } satisfies Pick<Metadata, "alternates" | "openGraph" | "twitter">;
}

export const ROBOTS: Metadata["robots"] = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
  },
};

const MAIN_SITE_URL = "https://www.drbishnuacharya.com";

/**
 * schema.org JSON-LD graph shared by the whole site: the physician, the
 * assessment page (MedicalWebPage) and the quiz itself.
 */
export function getStructuredData() {
  const physicianId = `${SITE_URL}/#physician`;
  const websiteId = `${SITE_URL}/#website`;
  const webpageId = `${SITE_URL}/#webpage`;
  const quizId = `${SITE_URL}/#quiz`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: SITE_URL,
        name: "Prakriti Pariksha · Dr. Bishnu Acharya",
        description: HOME_DESCRIPTION,
        inLanguage: ["ne", "en"],
        publisher: { "@id": physicianId },
      },
      {
        "@type": ["Physician", "Person"],
        "@id": physicianId,
        name: "Dr. Bishnu Acharya",
        alternateName: "डा. बिष्णु आचार्य",
        url: MAIN_SITE_URL,
        description:
          "Ayurvedic physician in Kathmandu, Nepal, offering Prakriti Pariksha (body constitution assessment) and Nadi Pariksha (pulse diagnosis).",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Kathmandu",
          addressRegion: "Bagmati",
          addressCountry: "NP",
        },
        areaServed: {
          "@type": "Country",
          name: "Nepal",
        },
        knowsAbout: [
          "Ayurveda",
          "Prakriti Pariksha",
          "Vata Pitta Kapha",
          "Nadi Pariksha",
        ],
        sameAs: [MAIN_SITE_URL],
      },
      {
        "@type": "MedicalWebPage",
        "@id": webpageId,
        url: SITE_URL,
        name: HOME_TITLE,
        description: HOME_DESCRIPTION,
        inLanguage: ["ne", "en"],
        isPartOf: { "@id": websiteId },
        author: { "@id": physicianId },
        publisher: { "@id": physicianId },
        about: [
          { "@type": "Thing", name: "Ayurveda" },
          { "@type": "MedicalCondition", name: "Dosha imbalance" },
        ],
        mainEntity: { "@id": quizId },
      },
      {
        "@type": "Quiz",
        "@id": quizId,
        url: `${SITE_URL}/prakriti-test`,
        name: "Prakriti Pariksha — 30-question Ayurvedic body constitution test",
        description:
          "Free 30-question Ayurvedic body constitution self-assessment that estimates your Vata, Pitta and Kapha proportions and returns a personalised report.",
        inLanguage: ["ne", "en"],
        isAccessibleForFree: true,
        educationalUse: "Self-assessment",
        learningResourceType: "Quiz",
        about: [
          { "@type": "Thing", name: "Ayurveda" },
          { "@type": "Thing", name: "Prakriti" },
        ],
        author: { "@id": physicianId },
        publisher: { "@id": physicianId },
        isPartOf: { "@id": webpageId },
      },
    ],
  };
}

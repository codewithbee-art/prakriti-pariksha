import type { Metadata } from "next";
import BookingContent from "./BookingContent";
import { isConstitutionKey } from "@/lib/prakriti/labels";
import { socialMetadata } from "@/lib/seo";
import type { ConstitutionKey } from "@/lib/prakriti/types";

const TITLE = "परामर्श बुक गर्नुहोस् | Book an Ayurvedic Consultation";
const DESCRIPTION =
  "डा. बिष्णु आचार्यसँग क्लिनिकमा वा अनलाइन आयुर्वेदीय परामर्श बुक गर्नुहोस् — नाडी परीक्षण, तपाईंको प्रकृतिअनुसारको आहार, दिनचर्या र व्यक्तिगत जडीबुटी योजना। Book an in-clinic or online Ayurvedic consultation with Dr. Bishnu Acharya, including Nadi Pariksha and a personalised herbal plan based on your Prakriti.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "आयुर्वेदीय परामर्श",
    "नाडी परीक्षण",
    "डा. बिष्णु आचार्य",
    "परामर्श बुक",
    "Ayurvedic consultation Kathmandu",
    "Nadi Pariksha",
    "Book Ayurvedic doctor",
    "Dr. Bishnu Acharya",
  ],
  ...socialMetadata({
    title: `${TITLE} | Dr. Bishnu Acharya`,
    description: DESCRIPTION,
    path: "/book-appointment",
  }),
};

interface PageProps {
  searchParams: Promise<{ prakriti?: string | string[] }>;
}

export default async function BookAppointmentPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const raw = Array.isArray(params.prakriti) ? params.prakriti[0] : params.prakriti;
  const key: ConstitutionKey | null = raw && isConstitutionKey(raw) ? raw : null;

  return <BookingContent prakritiKey={key} />;
}

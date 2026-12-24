import type { Metadata } from "next";
import PrakritiQuiz from "@/components/PrakritiQuiz";
import { socialMetadata } from "@/lib/seo";
import QuizBreadcrumb from "./QuizBreadcrumb";
import styles from "./page.module.css";

const TITLE =
  "प्रकृति परीक्षण — ३० प्रश्नको आयुर्वेदीय शरीर-प्रकृति परीक्षा | Prakriti Pariksha Online";
const DESCRIPTION =
  "निःशुल्क प्रकृति परीक्षण (Prakriti Pariksha Online): ३० प्रश्नमा आफ्नो वात, पित्त र कफको अनुपात पत्ता लगाउनुहोस् र व्यक्तिगत आहार, दिनचर्या तथा जन्मजात शक्तिको प्रतिवेदन पाउनुहोस्। Free 30-question Ayurvedic body constitution test by Dr. Bishnu Acharya with a personalised Vata-Pitta-Kapha report, diet blueprint and daily routine.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "प्रकृति परीक्षण",
    "प्रकृति परीक्षण अनलाइन",
    "वात पित्त कफ परीक्षा",
    "आयुर्वेदीय शरीर प्रकृति",
    "Prakriti Pariksha Online",
    "Prakriti test",
    "Ayurvedic body constitution test",
    "Vata Pitta Kapha quiz",
    "dosha test",
    "Dr. Bishnu Acharya",
  ],
  ...socialMetadata({
    title: `${TITLE} | Dr. Bishnu Acharya`,
    description: DESCRIPTION,
    path: "/prakriti-test",
  }),
};

export default function PrakritiTestPage() {
  return (
    <div className={styles.page}>
      <div className="shell">
        <QuizBreadcrumb />
        <PrakritiQuiz />
      </div>
    </div>
  );
}

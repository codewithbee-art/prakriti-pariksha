"use client";

import Link from "next/link";
import { useMemo } from "react";
import BookingForm, { type BookingPrakriti } from "@/components/BookingForm";
import { useLanguage } from "@/components/LanguageProvider";
import { localizeDigits } from "@/lib/i18n";
import { constitutionCopy } from "@/lib/prakriti/results";
import type { ConstitutionKey } from "@/lib/prakriti/types";
import styles from "./page.module.css";

const COPY = {
  en: {
    eyebrow: "Consultation",
    title: "Book with Dr. Bishnu Acharya",
    lede: "A proper Ayurvedic consultation begins with your constitution and your pulse — not a prescription template.",
    attachedKicker: "Your Prakriti result is attached",
    attachedText: (short: string) => (
      <>
        Dr. Acharya will see your <strong>{short}</strong> result before your consultation and
        confirm it at the pulse.
      </>
    ),
    retake: "Retake the test",
    neutralKicker: "Not taken the test yet?",
    neutralText:
      "Take the 6-minute Prakriti Pariksha first and your result will be attached to this booking automatically.",
    takeTest: "Take the Prakriti Pariksha",
    expect: [
      {
        title: "Pulse & history",
        body: "A clinical Nadi Pariksha, tongue and history to confirm your Prakriti and identify your current Vikriti.",
      },
      {
        title: "Your constitution, reviewed",
        body: "If you have taken the online Prakriti Pariksha, your result is reviewed before you arrive so the consultation starts further ahead.",
      },
      {
        title: "A plan you can follow",
        body: "Food, daily rhythm, herbal formulations and simple cleansing practices — written down, in plain language.",
      },
    ],
  },
  ne: {
    eyebrow: "परामर्श",
    title: "डा. बिष्णु आचार्यसँग परामर्श बुक गर्नुहोस्",
    lede: "उचित आयुर्वेदीय परामर्श तपाईंको प्रकृति र नाडीबाट सुरु हुन्छ — कुनै पूर्वनिर्धारित प्रिस्क्रिप्शन ढाँचाबाट होइन।",
    attachedKicker: "तपाईंको प्रकृति परीक्षणको नतिजा संलग्न छ",
    attachedText: (short: string) => (
      <>
        डा. आचार्यले परामर्शअघि नै तपाईंको <strong>{short}</strong> नतिजा हेर्नुहुनेछ र नाडीमा
        त्यसको पुष्टि गर्नुहुनेछ।
      </>
    ),
    retake: "परीक्षण पुनः दिनुहोस्",
    neutralKicker: "परीक्षण अझै गर्नुभएको छैन?",
    neutralText:
      "पहिले ६ मिनेटको प्रकृति परीक्षण गर्नुहोस्, तपाईंको नतिजा यो अपोइन्टमेन्टसँग स्वतः जोडिनेछ।",
    takeTest: "प्रकृति परीक्षण गर्नुहोस्",
    expect: [
      {
        title: "नाडी र इतिहास",
        body: "क्लिनिकमा नाडी परीक्षण, जिब्रो र इतिहास हेरेर तपाईंको प्रकृति पुष्टि गरी हालको विकृति पहिचान गरिन्छ।",
      },
      {
        title: "तपाईंको प्रकृति, समीक्षासहित",
        body: "अनलाइन प्रकृति परीक्षण गर्नुभएको छ भने तपाईं आउनुअघि नै नतिजा समीक्षा गरिन्छ, ताकि परामर्श अझ छिटो र केन्द्रित रूपमा अगाडि बढ्न सकोस्।",
      },
      {
        title: "पालना गर्न सकिने योजना",
        body: "आहार, दैनिक लय, जडीबुटी मिश्रण र सामान्य शुद्धिकरण अभ्यास — बुझ्न सजिलो भाषामा लेखिएको।",
      },
    ],
  },
} as const;

interface BookingContentProps {
  prakritiKey: ConstitutionKey | null;
}

export default function BookingContent({ prakritiKey }: BookingContentProps) {
  const { lang } = useLanguage();
  const copy = COPY[lang];

  const prakriti = useMemo<BookingPrakriti | null>(() => {
    if (!prakritiKey) return null;
    const meta = constitutionCopy(prakritiKey, lang);
    return {
      key: meta.key,
      title: meta.title,
      short: meta.short,
      accent: meta.accent,
      accentSoft: meta.accentSoft,
    };
  }, [prakritiKey, lang]);

  return (
    <div className={styles.page}>
      <div className={`shell ${styles.grid}`}>
        <aside className={styles.aside}>
          <span className="eyebrow">{copy.eyebrow}</span>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.lede}>{copy.lede}</p>

          {prakriti ? (
            <div
              className={styles.context}
              style={{ background: prakriti.accentSoft, borderColor: `${prakriti.accent}55` }}
            >
              <span className={styles.contextKicker} style={{ color: prakriti.accent }}>
                {copy.attachedKicker}
              </span>
              <span className={styles.contextTitle} style={{ color: prakriti.accent }}>
                {prakriti.title}
              </span>
              <p className={styles.contextText}>{copy.attachedText(prakriti.short)}</p>
              <Link href="/prakriti-test" className={styles.contextLink} style={{ color: prakriti.accent }}>
                {copy.retake}
              </Link>
            </div>
          ) : (
            <div className={styles.contextNeutral}>
              <span className={styles.contextKickerNeutral}>{copy.neutralKicker}</span>
              <p className={styles.contextText}>{copy.neutralText}</p>
              <Link href="/prakriti-test" className={styles.contextLinkNeutral}>
                {copy.takeTest}
              </Link>
            </div>
          )}

          <ul className={styles.expectList}>
            {copy.expect.map((item, i) => (
              <li key={item.title} className={styles.expectItem}>
                <span className={styles.expectNum}>
                  {localizeDigits(String(i + 1).padStart(2, "0"), lang)}
                </span>
                <div>
                  <h2 className={styles.expectTitle}>{item.title}</h2>
                  <p className={styles.expectBody}>{item.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </aside>

        <div className={styles.formWrap}>
          <BookingForm prakriti={prakriti} />
        </div>
      </div>
    </div>
  );
}

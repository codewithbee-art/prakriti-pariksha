"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import styles from "./not-found.module.css";

export default function NotFound() {
  const { lang } = useLanguage();
  const ne = lang === "ne";

  return (
    <div className={`shell ${styles.wrap}`}>
      <span className={styles.code} aria-hidden="true">
        {ne ? "४०४" : "404"}
      </span>
      <span className="eyebrow">{ne ? "पृष्ठ भेटिएन" : "Page not found"}</span>
      <h1 className={styles.title}>
        {ne ? "तपाईंले खोज्नुभएको पृष्ठ भेटिएन।" : "We could not find that page."}
      </h1>
      <p className={styles.text}>
        {ne
          ? "लिङ्क पुरानो भएको वा पृष्ठ सारिएको हुन सक्छ। तलबाट प्रकृति गृह वा परीक्षणमा फर्कनुहोस्।"
          : "The link may be outdated or the page may have moved. Head back to the Prakriti home or start the assessment."}
      </p>
      <div className={styles.actions}>
        <Link href="/" className="btn btnPrimary">
          {ne ? "प्रकृति गृह" : "Prakriti Home"}
        </Link>
        <Link href="/prakriti-test" className="btn btnGhost">
          {ne ? "प्रकृति परीक्षण सुरु गर्नुहोस्" : "Take the assessment"}
        </Link>
      </div>
    </div>
  );
}

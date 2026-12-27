"use client";

import Link from "next/link";
import styles from "./SiteFooter.module.css";
import { useLanguage } from "./LanguageProvider";
import { localizeDigits } from "@/lib/i18n";

const MAIN_SITE = "https://www.drbishnuacharya.com";

function ArrowLeft() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20 12H5M11 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function SiteFooter() {
  const { lang } = useLanguage();
  const ne = lang === "ne";

  const subappLinks = [
    { href: "/", label: ne ? "प्रकृति गृह" : "Prakriti Home" },
    { href: "/prakriti-test", label: ne ? "प्रकृति परीक्षण" : "Take Assessment" },
    { href: "/book-appointment", label: ne ? "परामर्श बुक गर्नुहोस्" : "Book Consultation" },
    { href: "/history", label: ne ? "चिकित्सक इतिहास" : "Doctor History", subtle: true },
  ];

  const mainLinks = [
    { href: `${MAIN_SITE}/`, label: ne ? "क्लिनिक गृह" : "Clinic Home" },
    { href: `${MAIN_SITE}/#about`, label: ne ? "हाम्रोबारे" : "About" },
    { href: `${MAIN_SITE}/#services`, label: ne ? "सेवाहरू" : "Services" },
    { href: `${MAIN_SITE}/ayurveda`, label: ne ? "आयुर्वेद" : "Ayurveda" },
  ];

  const doshas = [
    { name: ne ? "वात" : "Vata", english: ne ? "वायु र आकाश" : "Air & Ether", color: "#38bdf8" },
    { name: ne ? "पित्त" : "Pitta", english: ne ? "अग्नि र जल" : "Fire & Water", color: "#fbbf24" },
    { name: ne ? "कफ" : "Kapha", english: ne ? "पृथ्वी र जल" : "Earth & Water", color: "#2dd4bf" },
  ];

  const backLabel = ne
    ? "डा. बिष्णु आचार्यको मुख्य वेबसाइटमा फर्कनुहोस्"
    : "Back to Dr. Bishnu Acharya Main Website";

  return (
    <footer className={styles.footer}>
      <div className={`shell ${styles.inner}`}>
        <div className={styles.brandCol}>
          <h2 className={styles.brandName}>Dr. Bishnu Acharya</h2>
          <span className={styles.brandSub}>
            {ne ? "आयुर्वेद · नाडी परीक्षण" : "Ayurveda · Nadi Pariksha"}
          </span>
          <p className={styles.blurb}>
            {ne
              ? "शास्त्रीय आयुर्वेदीय परामर्श, जुन तपाईंको प्रकृति — जन्मजात शरीर-मनको बनावट — र नाडीमा आधारित हुन्छ, ताकि उपचार रोगभन्दा व्यक्तिसँग मिल्ने होस्।"
              : "Classical Ayurvedic consultations rooted in Prakriti — your lifelong constitution — and the pulse, so that treatment fits the person rather than the disease."}
          </p>
          <a
            href={MAIN_SITE}
            className={styles.returnLink}
            aria-label={
              ne
                ? "डा. बिष्णु आचार्यको मुख्य वेबसाइटमा फर्कनुहोस्"
                : "Back to Dr. Bishnu Acharya main website"
            }
          >
            <ArrowLeft />
            <span>{backLabel}</span>
          </a>
        </div>

        <nav className={styles.col} aria-label={ne ? "प्रकृति परीक्षण लिङ्कहरू" : "Prakriti Pariksha links"}>
          <h3 className={styles.colTitle}>{ne ? "प्रकृति परीक्षण" : "Prakriti Pariksha"}</h3>
          {subappLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.link} ${"subtle" in item && item.subtle ? styles.linkSubtle : ""}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <nav className={styles.col} aria-label={ne ? "मुख्य क्लिनिक लिङ्कहरू" : "Main clinic links"}>
          <h3 className={styles.colTitle}>{ne ? "मुख्य क्लिनिक" : "Main clinic"}</h3>
          {mainLinks.map((item) => (
            <a key={item.href} href={item.href} className={styles.link}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className={styles.col}>
          <h3 className={styles.colTitle}>{ne ? "तीन दोष" : "The three doshas"}</h3>
          {doshas.map((d) => (
            <span key={d.name} className={styles.doshaRow}>
              <span className={styles.dot} style={{ background: d.color }} aria-hidden="true" />
              <span>
                {d.name} <span className={styles.doshaEnglish}>· {d.english}</span>
              </span>
            </span>
          ))}
        </div>
      </div>

      <div className={`shell ${styles.bottom}`}>
        <span className={styles.copyright}>
          {ne
            ? `© ${localizeDigits(new Date().getFullYear(), lang)} डा. बिष्णु आचार्य। सर्वाधिकार सुरक्षित।`
            : `© ${new Date().getFullYear()} Dr. Bishnu Acharya. All rights reserved.`}
        </span>
        <span className={styles.fine}>
          {ne
            ? "यो जानकारी शैक्षिक प्रयोजनका लागि मात्र हो — क्लिनिकमा प्रत्यक्ष परामर्शको विकल्प होइन।"
            : "Educational information only — not a substitute for an in-person clinical consultation."}
        </span>
      </div>
    </footer>
  );
}

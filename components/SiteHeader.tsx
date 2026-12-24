"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./SiteHeader.module.css";
import { useLanguage } from "./LanguageProvider";
import { STORAGE_KEY, isConstitutionKey } from "@/lib/prakriti/labels";
import { classify, scoreAnswers } from "@/lib/prakriti/scoring";
import type { Answers, ConstitutionKey } from "@/lib/prakriti/types";

const MAIN_SITE = "https://www.drbishnuacharya.com";

function Emblem() {
  return (
    <span className={styles.emblem} aria-hidden="true">
      <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
        <path
          d="M26 6c0 11-6.8 17.2-15 17.2H7C7 12.8 13.2 6.4 25 6"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path d="M5 27c3-7.4 7.6-11.4 14-14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="24.5" cy="24.5" r="2" fill="currentColor" opacity="0.6" />
      </svg>
    </span>
  );
}

function ArrowLeft() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20 12H5M11 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M3 12h18M12 3c2.4 2.6 3.6 5.6 3.6 9s-1.2 6.4-3.6 9c-2.4-2.6-3.6-5.6-3.6-9S9.6 5.6 12 3Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LanguageToggle() {
  const { lang, setLang } = useLanguage();
  const ne = lang === "ne";

  return (
    <div
      className={styles.langToggle}
      role="group"
      aria-label={ne ? "भाषा छान्नुहोस्" : "Choose language"}
    >
      <span className={styles.langIcon} aria-hidden="true">
        <GlobeIcon />
      </span>
      <button
        type="button"
        lang="ne"
        className={`${styles.langOption} ${ne ? styles.langOptionActive : ""}`}
        aria-pressed={ne}
        aria-label="नेपालीमा हेर्नुहोस्"
        onClick={() => setLang("ne")}
      >
        नेपाली
      </button>
      <span className={styles.langDivider} aria-hidden="true" />
      <button
        type="button"
        lang="en"
        className={`${styles.langOption} ${!ne ? styles.langOptionActive : ""}`}
        aria-pressed={!ne}
        aria-label="View in English"
        onClick={() => setLang("en")}
      >
        EN
      </button>
    </div>
  );
}

/**
 * Works out which constitution the visitor has, so the internal
 * "Book Consultation" link can carry ?prakriti=<ResultType> into the booking
 * form. Reads a shared result link first, then the locally saved result.
 */
function readResultKey(): ConstitutionKey | null {
  try {
    const shared = new URLSearchParams(window.location.search).get("r");
    if (shared && isConstitutionKey(shared)) return shared;

    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as { phase?: string; answers?: Answers };
    if (saved.phase !== "result" || !saved.answers) return null;

    const detail = scoreAnswers(saved.answers);
    if (detail.answered === 0) return null;
    return classify(detail.scores).key;
  } catch {
    return null;
  }
}

export default function SiteHeader() {
  const { lang } = useLanguage();
  const ne = lang === "ne";
  const pathname = usePathname() || "/";
  const [resultKey, setResultKey] = useState<ConstitutionKey | null>(null);

  useEffect(() => {
    const sync = () => setResultKey(readResultKey());
    sync();

    window.addEventListener("pp:result", sync);
    window.addEventListener("storage", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("pp:result", sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);

  const bookingHref = resultKey ? `/book-appointment?prakriti=${resultKey}` : "/book-appointment";

  /* Internal route names — deliberately distinct from the main clinic site. */
  const navItems = [
    { key: "home", href: "/", label: ne ? "प्रकृति गृह" : "Prakriti Home", active: pathname === "/" },
    {
      key: "test",
      href: "/prakriti-test",
      label: ne ? "प्रकृति परीक्षण" : "Take Assessment",
      active: pathname.startsWith("/prakriti-test"),
    },
    {
      key: "book",
      href: bookingHref,
      label: ne ? "परामर्श बुक गर्नुहोस्" : "Book Consultation",
      active: pathname.startsWith("/book-appointment"),
    },
  ];
  const clinicLabel = ne ? "मुख्य क्लिनिकमा फर्कनुहोस्" : "Back to Main Clinic";

  return (
    <header className={styles.header}>
      <div className={`shell ${styles.inner}`}>
        <Link
          href="/"
          className={styles.brand}
          aria-label={
            ne
              ? "डा. बिष्णु आचार्य — प्रकृति परीक्षण गृह"
              : "Dr. Bishnu Acharya — Prakriti Pariksha home"
          }
        >
          <Emblem />
          <span className={styles.brandText}>
            <span className={styles.brandName}>Dr. Bishnu Acharya</span>
            <span className={styles.brandSub}>{ne ? "प्रकृति परीक्षण" : "Prakriti Pariksha"}</span>
          </span>
        </Link>

        <nav
          className={styles.nav}
          aria-label={ne ? "प्रकृति परीक्षणको मुख्य मेनु" : "Prakriti Pariksha primary"}
        >
          {navItems.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className={`${styles.navLink} ${item.active ? styles.navLinkActive : ""}`}
              aria-current={item.active ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className={styles.actions}>
          <LanguageToggle />

          <a
            href={MAIN_SITE}
            className={styles.clinicBtn}
            aria-label={
              ne
                ? "डा. बिष्णु आचार्यको मुख्य क्लिनिक वेबसाइटमा फर्कनुहोस्"
                : "Back to Dr. Bishnu Acharya main clinic website"
            }
          >
            <ArrowLeft />
            {clinicLabel}
          </a>

          <details className={styles.menu}>
            <summary className={styles.menuToggle} aria-label={ne ? "मेनु खोल्नुहोस्" : "Open menu"}>
              <span />
              <span />
              <span />
            </summary>
            <div className={styles.menuPanel}>
              {navItems.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  className={`${styles.menuLink} ${item.active ? styles.menuLinkActive : ""}`}
                  aria-current={item.active ? "page" : undefined}
                >
                  {item.label}
                </Link>
              ))}
              <a href={MAIN_SITE} className={styles.menuClinic}>
                <ArrowLeft />
                {clinicLabel}
              </a>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

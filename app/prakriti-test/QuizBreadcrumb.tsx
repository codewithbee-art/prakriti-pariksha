"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import styles from "./page.module.css";

export default function QuizBreadcrumb() {
  const { lang } = useLanguage();
  const ne = lang === "ne";

  return (
    <nav className={styles.breadcrumb} aria-label={ne ? "ब्रेडक्रम्ब" : "Breadcrumb"}>
      <Link href="/">{ne ? "गृहपृष्ठ" : "Home"}</Link>
      <span className={styles.sep} aria-hidden="true">
        /
      </span>
      <span aria-current="page">{ne ? "प्रकृति परीक्षण" : "Prakriti Pariksha"}</span>
    </nav>
  );
}

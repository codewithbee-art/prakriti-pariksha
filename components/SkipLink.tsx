"use client";

import { useLanguage } from "./LanguageProvider";

export default function SkipLink() {
  const { lang } = useLanguage();

  return (
    <a href="#main" className="skipLink">
      {lang === "ne" ? "मुख्य सामग्रीमा जानुहोस्" : "Skip to content"}
    </a>
  );
}

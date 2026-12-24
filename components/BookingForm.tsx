"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import styles from "./BookingForm.module.css";
import { useLanguage } from "./LanguageProvider";
import { localizeDigits, type Lang } from "@/lib/i18n";

export interface BookingPrakriti {
  key: string;
  title: string;
  short: string;
  accent: string;
  accentSoft: string;
}

interface BookingFormProps {
  prakriti: BookingPrakriti | null;
}

const MODES = [
  { key: "clinic", en: "In-clinic", ne: "क्लिनिकमा" },
  { key: "online", en: "Online video", ne: "अनलाइन भिडियो" },
] as const;

const SLOTS = [
  { key: "morning", en: "Morning (9:00 am – 12:00 pm)", ne: "बिहान (९:०० – १२:००)" },
  { key: "afternoon", en: "Afternoon (12:00 – 4:00 pm)", ne: "दिउँसो (१२:०० – ४:००)" },
  { key: "evening", en: "Evening (4:00 – 7:00 pm)", ne: "साँझ (४:०० – ७:००)" },
] as const;

type ModeKey = (typeof MODES)[number]["key"];
type SlotKey = (typeof SLOTS)[number]["key"];

const MONTHS = {
  en: [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ],
  ne: [
    "जनवरी", "फेब्रुअरी", "मार्च", "अप्रिल", "मे", "जुन",
    "जुलाई", "अगस्ट", "सेप्टेम्बर", "अक्टोबर", "नोभेम्बर", "डिसेम्बर",
  ],
} as const;

const FIELD_MESSAGES: Record<string, { ne: string; en: string }> = {
  "bk-name": { ne: "तपाईंको पूरा नाम", en: "your full name" },
  "bk-phone": { ne: "फोन नम्बर", en: "your phone number" },
  "bk-email": { ne: "इमेल", en: "your email" },
};

/**
 * Browser validation bubbles follow the browser locale, not the app toggle,
 * so required/format messages are set explicitly in the active language.
 */
function validityMessageFor(field: HTMLInputElement, lang: Lang): string {
  const copy = FIELD_MESSAGES[field.id];
  if (!copy) return "";
  if (field.validity.valueMissing) {
    return lang === "ne" ? `कृपया ${copy.ne} लेख्नुहोस्।` : `Please enter ${copy.en}.`;
  }
  if (field.validity.typeMismatch) {
    return lang === "ne" ? "कृपया मान्य इमेल ठेगाना लेख्नुहोस्।" : "Please enter a valid email address.";
  }
  return "";
}

function formatPreferredDate(value: string, lang: Lang): string {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  const day = date.getDate();
  const month = MONTHS[lang][date.getMonth()];
  const year = date.getFullYear();
  return lang === "ne"
    ? `${localizeDigits(day, "ne")} ${month} ${localizeDigits(year, "ne")}`
    : `${day} ${month} ${year}`;
}

export default function BookingForm({ prakriti }: BookingFormProps) {
  const { lang } = useLanguage();
  const ne = lang === "ne";

  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [mode, setMode] = useState<ModeKey>("clinic");
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState<SlotKey>("morning");
  const [concerns, setConcerns] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  /* Keep any visible validation message in the active language. */
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    for (const field of form.querySelectorAll<HTMLInputElement>("input[required]")) {
      if (field.validity.customError) {
        field.setCustomValidity(validityMessageFor(field, lang));
      }
    }
  }, [lang]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError(false);

    try {
      const response = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          mode,
          date,
          slot,
          concerns,
          prakriti: prakriti?.key ?? "",
          prakritiTitle: prakriti?.title ?? "",
        }),
      });

      if (!response.ok) {
        throw new Error(`Booking request failed with status ${response.status}`);
      }

      setSubmitted(true);
    } catch {
      setSubmitError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const reset = () => {
    setSubmitted(false);
    setSubmitError(false);
    setDate("");
    setConcerns("");
    setSlot("morning");
  };

  const handleInvalid = (event: FormEvent<HTMLInputElement>) => {
    const field = event.currentTarget;
    field.setCustomValidity(validityMessageFor(field, lang));
  };

  const clearValidity = (event: FormEvent<HTMLInputElement>) => {
    event.currentTarget.setCustomValidity("");
  };

  const modeLabel = (MODES.find((m) => m.key === mode) ?? MODES[0])[lang];
  const slotLabel = (SLOTS.find((s) => s.key === slot) ?? SLOTS[0])[lang];

  if (submitted) {
    const firstName = name.trim().split(/\s+/)[0];

    return (
      <div className={styles.formCard} role="status" aria-live="polite">
        <span className={styles.successIcon} aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path d="M4.5 12.5l5 5L20 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h2 className={styles.successTitle}>
          {ne
            ? firstName
              ? `धन्यवाद, ${firstName}।`
              : "धन्यवाद।"
            : `Thank you, ${firstName || "there"}.`}
        </h2>
        <p className={styles.successText}>
          {ne
            ? "तपाईंको परामर्श अनुरोध प्राप्त भयो। हाम्रो टोलीले एक कार्यदिनभित्र फोन वा इमेलमार्फत समय पुष्टि गर्नेछ।"
            : "Your consultation request has been received. Our team will confirm your slot by phone or email within one working day."}
        </p>

        <dl className={styles.summary}>
          {prakriti && (
            <div className={styles.summaryRow}>
              <dt className={styles.summaryLabel}>
                {ne ? "संलग्न प्रकृति" : "Prakriti attached"}
              </dt>
              <dd className={styles.summaryValue} style={{ color: prakriti.accent }}>
                {prakriti.title}
              </dd>
            </div>
          )}
          <div className={styles.summaryRow}>
            <dt className={styles.summaryLabel}>{ne ? "परामर्श" : "Consultation"}</dt>
            <dd className={styles.summaryValue}>{modeLabel}</dd>
          </div>
          <div className={styles.summaryRow}>
            <dt className={styles.summaryLabel}>{ne ? "छान्नुभएको मिति" : "Preferred date"}</dt>
            <dd className={styles.summaryValue}>
              {date ? formatPreferredDate(date, lang) : ne ? "जुनसुकै दिन" : "Flexible"}
            </dd>
          </div>
          <div className={styles.summaryRow}>
            <dt className={styles.summaryLabel}>{ne ? "छान्नुभएको समय" : "Preferred time"}</dt>
            <dd className={styles.summaryValue}>{slotLabel}</dd>
          </div>
          <div className={styles.summaryRow}>
            <dt className={styles.summaryLabel}>
              {ne ? "पुष्टि पठाउने ठाउँ" : "Confirmation to"}
            </dt>
            <dd className={styles.summaryValue}>
              {email}
              {phone ? ` · ${phone}` : ""}
            </dd>
          </div>
        </dl>

        <button type="button" className="btn btnGhost" onClick={reset}>
          {ne ? "अर्को परामर्श बुक गर्नुहोस्" : "Book another consultation"}
        </button>
      </div>
    );
  }

  return (
    <form ref={formRef} className={styles.formCard} onSubmit={handleSubmit}>
      <div className={styles.formHead}>
        <span className="eyebrow">{ne ? "अपोइन्टमेन्ट अनुरोध" : "Request an appointment"}</span>
        <h2 className={styles.formTitle}>
          {ne ? "आफ्नो सम्पर्क विवरण दिनुहोस्" : "Tell us how to reach you"}
        </h2>
        <p className={styles.formSub}>
          {ne
            ? "केही विवरण साझा गर्नुहोस्, हामी डा. आचार्यको क्लिनिकसँग मिलाएर सुविधाजनक समय पुष्टि गर्नेछौं।"
            : "Share a few details and we will confirm a convenient slot with Dr. Acharya's clinic."}
        </p>
      </div>

      <input type="hidden" name="prakriti" value={prakriti?.key ?? ""} />

      <div className={styles.grid}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="bk-name">
            {ne ? "पूरा नाम" : "Full name"} <span aria-hidden="true">*</span>
          </label>
          <input
            id="bk-name"
            name="name"
            className={styles.input}
            type="text"
            autoComplete="name"
            required
            placeholder={ne ? "तपाईंको पूरा नाम" : "Your full name"}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onInvalid={handleInvalid}
            onInput={clearValidity}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="bk-phone">
            {ne ? "फोन / ह्वाट्सएप" : "Phone / WhatsApp"} <span aria-hidden="true">*</span>
          </label>
          <input
            id="bk-phone"
            name="phone"
            className={styles.input}
            type="tel"
            autoComplete="tel"
            required
            placeholder="+977 …"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            onInvalid={handleInvalid}
            onInput={clearValidity}
          />
        </div>

        <div className={`${styles.field} ${styles.fieldFull}`}>
          <label className={styles.label} htmlFor="bk-email">
            {ne ? "इमेल" : "Email"} <span aria-hidden="true">*</span>
          </label>
          <input
            id="bk-email"
            name="email"
            className={styles.input}
            type="email"
            autoComplete="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onInvalid={handleInvalid}
            onInput={clearValidity}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="bk-mode">
            {ne ? "परामर्शको प्रकार" : "Consultation type"}
          </label>
          <select
            id="bk-mode"
            name="mode"
            className={styles.input}
            value={mode}
            onChange={(e) => setMode(e.target.value as ModeKey)}
          >
            {MODES.map((item) => (
              <option key={item.key} value={item.key}>
                {item[lang]}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="bk-date">
            {ne ? "छान्नुभएको मिति" : "Preferred date"}
          </label>
          <input
            id="bk-date"
            name="date"
            className={styles.input}
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className={`${styles.field} ${styles.fieldFull}`}>
          <label className={styles.label} htmlFor="bk-slot">
            {ne ? "छान्नुभएको समय" : "Preferred time"}
          </label>
          <select
            id="bk-slot"
            name="slot"
            className={styles.input}
            value={slot}
            onChange={(e) => setSlot(e.target.value as SlotKey)}
          >
            {SLOTS.map((item) => (
              <option key={item.key} value={item.key}>
                {item[lang]}
              </option>
            ))}
          </select>
        </div>

        <div className={`${styles.field} ${styles.fieldFull}`}>
          <label className={styles.label} htmlFor="bk-concerns">
            {ne ? "कुन कुरामा सहयोग चाहनुहुन्छ?" : "What would you like help with?"}
          </label>
          <textarea
            id="bk-concerns"
            name="concerns"
            className={styles.textarea}
            rows={4}
            placeholder={
              ne
                ? "आफ्ना मुख्य समस्या, ती कति समयदेखि छन्, र अहिले कुनै औषधि खानुहुन्छ भने संक्षेपमा लेख्नुहोस्।"
                : "Briefly describe your main concerns, how long they have been present, and any medication you take."
            }
            value={concerns}
            onChange={(e) => setConcerns(e.target.value)}
          />
        </div>
      </div>

      {submitError && (
        <p className={styles.errorBox} role="alert" aria-live="assertive">
          {ne
            ? "तपाईंको अनुरोध पठाउन सकिएन। कृपया केही क्षणपछि फेरि प्रयास गर्नुहोस् वा क्लिनिकमा सीधै फोन गर्नुहोस्।"
            : "We could not send your request. Please try again in a moment or call the clinic directly."}
        </p>
      )}

      <div className={styles.submitRow}>
        <button
          type="submit"
          className="btn btnPrimary"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
        >
          {isSubmitting
            ? ne
              ? "पठाउँदैछ…"
              : "Sending…"
            : ne
              ? "अपोइन्टमेन्ट अनुरोध गर्नुहोस्"
              : "Request appointment"}
        </button>
        <p className={styles.fine}>
          {ne
            ? "यो अनुरोध मात्र हो, पक्का समय होइन। हाम्रो टोलीले एक कार्यदिनभित्र फोन वा इमेलमार्फत पुष्टि गर्नेछ।"
            : "This is a request, not a confirmed slot. Our team will confirm by phone or email within one working day."}
        </p>
      </div>
    </form>
  );
}

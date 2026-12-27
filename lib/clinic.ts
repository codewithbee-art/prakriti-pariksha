import type { Lang } from "@/lib/i18n";
import type { Answers, ConstitutionKey, Scores } from "@/lib/prakriti/types";

/** sessionStorage key holding the verified clinic PIN. */
export const CLINIC_PIN_STORAGE_KEY = "pp.clinic.pin";

/** Request header carrying the clinic PIN to /api/history. */
export const CLINIC_PIN_HEADER = "x-clinic-pin";

export interface HistoryRecord {
  id: string;
  created_at: string;
  patient_name: string;
  phone: string;
  prakriti_key: ConstitutionKey;
  prakriti_title: string;
  scores: Scores;
  answers: Answers;
  lang: Lang;
}

export type HistoryListItem = Omit<HistoryRecord, "answers">;

/** Format a saved assessment timestamp in the active UI language. */
export function formatClinicDateTime(iso: string, lang: Lang): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  try {
    return new Intl.DateTimeFormat(lang === "ne" ? "ne-NP" : "en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  } catch {
    return date.toLocaleString();
  }
}

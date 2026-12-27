"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import styles from "./PrakritiQuiz.module.css";
import { useLanguage } from "./LanguageProvider";
import {
  CLINIC_PIN_HEADER,
  CLINIC_PIN_STORAGE_KEY,
  formatClinicDateTime,
  type HistoryRecord,
} from "@/lib/clinic";
import { localizeDigits, padNumber } from "@/lib/i18n";
import { STORAGE_KEY, classificationFromKey, isConstitutionKey } from "@/lib/prakriti/labels";
import {
  DOSHA_ORDER,
  TOTAL_QUESTIONS,
  getLocalizedQuestions,
  getLocalizedStages,
} from "@/lib/prakriti/questions";
import { CONSTITUTIONS, DOSHA_NE, buildReport } from "@/lib/prakriti/results";
import { DOSHA_LABELS, classify, scoreAnswers } from "@/lib/prakriti/scoring";
import { optionOrderFor, randomSeed } from "@/lib/prakriti/shuffle";
import type { Answers, ConstitutionKey, Dosha, Scores } from "@/lib/prakriti/types";
import { exportReportPdf } from "@/lib/export-pdf";

const ADVANCE_MS = 300;

/**
 * Copies text to the clipboard, falling back to a hidden textarea when the
 * async Clipboard API is unavailable or blocked (common in embedded webviews
 * and some permission-restricted browsers).
 */
async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the legacy path */
  }

  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

type Phase = "intro" | "quiz" | "result";

type ToastState =
  | { kind: "copied" }
  | { kind: "manual"; url: string }
  | { kind: "pdfError" }
  | null;

interface SavedState {
  phase?: Phase;
  answers?: Answers;
  index?: number;
  seed?: number;
}

/* ------------------------------------------------------------------ *
 * Small inline icons
 * ------------------------------------------------------------------ */

function IconArrowRight() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 12h15M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconArrowLeft() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20 12H5M11 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconCheck() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4.5 12.5l5 5L20 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconCross() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function IconChevron() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className={styles.chevronIcon}>
      <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconLeaf() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M20 4c0 9-5.5 14-12 14H5c0-8 5-13 15-14Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M4 21c2.5-6 6-9 11-11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function IconPrint() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 9V3h10v6M7 18H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="7" y="14" width="10" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function IconDownload() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3v12M7 10.5l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 17.5v1.5A2 2 0 0 0 6 21h12a2 2 0 0 0 2-2v-1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function IconShare() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="18" cy="5" r="2.6" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="6" cy="12" r="2.6" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="18" cy="19" r="2.6" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8.4 10.8l7.2-4.2M8.4 13.2l7.2 4.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function IconRetake() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20 12a8 8 0 1 1-2.6-5.9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M20 4v4.5h-4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ------------------------------------------------------------------ *
 * Accordion section
 * ------------------------------------------------------------------ */

interface SectionProps {
  id: string;
  index: string;
  title: string;
  summary: string;
  open: boolean;
  onToggle: (id: string) => void;
  children: ReactNode;
}

function Section({ id, index, title, summary, open, onToggle, children }: SectionProps) {
  return (
    <div className={`${styles.section} ${open ? styles.sectionOpen : ""}`}>
      <h3 className={styles.sectionHeading}>
        <button
          type="button"
          id={`section-btn-${id}`}
          className={styles.sectionHead}
          aria-expanded={open}
          aria-controls={`section-${id}`}
          onClick={() => onToggle(id)}
        >
          <span className={styles.sectionIndex}>{index}</span>
          <span className={styles.sectionText}>
            <span className={styles.sectionTitle}>{title}</span>
            <span className={styles.sectionSummary}>{summary}</span>
          </span>
          <span className={styles.sectionChevron} aria-hidden="true">
            <IconChevron />
          </span>
        </button>
      </h3>
      <div
        id={`section-${id}`}
        className={styles.sectionBody}
        role="region"
        aria-labelledby={`section-btn-${id}`}
      >
        <div className={styles.sectionInner}>
          <div className={styles.sectionContent}>{children}</div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Main component
 * ------------------------------------------------------------------ */

export default function PrakritiQuiz() {
  const { lang } = useLanguage();
  const ne = lang === "ne";
  const questions = useMemo(() => getLocalizedQuestions(lang), [lang]);
  const stages = useMemo(() => getLocalizedStages(lang), [lang]);

  const [phase, setPhase] = useState<Phase>("intro");
  const [answers, setAnswers] = useState<Answers>({});
  const [index, setIndex] = useState(0);
  const [seed, setSeed] = useState(1);
  const [pending, setPending] = useState<Dosha | null>(null);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [hydrated, setHydrated] = useState(false);
  const [hasProgress, setHasProgress] = useState(false);
  const [hasResult, setHasResult] = useState(false);
  const [shared, setShared] = useState<{ key: ConstitutionKey; scores: Scores } | null>(null);
  const [openSection, setOpenSection] = useState<string | null>("superpowers");
  const [toast, setToast] = useState<ToastState>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [history, setHistory] = useState<HistoryRecord | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<
    "missingPin" | "invalidPin" | "notFound" | "network" | null
  >(null);
  const [saveName, setSaveName] = useState("");
  const [savePhone, setSavePhone] = useState("");
  const [saveState, setSaveState] = useState<
    "idle" | "submitting" | "saved" | "invalid" | "error"
  >("idle");

  const timer = useRef<number | null>(null);
  const resultRef = useRef<HTMLElement | null>(null);
  const quizRef = useRef<HTMLDivElement | null>(null);

  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);

  /* ---------------- restore ---------------- */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const historyId = params.get("historyId");
    const sharedKey = params.get("r");
    const sharedScores = params.get("s");

    if (historyId) {
      setHistoryLoading(true);
      setHistoryError(null);

      let cancelled = false;
      let pin = "";
      try {
        pin = window.sessionStorage.getItem(CLINIC_PIN_STORAGE_KEY) ?? "";
      } catch {
        /* storage unavailable */
      }

      if (!pin) {
        setHistoryLoading(false);
        setHistoryError("missingPin");
        return;
      }

      (async () => {
        try {
          const response = await fetch(`/api/history?id=${encodeURIComponent(historyId)}`, {
            headers: { [CLINIC_PIN_HEADER]: pin },
            cache: "no-store",
          });
          if (cancelled) return;
          if (response.status === 401) {
            setHistoryError("invalidPin");
            return;
          }
          if (response.status === 404) {
            setHistoryError("notFound");
            return;
          }
          if (!response.ok) throw new Error(`History request failed: ${response.status}`);

          const data = (await response.json()) as { record?: HistoryRecord };
          if (cancelled) return;
          const record = data.record;
          if (!record || !isConstitutionKey(record.prakriti_key)) {
            throw new Error("Invalid saved record.");
          }

          const recordScores: Scores = {
            vata: Number(record.scores?.vata) || 0,
            pitta: Number(record.scores?.pitta) || 0,
            kapha: Number(record.scores?.kapha) || 0,
          };

          setAnswers(record.answers && typeof record.answers === "object" ? record.answers : {});
          setHistory({ ...record, scores: recordScores });
          setOpenSection("superpowers");
          setPhase("result");
          setHasResult(false);
          setHasProgress(false);
          setHydrated(true);
        } catch {
          if (!cancelled) setHistoryError("network");
        } finally {
          if (!cancelled) setHistoryLoading(false);
        }
      })();

      return () => {
        cancelled = true;
      };
    }

    if (sharedKey && isConstitutionKey(sharedKey) && sharedScores) {
      const parts = sharedScores.split(",").map((n) => Number(n));
      if (parts.length === 3 && parts.every((n) => Number.isFinite(n) && n >= 0)) {
        const sum = parts[0] + parts[1] + parts[2];
        if (sum > 0) {
          setShared({
            key: sharedKey,
            scores: {
              vata: Math.round((parts[0] / sum) * 100),
              pitta: Math.round((parts[1] / sum) * 100),
              kapha: Math.round((parts[2] / sum) * 100),
            },
          });
          setPhase("result");
          setHydrated(true);
          return;
        }
      }
    }

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as SavedState;
        const savedAnswers = saved.answers ?? {};
        const savedCount = Object.keys(savedAnswers).length;

        if (savedCount > 0) {
          setAnswers(savedAnswers);
        }
        if (typeof saved.seed === "number" && saved.seed > 0) setSeed(saved.seed);
        if (typeof saved.index === "number") {
          setIndex(Math.min(Math.max(saved.index, 0), TOTAL_QUESTIONS - 1));
        }
        if (savedCount >= TOTAL_QUESTIONS) {
          setHasResult(true);
        } else if (savedCount > 0) {
          setHasProgress(true);
        }
      }
    } catch {
      /* storage unavailable — run stateless */
    }

    setHydrated(true);
  }, []);

  /* ---------------- persist ---------------- */
  useEffect(() => {
    // Shared and saved-history views are read-only — never overwrite the visitor's own progress.
    if (!hydrated || shared || history) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ phase, answers, index, seed }));
    } catch {
      /* ignore quota / privacy errors */
    }
  }, [phase, answers, index, seed, hydrated, shared, history]);

  // Tell the site header when a result appears (or is cleared), so its
  // internal "Book Consultation" link can carry the visitor's constitution.
  useEffect(() => {
    if (!hydrated) return;
    window.dispatchEvent(new Event("pp:result"));
  }, [hydrated, phase, answers, index, seed]);

  /* ---------------- timers ---------------- */
  const clearTimer = () => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  useEffect(() => {
    if (phase === "result" && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [phase]);

  // Keep the quiz card (stage header, progress bar, prompt and options) in
  // view when starting or advancing questions, sitting just below the sticky
  // header. The intro falls back to scrolling the page to the top.
  const didMount = useRef(false);
  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    if (phase === "result") return; // the result scroll is handled above
    if (phase === "quiz" && quizRef.current) {
      quizRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [phase, index]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  /* ---------------- derived ---------------- */
  const detail = useMemo(() => scoreAnswers(answers), [answers]);

  const scores: Scores = history ? history.scores : shared ? shared.scores : detail.scores;

  const classification = useMemo(() => {
    if (history) return classificationFromKey(history.prakriti_key, history.scores);
    if (shared) return classificationFromKey(shared.key, shared.scores);
    return classify(detail.scores);
  }, [history, shared, detail.scores]);

  const report = useMemo(
    () => buildReport(classification, scores, answers, lang),
    [classification, scores, answers, lang]
  );

  const question = questions[Math.min(index, TOTAL_QUESTIONS - 1)];
  const stage = stages[question.stage - 1];

  const orderedOptions = useMemo(() => {
    const order = optionOrderFor(question.id, seed);
    return order.map((i) => question.options[i]);
  }, [question, seed]);

  const stageStats = useMemo(
    () =>
      stages.map((s) => {
        const items = questions.filter((q) => q.stage === s.id);
        const done = items.filter((q) => answers[q.id]).length;
        return { ...s, done, total: items.length, active: question.stage === s.id };
      }),
    [answers, question.stage, questions, stages]
  );

  /* ---------------- actions ---------------- */
  const startQuiz = () => {
    clearTimer();
    setAnswers({});
    setIndex(0);
    setPending(null);
    setDirection(1);
    setSeed(randomSeed());
    setHasResult(false);
    setPhase("quiz");
  };

  const resumeQuiz = () => {
    setPending(null);
    setPhase("quiz");
  };

  const choose = (dosha: Dosha) => {
    if (pending) return;
    setPending(dosha);
    const currentIndex = index;

    timer.current = window.setTimeout(() => {
      timer.current = null;
      setAnswers((prev) => ({ ...prev, [questions[currentIndex].id]: dosha }));
      setPending(null);
      setDirection(1);

      if (currentIndex + 1 >= TOTAL_QUESTIONS) {
        setPhase("result");
        setHasResult(true);
        setHasProgress(false);
        setOpenSection("superpowers");
      } else {
        setIndex(currentIndex + 1);
      }
    }, ADVANCE_MS);
  };

  const goBack = () => {
    clearTimer();
    setPending(null);
    setDirection(-1);
    if (index === 0) {
      setPhase("intro");
    } else {
      setIndex((i) => Math.max(0, i - 1));
    }
  };

  const retake = () => {
    clearTimer();
    setAnswers({});
    setIndex(0);
    setPending(null);
    setDirection(1);
    setSeed(randomSeed());
    setShared(null);
    setHistory(null);
    setHistoryError(null);
    setHistoryLoading(false);
    setSaveState("idle");
    setSaveName("");
    setSavePhone("");
    setHasResult(false);
    setHasProgress(false);
    setOpenSection("superpowers");
    setPhase("quiz");

    try {
      const url = new URL(window.location.href);
      url.search = "";
      window.history.replaceState({}, "", url.toString());
    } catch {
      /* ignore */
    }
  };

  const shareReport = async () => {
    const url = `${window.location.origin}/prakriti-test?r=${report.key}&s=${scores.vata},${scores.pitta},${scores.kapha}`;
    const payload = {
      title: ne ? `मेरो प्रकृति: ${report.title}` : `My Prakriti: ${report.title}`,
      text: report.mirrorText,
      url,
    };

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share(payload);
        return;
      } catch (err) {
        // The visitor dismissed the native share sheet — do nothing.
        if (err instanceof DOMException && err.name === "AbortError") return;
        // Any other failure: fall through and copy the link instead.
      }
    }

    const copied = await copyToClipboard(url);
    setToast(copied ? { kind: "copied" } : { kind: "manual", url });
  };

  const printReport = () => {
    window.print();
  };

  const downloadReportPdf = async () => {
    const root = resultRef.current;
    if (!root || isExporting) return;

    setIsExporting(true);
    try {
      await exportReportPdf({
        root,
        exportClass: styles.exporting,
        excludeClass: styles.toast,
        filename: `prakriti-report-${report.key}-${lang}.pdf`,
        title: ne
          ? `प्रकृति परीक्षण प्रतिवेदन — ${report.title}`
          : `Prakriti Pariksha Report — ${report.title}`,
        subject: ne
          ? "डा. बिष्णु आचार्य · आयुर्वेद क्लिनिक · प्रकृति परीक्षण"
          : "Dr. Bishnu Acharya · Ayurvedic Clinic · Prakriti Pariksha",
      });
    } catch (error) {
      console.error("Prakriti report PDF export failed", error);
      setToast({ kind: "pdfError" });
    } finally {
      setIsExporting(false);
    }
  };

  const saveForDoctor = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saveState === "submitting") return;

    const patientName = saveName.trim();
    const phone = savePhone.trim();
    if (!patientName || phone.replace(/\D/g, "").length < 7) {
      setSaveState("invalid");
      return;
    }

    setSaveState("submitting");
    try {
      const response = await fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientName,
          phone,
          prakritiKey: report.key,
          prakritiTitle: report.title,
          scores,
          answers,
          lang,
        }),
      });
      if (!response.ok) throw new Error(`Saving result failed: ${response.status}`);
      const data = (await response.json()) as { success?: boolean; id?: string };
      if (!data.success) throw new Error("Saving result failed.");
      setSaveState("saved");
    } catch (error) {
      console.error("Saving Prakriti result for doctor failed", error);
      setSaveState("error");
    }
  };

  /* ---------------- keyboard ---------------- */
  useEffect(() => {
    if (phase !== "quiz") return;

    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;

      if (event.key === "1" || event.key === "2" || event.key === "3") {
        const option = orderedOptions[Number(event.key) - 1];
        if (option) {
          event.preventDefault();
          choose(option.dosha);
        }
        return;
      }

      if (event.key === "ArrowLeft" || event.key === "Backspace") {
        event.preventDefault();
        goBack();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  /* ---------------- donut geometry ---------------- */
  const totalScore = Math.max(1, scores.vata + scores.pitta + scores.kapha);
  const vPct = (scores.vata / totalScore) * 100;
  const pPct = (scores.pitta / totalScore) * 100;
  const kPct = 100 - vPct - pPct;
  const donut = `conic-gradient(${CONSTITUTIONS.vata.accent} 0% ${vPct}%, ${CONSTITUTIONS.pitta.accent} ${vPct}% ${
    vPct + pPct
  }%, ${CONSTITUTIONS.kapha.accent} ${vPct + pPct}% ${vPct + pPct + kPct}%)`;

  const primaryName = ne
    ? DOSHA_NE[classification.primary].name
    : DOSHA_LABELS[classification.primary].name;

  const toggleSection = (id: string) => {
    setOpenSection((current) => (current === id ? null : id));
  };

  /* ================================================================
     RENDER
     ================================================================ */

  if (historyLoading) {
    return (
      <div className={styles.root}>
        <section className={styles.historyState} role="status" aria-live="polite">
          <span className="eyebrow">{ne ? "सुरक्षित प्रतिवेदन" : "Saved report"}</span>
          <h1 className={styles.historyStateTitle}>
            {ne ? "सुरक्षित प्रतिवेदन लोड हुँदैछ…" : "Loading saved report…"}
          </h1>
        </section>
      </div>
    );
  }

  if (historyError) {
    const errorText =
      historyError === "missingPin"
        ? ne
          ? "यो सुरक्षित प्रतिवेदन हेर्न पहिले चिकित्सक इतिहास पृष्ठमा क्लिनिक PIN प्रविष्ट गर्नुहोस्।"
          : "Enter the clinic PIN on the Doctor History page first to open this saved report."
        : historyError === "invalidPin"
          ? ne
            ? "क्लिनिक PIN मिलेन वा म्याद सकियो। कृपया इतिहास पृष्ठबाट फेरि PIN प्रविष्ट गर्नुहोस्।"
            : "The clinic PIN is invalid or has expired. Please enter it again from Doctor History."
          : historyError === "notFound"
            ? ne
              ? "यो अभिलेख भेटिएन वा हटाइएको हुन सक्छ।"
              : "This saved record could not be found. It may have been removed."
            : ne
              ? "सर्भरसँग सम्पर्क हुन सकेन। कृपया फेरि प्रयास गर्नुहोस्।"
              : "Could not reach the server. Please try again.";

    return (
      <div className={styles.root}>
        <section className={styles.historyState}>
          <span className="eyebrow">{ne ? "सुरक्षित प्रतिवेदन" : "Saved report"}</span>
          <h1 className={styles.historyStateTitle}>
            {ne ? "यो प्रतिवेदन हेर्न सकिएन" : "We couldn't open this saved report"}
          </h1>
          <p className={styles.historyStateText}>{errorText}</p>
          <div className={styles.historyStateActions}>
            <Link href="/history" className="btn btnPrimary">
              {ne ? "चिकित्सक इतिहासमा जानुहोस्" : "Go to Doctor History"}
            </Link>
            <Link href="/prakriti-test" className="btn btnGhost">
              {ne ? "नयाँ परीक्षण सुरु गर्नुहोस्" : "Take the assessment"}
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className={styles.root}>
      <div aria-live="polite" className={styles.srOnly}>
        {phase === "quiz"
          ? ne
            ? `प्रश्न ${localizeDigits(index + 1, lang)} / ${localizeDigits(TOTAL_QUESTIONS, lang)}। ${question.prompt}`
            : `Question ${index + 1} of ${TOTAL_QUESTIONS}. ${question.prompt}`
          : ""}
      </div>

      {/* ---------------------------------------------------------- INTRO */}
      {phase === "intro" && (
        <section className={styles.intro}>
          <div className={styles.introHead}>
            <span className="eyebrow">{ne ? "प्रकृति परीक्षण" : "Prakriti Pariksha"}</span>
            <h1 className={styles.introTitle}>
              {ne ? (
                <>
                  आफू जन्मँदै ल्याएको
                  <br />
                  शरीरलाई चिन्नुहोस्।
                </>
              ) : (
                <>
                  Meet the body
                  <br />
                  you were born with.
                </>
              )}
            </h1>
            <p className={styles.introLede}>
              {ne
                ? "तीस प्रश्न, करिब छ मिनेटको शान्त समय। यहाँ सही वा गलत उत्तर हुँदैनन् — केवल तपाईंमा सधैं रहेको ढाँचा हुन्छ। सोचविचार नगरी सहजै उत्तर दिनुहोस्, हामी तपाईंको वात, पित्त र कफको अनुपातलाई व्यक्तिगत प्रकृति प्रतिवेदनमा बदल्नेछौं।"
                : "Thirty questions, about six quiet minutes. There are no right answers — only the pattern that has always been yours. Answer instinctively and we will map your Vata, Pitta and Kapha proportions into a personal constitution report."}
            </p>
          </div>

          <div className={styles.introMeta}>
            <span>{ne ? "३० प्रश्न" : "30 questions"}</span>
            <span className={styles.metaDot} aria-hidden="true" />
            <span>{ne ? "करिब ६ मिनेट" : "~6 minutes"}</span>
            <span className={styles.metaDot} aria-hidden="true" />
            <span>{ne ? "साइनअप आवश्यक छैन" : "No sign-up needed"}</span>
          </div>

          <ol className={styles.stageList}>
            {stages.map((s) => (
              <li key={s.id} className={styles.stageItem}>
                <span className={styles.stageNum}>{localizeDigits(s.index, lang)}</span>
                <div className={styles.stageBody}>
                  <h2 className={styles.stageTitle}>{s.title}</h2>
                  <p className={styles.stageSub}>{s.subtitle}</p>
                  <p className={styles.stageFocus}>{s.focus}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className={styles.introActions}>
            <button type="button" className={`btn btnPrimary ${styles.startBtn}`} onClick={startQuiz}>
              {ne ? "परीक्षण सुरु गर्नुहोस्" : "Begin the assessment"}
              <IconArrowRight />
            </button>

            {hasProgress && (
              <button type="button" className="btn btnGhost" onClick={resumeQuiz}>
                {ne
                  ? `जहाँ छोड्नुभयो, त्यहींबाट जारी राख्नुहोस् (${localizeDigits(answeredCount, lang)}/${localizeDigits(TOTAL_QUESTIONS, lang)})`
                  : `Resume where I left off (${answeredCount}/${TOTAL_QUESTIONS})`}
              </button>
            )}

            {hasResult && !hasProgress && (
              <button type="button" className="btn btnGhost" onClick={() => setPhase("result")}>
                {ne ? "मेरो पछिल्लो नतिजा हेर्नुहोस्" : "View my last result"}
              </button>
            )}
          </div>

          <p className={styles.introNote}>
            <IconLeaf />
            {ne
              ? "विकल्पहरू जानाजान मिसाइएका छन् र कुनै पनि दोषको नाम लेखिएको छैन, ताकि तपाईंका उत्तर सोचविचार नगरी सहजै आऊन्।"
              : "Options are intentionally shuffled and never labelled by dosha, so your answers stay instinctive rather than intellectual."}
          </p>
        </section>
      )}

      {/* ---------------------------------------------------------- QUIZ */}
      {phase === "quiz" && (
        <section className={styles.quiz} aria-label={ne ? "प्रकृति परीक्षण" : "Prakriti assessment"}>
          <div className={styles.frame} ref={quizRef}>
            <div className={styles.frameBar}>
              <div className={styles.frameBarTop}>
                <span className={styles.frameSection}>
                  {ne
                    ? `खण्ड ${localizeDigits(question.stage, lang)}: ${stage.title}`
                    : `Section ${question.stage}: ${stage.title}`}
                </span>
                <span className={styles.counter}>
                  {padNumber(index + 1, lang)}
                  <span className={styles.counterTotal}>
                    {" "}
                    / {localizeDigits(TOTAL_QUESTIONS, lang)}
                  </span>
                </span>
              </div>

              <div className={styles.progressTrack} aria-hidden="true">
                {stageStats.map((s) => (
                  <div key={s.id} className={`${styles.segment} ${s.active ? styles.segmentActive : ""}`}>
                    <div
                      className={styles.segmentFill}
                      style={{ width: `${Math.round((s.done / s.total) * 100)}%` }}
                    />
                  </div>
                ))}
              </div>

              <div className={styles.stageLabels} aria-hidden="true">
                {stages.map((s) => (
                  <span key={s.id} className={s.id === question.stage ? styles.stageLabelActive : styles.stageLabel}>
                    {s.title}
                  </span>
                ))}
              </div>
            </div>

            <div className={styles.cardWrap}>
              <div
                key={`${question.id}-${direction}`}
                className={`${styles.card} ${direction === 1 ? styles.slideIn : styles.slideInBack}`}
              >
                <div className={styles.cardTop}>
                  <span className={styles.qIndex}>{padNumber(index + 1, lang)}</span>
                  <span className={styles.qStage}>
                    {ne
                      ? `प्रश्न ${localizeDigits(index + 1, lang)} / ${localizeDigits(TOTAL_QUESTIONS, lang)}`
                      : `Question ${index + 1} of ${TOTAL_QUESTIONS}`}
                  </span>
                </div>

                <h1 className={styles.qPrompt} id="quiz-prompt">
                  {question.prompt}
                </h1>
                {question.hint && <p className={styles.qHint}>{question.hint}</p>}

                <div className={styles.options} role="radiogroup" aria-labelledby="quiz-prompt">
                  {orderedOptions.map((option, i) => {
                    const isPicking = pending === option.dosha;
                    const isChosen = pending === null && answers[question.id] === option.dosha;

                    return (
                      <button
                        key={option.dosha}
                        type="button"
                        role="radio"
                        aria-checked={isChosen || isPicking}
                        className={`${styles.option} ${isChosen ? styles.optionChosen : ""} ${
                          isPicking ? styles.optionPicking : ""
                        }`}
                        onClick={() => choose(option.dosha)}
                        disabled={pending !== null}
                      >
                        <span className={styles.optionKey} aria-hidden="true">
                          {(ne ? ["क", "ख", "ग"] : ["A", "B", "C"])[i]}
                        </span>
                        <span className={styles.optionText}>{option.text}</span>
                        <span className={styles.optionTick} aria-hidden="true">
                          {isPicking || isChosen ? <IconCheck /> : null}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className={styles.cardFoot}>
                  <button type="button" className={styles.backBtn} onClick={goBack}>
                    <IconArrowLeft />
                    {ne ? "अघिल्लो" : "Back"}
                  </button>
                  <span className={styles.keyHint}>{ne ? "१ · २ · ३ थिच्नुहोस्" : "Press 1 · 2 · 3"}</span>
                </div>
              </div>

              <button
                type="button"
                className={styles.exitBtn}
                onClick={() => {
                  clearTimer();
                  setPending(null);
                  setPhase("intro");
                }}
              >
                {ne ? "बचत गरेर बाहिरिनुहोस्" : "Save & exit"}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ---------------------------------------------------------- RESULT */}
      {phase === "result" && (
        <section className={styles.result} ref={resultRef}>
          <div className={styles.printHeader}>
            <span>
              {ne ? "डा. बिष्णु आचार्य · आयुर्वेद क्लिनिक" : "Dr. Bishnu Acharya · Ayurvedic Clinic"}
            </span>
            <span>{ne ? "प्रकृति परीक्षण प्रतिवेदन" : "Prakriti Pariksha Report"}</span>
          </div>

          {history && (
            <div className={styles.historyBanner}>
              <span className={styles.historyBannerKicker}>
                {ne ? "क्लिनिकमा सुरक्षित प्रतिवेदन" : "Saved in-clinic assessment"}
              </span>
              <div className={styles.historyBannerGrid}>
                <div className={styles.historyMeta}>
                  <span className={styles.historyMetaLabel}>{ne ? "बिरामी" : "Patient"}</span>
                  <strong className={styles.historyMetaValue}>{history.patient_name}</strong>
                </div>
                <div className={styles.historyMeta}>
                  <span className={styles.historyMetaLabel}>{ne ? "फोन" : "Phone"}</span>
                  <strong className={styles.historyMetaValue} dir="ltr">
                    {history.phone}
                  </strong>
                </div>
                <div className={styles.historyMeta}>
                  <span className={styles.historyMetaLabel}>
                    {ne ? "परीक्षण मिति" : "Assessed on"}
                  </span>
                  <strong className={styles.historyMetaValue}>
                    {formatClinicDateTime(history.created_at, lang)}
                  </strong>
                </div>
              </div>
            </div>
          )}

          <div className={styles.resultHero}>
            <div className={styles.resultHeroText}>
              <span className={`eyebrow ${styles.resultEyebrow}`}>
                {ne ? "तपाईंको प्रकृति" : "Your Prakriti"}
              </span>
              <h1 className={styles.resultTitle}>{report.title}</h1>
              <p className={styles.resultSub}>{report.subtitle}</p>
              <p className={styles.resultEssence}>{report.essence}</p>

              <div className={styles.badgeRow}>
                <span className={styles.badge}>
                  {ne ? `तपाईंको प्रकृति: ${report.title}` : `Your constitution: ${report.title}`}
                </span>
                <span className={styles.badgeGhost}>{report.tagline}</span>
              </div>
            </div>

            <div className={styles.donutWrap}>
              <div className={styles.donut} style={{ background: donut }}>
                <div className={styles.donutHole}>
                  <span className={styles.donutValue}>
                    {localizeDigits(scores[classification.primary], lang)}%
                  </span>
                  <span className={styles.donutLabel}>{primaryName}</span>
                </div>
              </div>
              <span className={styles.sanskrit} lang="sa">
                {report.sanskrit}
              </span>
            </div>
          </div>

          {/* Scores */}
          <div className={styles.scoreCard}>
            <div className={styles.scoreCardHead}>
              <h2 className={styles.blockTitle}>
                {ne ? "तपाईंको दोषको अनुपात" : "Your dosha breakdown"}
              </h2>
              <span className={styles.scoreMeta}>
                {ne
                  ? `३० उत्तरका आधारमा भारित · ${localizeDigits(detail.answered || TOTAL_QUESTIONS, lang)} उत्तर समावेश`
                  : `Weighted across 30 answers · ${detail.answered || TOTAL_QUESTIONS} recorded`}
              </span>
            </div>

            <div className={styles.scoreRows}>
              {DOSHA_ORDER.map((dosha, i) => {
                const meta = DOSHA_LABELS[dosha];
                const value = scores[dosha];
                return (
                  <div key={dosha} className={styles.scoreRow}>
                    <div className={styles.scoreHead}>
                      <span className={styles.scoreName}>
                        {ne ? DOSHA_NE[dosha].name : meta.name}
                      </span>
                      <span className={styles.scoreEnglish}>
                        {ne ? DOSHA_NE[dosha].english : meta.english}
                      </span>
                      <span className={styles.scoreValue}>{localizeDigits(value, lang)}%</span>
                    </div>
                    <div className={styles.scoreTrack}>
                      <div
                        className={styles.scoreFill}
                        style={{
                          width: `${value}%`,
                          background: CONSTITUTIONS[dosha].accent,
                          animationDelay: `${i * 140}ms`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {report.confidenceNote && <p className={styles.confidence}>{report.confidenceNote}</p>}
          </div>

          {/* Why this matches you */}
          <div className={styles.mirrorCard}>
            <div className={styles.mirrorHead}>
              <span className={styles.mirrorIcon} aria-hidden="true">
                <IconLeaf />
              </span>
              <h2 className={styles.blockTitle}>
                {ne ? "यो तपाईंसँग किन मिल्छ" : "Why this matches you"}
              </h2>
            </div>

            <p className={styles.mirrorText}>
              {report.traits.length > 0 ? (
                ne ? (
                  <>
                    तपाईंका आफ्नै शब्दमा:{" "}
                    {report.traits.map((trait, i) => (
                      <span key={trait}>
                        <strong className={styles.mirrorTrait}>{trait}</strong>
                        {i < report.traits.length - 1
                          ? i === report.traits.length - 2
                            ? " र "
                            : ", "
                          : "। "}
                      </span>
                    ))}
                    यही नै {report.short} प्रकृतिको विशेषता हो — {report.mirrorClose}।
                  </>
                ) : (
                  <>
                    In your own words, you described{" "}
                    {report.traits.map((trait, i) => (
                      <span key={trait}>
                        <strong className={styles.mirrorTrait}>{trait}</strong>
                        {i < report.traits.length - 1
                          ? i === report.traits.length - 2
                            ? " and "
                            : ", "
                          : ". "}
                      </span>
                    ))}
                    That is the signature of {report.short} — {report.mirrorClose}.
                  </>
                )
              ) : (
                report.mirrorText
              )}
            </p>

            {report.signals.length > 0 && (
              <div className={styles.signalRow}>
                <span className={styles.signalLabel}>
                  {ne ? "यो नतिजालाई आकार दिने संकेतहरू" : "Signals that shaped this result"}
                </span>
                <div className={styles.chips}>
                  {report.signals.map((signal) => (
                    <span key={signal.label} className={styles.chip} title={signal.trait}>
                      {signal.label}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Deep dive */}
          <div className={styles.sections} data-pdf-unwrap>
            <Section
              id="superpowers"
              index={localizeDigits("01", lang)}
              title={ne ? "तपाईंका जन्मजात शक्तिहरू" : "Your natural superpowers"}
              summary={
                ne
                  ? "सन्तुलनमा हुँदा तपाईंलाई सहजै आउने गुणहरू"
                  : "What you do effortlessly when you are in balance"
              }
              open={openSection === "superpowers"}
              onToggle={toggleSection}
            >
              <div className={styles.itemList}>
                {report.superpowers.map((item) => (
                  <div key={item.title} className={styles.item}>
                    <div className={styles.itemTop}>
                      <h4 className={styles.itemTitle}>{item.title}</h4>
                      {item.source && (
                        <span
                          className={styles.sourceTag}
                          style={{ color: CONSTITUTIONS[item.source].accent, borderColor: `${CONSTITUTIONS[item.source].accent}44` }}
                        >
                          {ne ? DOSHA_NE[item.source].name : DOSHA_LABELS[item.source].name}
                        </span>
                      )}
                    </div>
                    <p className={styles.itemBody}>{item.body}</p>
                  </div>
                ))}
              </div>
            </Section>

            <Section
              id="warnings"
              index={localizeDigits("02", lang)}
              title={ne ? "असन्तुलनका प्रारम्भिक संकेत" : "Early imbalance warning signs"}
              summary={
                ne
                  ? "तनाव वा गलत खानपानले सबैभन्दा पहिले कुन लक्षण देखिन्छ"
                  : "What shows up first when stress or food goes wrong"
              }
              open={openSection === "warnings"}
              onToggle={toggleSection}
            >
              <div className={styles.itemList}>
                {report.warnings.map((item) => (
                  <div key={item.title} className={`${styles.item} ${styles.itemWarn}`}>
                    <div className={styles.itemTop}>
                      <h4 className={styles.itemTitle}>{item.title}</h4>
                      {item.source && (
                        <span
                          className={styles.sourceTag}
                          style={{ color: CONSTITUTIONS[item.source].accent, borderColor: `${CONSTITUTIONS[item.source].accent}44` }}
                        >
                          {ne ? DOSHA_NE[item.source].name : DOSHA_LABELS[item.source].name}
                        </span>
                      )}
                    </div>
                    <p className={styles.itemBody}>{item.body}</p>
                  </div>
                ))}
              </div>
              <p className={styles.sectionNote}>
                {ne
                  ? "यीमध्ये दुई वा बढी लक्षण केही हप्ताभन्दा बढी समयदेखि देखिएका छन् भने क्लिनिकमा परामर्श लिनु वास्तवमै उपयोगी हुन्छ — विकृति (हालको असन्तुलन) प्रकृतिबाट छुट्टै मूल्याङ्कन गरिन्छ।"
                  : "If two or more of these have been present for more than a few weeks, that is the point at which a clinical consultation is genuinely useful — Vikriti (current imbalance) is assessed separately from Prakriti."}
              </p>
            </Section>

            <Section
              id="diet"
              index={localizeDigits("03", lang)}
              title={ne ? "व्यक्तिगत आहार योजना" : "Personalised diet blueprint"}
              summary={
                ne
                  ? "के खाने, के नखाने र खाने समय"
                  : "Foods to favour, foods to minimise, and meal timing"
              }
              open={openSection === "diet"}
              onToggle={toggleSection}
            >
              <div className={styles.dietGrid}>
                <div className={styles.dietCol}>
                  <h4 className={`${styles.dietColHead} ${styles.dietFavor}`}>
                    <span className={styles.dietIcon}>
                      <IconCheck />
                    </span>
                    {ne ? "के खाने" : "Favour"}
                  </h4>
                  <ul className={styles.dietList}>
                    {report.diet.favor.map((item) => (
                      <li key={item.body} className={styles.dietItem}>
                        <span className={styles.bullet} style={{ background: item.source ? CONSTITUTIONS[item.source].accent : undefined }} />
                        {item.body}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={styles.dietCol}>
                  <h4 className={`${styles.dietColHead} ${styles.dietMinimise}`}>
                    <span className={styles.dietIcon}>
                      <IconCross />
                    </span>
                    {ne ? "के नखाने" : "Minimise"}
                  </h4>
                  <ul className={styles.dietList}>
                    {report.diet.minimize.map((item) => (
                      <li key={item.body} className={styles.dietItem}>
                        <span className={styles.bulletMuted} />
                        {item.body}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className={styles.callout}>
                <span className={styles.calloutLabel}>
                  {ne ? "खानाको उत्तम समय" : "Ideal meal timing"}
                </span>
                <p className={styles.calloutText}>{report.diet.timing}</p>
              </div>

              <p className={styles.sectionNote}>{report.diet.note}</p>
            </Section>

            <Section
              id="routine"
              index={localizeDigits("04", lang)}
              title={ne ? "दिनचर्या र व्यायाम" : "Daily routine (Dinacharya) & exercise"}
              summary={
                ne
                  ? "उठ्ने समय, चल्ने शैली र तनाव सम्हाल्ने बानी"
                  : "Wake time, movement style and stress-reset habits"
              }
              open={openSection === "routine"}
              onToggle={toggleSection}
            >
              <div className={styles.routineGrid}>
                <div className={styles.routineCard}>
                  <span className={styles.routineLabel}>
                    {ne ? "उठ्ने उत्तम समय" : "Best time to wake"}
                  </span>
                  <p className={styles.routineValue}>{report.routine.wake}</p>
                </div>
                <div className={styles.routineCard}>
                  <span className={styles.routineLabel}>{ne ? "उत्तम निद्रा" : "Ideal sleep"}</span>
                  <p className={styles.routineValue}>{report.routine.sleep}</p>
                </div>
              </div>

              <div className={styles.routineBlock}>
                <span className={styles.routineLabel}>
                  {ne ? "व्यायामको उत्तम शैली" : "Ideal workout style"}
                </span>
                <p className={styles.routineText}>{report.routine.workout}</p>
              </div>

              <div className={styles.routineBlock}>
                <span className={styles.routineLabel}>
                  {ne ? "तनाव सम्हाल्ने बानीहरू" : "Stress-reset habits"}
                </span>
                <ul className={styles.resetList}>
                  {report.routine.stressReset.map((item) => (
                    <li key={item} className={styles.resetItem}>
                      <span className={styles.resetDot} />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <p className={styles.sectionNote}>{report.routine.note}</p>
            </Section>
          </div>

          {/* Save result for the doctor */}
          {!history && !shared && (
            <div className={styles.saveCard} data-print="hide">
              <div className={styles.saveHead}>
                <span className={styles.saveIcon} aria-hidden="true">
                  <IconLeaf />
                </span>
                <div>
                  <h2 className={styles.saveTitle}>
                    {ne
                      ? "डाक्टरको लागि नतिजा सुरक्षित गर्नुहोस्"
                      : "Save Result for Doctor"}
                  </h2>
                  <p className={styles.saveText}>
                    {ne
                      ? "क्लिनिकमा डा. बिष्णु आचार्यले तपाईंको पूरा प्रतिवेदन सहजै हेर्न सक्नुहोस् भन्नका लागि कृपया आफ्नो नाम र फोन नम्बर लेख्नुहोस्।"
                      : "Add your name and phone number so Dr. Bishnu Acharya can open your complete report in clinic."}
                  </p>
                </div>
              </div>

              {saveState === "saved" ? (
                <div className={styles.saveBadge} role="status">
                  <span className={styles.saveBadgeIcon} aria-hidden="true">
                    <IconCheck />
                  </span>
                  <span>
                    {ne
                      ? "सुरक्षित भयो! डा. बिष्णु आचार्यले अब तपाईंको प्रतिवेदन हेर्न सक्नुहुनेछ।"
                      : "Saved! Dr. Bishnu Acharya can now view your report"}
                  </span>
                </div>
              ) : (
                <>
                  <form className={styles.saveForm} onSubmit={saveForDoctor}>
                    <div className={styles.saveField}>
                      <label className={styles.saveLabel} htmlFor="pp-save-name">
                        {ne ? "पूरा नाम" : "Full Name"}
                      </label>
                      <input
                        id="pp-save-name"
                        className={styles.saveInput}
                        type="text"
                        autoComplete="name"
                        aria-required="true"
                        placeholder={ne ? "तपाईंको पूरा नाम" : "Your full name"}
                        value={saveName}
                        onChange={(e) => {
                          setSaveName(e.target.value);
                          if (saveState === "invalid" || saveState === "error") setSaveState("idle");
                        }}
                      />
                    </div>
                    <div className={styles.saveField}>
                      <label className={styles.saveLabel} htmlFor="pp-save-phone">
                        {ne ? "फोन नम्बर" : "Phone Number"}
                      </label>
                      <input
                        id="pp-save-phone"
                        className={styles.saveInput}
                        type="tel"
                        autoComplete="tel"
                        aria-required="true"
                        placeholder="+977 …"
                        value={savePhone}
                        onChange={(e) => {
                          setSavePhone(e.target.value);
                          if (saveState === "invalid" || saveState === "error") setSaveState("idle");
                        }}
                      />
                    </div>
                    <button
                      type="submit"
                      className={`btn btnPrimary ${styles.saveBtn}`}
                      disabled={saveState === "submitting"}
                      aria-busy={saveState === "submitting"}
                    >
                      {saveState === "submitting"
                        ? ne
                          ? "सुरक्षित हुँदैछ…"
                          : "Saving…"
                        : ne
                          ? "नतिजा सुरक्षित गर्नुहोस्"
                          : "Save Result"}
                    </button>
                  </form>
                  {saveState === "invalid" && (
                    <p className={styles.saveError} role="alert">
                      {ne
                        ? "कृपया पूरा नाम र मान्य फोन नम्बर लेख्नुहोस्।"
                        : "Please enter a full name and a valid phone number."}
                    </p>
                  )}
                  {saveState === "error" && (
                    <p className={styles.saveError} role="alert">
                      {ne
                        ? "नतिजा सुरक्षित गर्न सकिएन। कृपया फेरि प्रयास गर्नुहोस्।"
                        : "Could not save the result. Please try again."}
                    </p>
                  )}
                </>
              )}
            </div>
          )}

          {/* CTA */}
          <div className={styles.cta}>
            <div className={styles.ctaGlow} aria-hidden="true" />
            <div className={styles.ctaContent}>
              <span className={styles.ctaKicker}>{ne ? "अर्को कदम" : "Next step"}</span>
              <h2 className={styles.ctaTitle}>
                {ne
                  ? "क्लिनिकमा विस्तृत नाडी परीक्षण र व्यक्तिगत जडीबुटी योजना चाहनुहुन्छ?"
                  : "Want a deeper clinical Nadi Pariksha & a personalised herbal plan?"}
              </h2>
              <p className={styles.ctaText}>
                {ne ? (
                  <>
                    डा. बिष्णु आचार्यले तपाईं आउनुअघि नै तपाईंको{" "}
                    <strong>{report.short}</strong> नतिजा हेर्नुहुनेछ, त्यसपछि नाडीमा त्यसको पुष्टि
                    गरी हालको विकृति मूल्याङ्कन गर्नुहुनेछ र तपाईंको प्रकृति, ऋतु र जीवनशैलीअनुसार
                    योजना बनाउनुहुनेछ।
                  </>
                ) : (
                  <>
                    Dr. Bishnu Acharya will see your <strong>{report.short}</strong> result before
                    you arrive, then confirm it at the pulse, assess your current Vikriti, and build
                    a plan around your constitution, your season and your life.
                  </>
                )}
              </p>

              <div className={styles.ctaActions}>
                <Link
                  href={`/book-appointment?prakriti=${report.key}`}
                  className={`btn btnPrimary ${styles.ctaBtn}`}
                >
                  {ne
                    ? "डा. बिष्णु आचार्यसँग व्यक्तिगत परामर्श बुक गर्नुहोस्"
                    : "Book a consultation"}
                  <IconArrowRight />
                </Link>
                <button type="button" className={styles.ctaGhost} onClick={shareReport}>
                  <IconShare />
                  {ne ? "प्रतिवेदन सेयर गर्नुहोस्" : "Share report"}
                </button>
                <button
                  type="button"
                  className={styles.ctaGhost}
                  onClick={printReport}
                  title={
                    ne
                      ? "प्रिन्ट वा प्रिन्ट डायलगबाट PDF सेभ गर्नुहोस्"
                      : "Print or save as PDF from the print dialog"
                  }
                >
                  <IconPrint />
                  {ne ? "प्रतिवेदन प्रिन्ट गर्नुहोस्" : "Print report"}
                </button>
                <button
                  type="button"
                  className={styles.ctaGhost}
                  onClick={downloadReportPdf}
                  disabled={isExporting}
                  aria-busy={isExporting}
                  title={
                    ne
                      ? "प्रतिवेदन PDF फाइलका रूपमा डाउनलोड गर्नुहोस्"
                      : "Download the report as a PDF file"
                  }
                >
                  <IconDownload />
                  {isExporting
                    ? ne
                      ? "PDF तयार हुँदैछ…"
                      : "Preparing PDF…"
                    : ne
                      ? "PDF डाउनलोड गर्नुहोस्"
                      : "Download PDF"}
                </button>
                <button type="button" className={styles.ctaGhost} onClick={retake}>
                  <IconRetake />
                  {ne ? "परीक्षण पुनः दिनुहोस्" : "Retake test"}
                </button>
              </div>

              <p className={styles.ctaFine}>
                {ne
                  ? "क्लिनिकमा र अनलाइन परामर्श · डा. बिष्णु आचार्य, आयुर्वेदाचार्य (BAMS)"
                  : "In-clinic & online consultations · Dr. Bishnu Acharya, BAMS"}
              </p>
            </div>
          </div>

          <div className={styles.disclaimerWrap}>
            <p className={styles.disclaimer}>
              {ne
                ? "यो प्रतिवेदन प्रकृतिको शास्त्रीय आयुर्वेदीय वर्णनमा आधारित शैक्षिक स्व-मूल्याङ्कन हो। यो रोग निदान होइन। प्रकृति तपाईंको जन्मजात संरचना हो; विकृति — हालको असन्तुलन — नाडी, जिब्रो र इतिहासबाट व्यक्तिगत रूपमा मात्र मूल्याङ्कन गर्न सकिन्छ।"
                : "This report is an educational self-assessment based on the classical Ayurvedic descriptions of Prakriti. It is not a diagnosis. Prakriti is your lifelong constitution; Vikriti — your current state of imbalance — can only be assessed in person through pulse, tongue and history."}
            </p>
          </div>
        </section>
      )}

      {toast && (
        <div className={styles.toast} role="status">
          {toast.kind === "copied"
            ? ne
              ? "नतिजा लिंक क्लिपबोर्डमा प्रतिलिपि भयो"
              : "Result link copied to your clipboard"
            : toast.kind === "manual"
              ? ne
                ? `सेयर गर्न यो लिंक प्रतिलिपि गर्नुहोस्: ${toast.url}`
                : `Copy this link to share: ${toast.url}`
              : ne
                ? "PDF बनाउन सकिएन। कृपया प्रिन्ट गरेर “Save as PDF” छान्नुहोस्।"
                : "Could not create the PDF. Please use Print and choose “Save as PDF”."}
        </div>
      )}
    </div>
  );
}

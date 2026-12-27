"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import styles from "./HistoryView.module.css";
import { useLanguage } from "@/components/LanguageProvider";
import {
  CLINIC_PIN_HEADER,
  CLINIC_PIN_STORAGE_KEY,
  formatClinicDateTime,
  type HistoryListItem,
} from "@/lib/clinic";
import { localizeDigits } from "@/lib/i18n";
import { isConstitutionKey } from "@/lib/prakriti/labels";
import { constitutionCopy } from "@/lib/prakriti/results";

function IconLock() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="10" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 10V7.5a4 4 0 0 1 8 0V10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="12" cy="15" r="1.3" fill="currentColor" />
    </svg>
  );
}

function IconSearch() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function IconOut() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M14 5h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-4M10 8l-4 4 4 4M6 12h9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function HistoryView() {
  const { lang } = useLanguage();
  const ne = lang === "ne";

  const [pin, setPin] = useState<string | null>(null);
  const [pinInput, setPinInput] = useState("");
  const [authError, setAuthError] = useState(false);
  const [rows, setRows] = useState<HistoryListItem[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [showPinPanel, setShowPinPanel] = useState(false);
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [pinChangeError, setPinChangeError] = useState<
    "invalid" | "mismatch" | "unauthorized" | "server" | null
  >(null);
  const [pinChangeSuccess, setPinChangeSuccess] = useState(false);
  const [savingPin, setSavingPin] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState(false);

  /* Restore a previously verified PIN for this browser session. */
  useEffect(() => {
    let saved = "";
    try {
      saved = window.sessionStorage.getItem(CLINIC_PIN_STORAGE_KEY) ?? "";
    } catch {
      /* storage unavailable — ask for the PIN */
    }
    if (saved) setLoading(true);
    setPin(saved);
  }, []);

  /* Load the list whenever the verified PIN or search query changes. */
  useEffect(() => {
    if (pin === null) return;
    if (!pin) {
      setRows([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const controller = new AbortController();
    const trimmed = query.trim();

    const timer = window.setTimeout(async () => {
      setLoading(true);
      setLoadError(false);
      try {
        const url = trimmed ? `/api/history?q=${encodeURIComponent(trimmed)}` : "/api/history";
        const response = await fetch(url, {
          headers: { [CLINIC_PIN_HEADER]: pin },
          cache: "no-store",
          signal: controller.signal,
        });

        if (cancelled) return;

        if (response.status === 401) {
          try {
            window.sessionStorage.removeItem(CLINIC_PIN_STORAGE_KEY);
          } catch {
            /* ignore */
          }
          setPin("");
          setRows([]);
          setAuthError(true);
          setLoading(false);
          return;
        }

        if (!response.ok) throw new Error(`History request failed: ${response.status}`);
        const data = (await response.json()) as { rows?: HistoryListItem[] };
        if (cancelled) return;

        try {
          window.sessionStorage.setItem(CLINIC_PIN_STORAGE_KEY, pin);
        } catch {
          /* ignore */
        }
        setRows(Array.isArray(data.rows) ? data.rows : []);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        if (!cancelled) setLoadError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, trimmed ? 300 : 0);

    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [pin, query]);

  const handleUnlock = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const candidate = pinInput.trim();
    if (!candidate) {
      setAuthError(true);
      return;
    }
    setAuthError(false);
    setLoading(true);
    setPin(candidate);
  };

  const handleChangePin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!pin || savingPin) return;

    const next = newPin.trim();
    const confirm = confirmPin.trim();

    if (next.length < 4 || next.length > 12) {
      setPinChangeError("invalid");
      return;
    }
    if (next !== confirm) {
      setPinChangeError("mismatch");
      return;
    }

    setSavingPin(true);
    setPinChangeError(null);
    setPinChangeSuccess(false);
    try {
      const response = await fetch("/api/history/pin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          [CLINIC_PIN_HEADER]: pin,
        },
        body: JSON.stringify({ newPin: next }),
      });

      if (response.status === 401) {
        setPinChangeError("unauthorized");
        return;
      }
      if (!response.ok) throw new Error(`PIN change failed: ${response.status}`);
      const data = (await response.json()) as { success?: boolean };
      if (!data.success) throw new Error("PIN change failed.");

      try {
        window.sessionStorage.setItem(CLINIC_PIN_STORAGE_KEY, next);
      } catch {
        /* ignore */
      }
      setPin(next);
      setNewPin("");
      setConfirmPin("");
      setShowPinPanel(false);
      setPinChangeSuccess(true);
      setAuthError(false);
    } catch (err) {
      console.error("Changing clinic PIN failed", err);
      setPinChangeError("server");
    } finally {
      setSavingPin(false);
    }
  };

  const closePinPanel = () => {
    setShowPinPanel(false);
    setNewPin("");
    setConfirmPin("");
    setPinChangeError(null);
  };

  const handleDelete = async (row: HistoryListItem) => {
    if (!pin || deletingId) return;

    const confirmation = ne
      ? `के तपाईं ${row.patient_name} को यो रेकर्ड मेटाउन निश्चित हुनुहुन्छ?`
      : `Are you sure you want to delete this record for ${row.patient_name}?`;
    if (!window.confirm(confirmation)) return;

    setDeletingId(row.id);
    setDeleteError(false);
    try {
      const response = await fetch(`/api/history?id=${encodeURIComponent(row.id)}`, {
        method: "DELETE",
        headers: { [CLINIC_PIN_HEADER]: pin },
      });

      if (response.status === 401) {
        try {
          window.sessionStorage.removeItem(CLINIC_PIN_STORAGE_KEY);
        } catch {
          /* ignore */
        }
        setPin("");
        setRows([]);
        setAuthError(true);
        return;
      }
      if (!response.ok) throw new Error(`History delete failed: ${response.status}`);
      const data = (await response.json()) as { success?: boolean };
      if (!data.success) throw new Error("History delete failed.");

      setRows((previous) => previous.filter((item) => item.id !== row.id));
    } catch (err) {
      console.error("Deleting history record failed", err);
      setDeleteError(true);
    } finally {
      setDeletingId(null);
    }
  };

  const lock = () => {
    try {
      window.sessionStorage.removeItem(CLINIC_PIN_STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setPin("");
    setPinInput("");
    setRows([]);
    setQuery("");
    setAuthError(false);
    setLoadError(false);
    setLoading(false);
    setShowPinPanel(false);
    setNewPin("");
    setConfirmPin("");
    setPinChangeError(null);
    setPinChangeSuccess(false);
    setSavingPin(false);
    setDeletingId(null);
    setDeleteError(false);
  };

  const pinChangeMessage =
    pinChangeError === "invalid"
      ? ne
        ? "PIN ४ देखि १२ अक्षरको हुनुपर्छ।"
        : "PIN must be 4 to 12 characters."
      : pinChangeError === "mismatch"
        ? ne
          ? "नयाँ PIN र पुष्टि मिलेनन्।"
          : "New PIN and confirmation do not match."
        : pinChangeError === "unauthorized"
          ? ne
            ? "हालको PIN मान्य छैन। कृपया फेरि लगइन गर्नुहोस्।"
            : "Your current session PIN is no longer valid. Please log in again."
          : ne
            ? "PIN परिवर्तन गर्न सकिएन। कृपया फेरि प्रयास गर्नुहोस्।"
            : "Could not change the PIN. Please try again.";

  if (pin === null) {
    return (
      <div className={styles.page}>
        <div className={`shell ${styles.shell}`}>
          <div className={styles.gateCard} role="status">
            <span className={styles.gateIcon}>
              <IconLock />
            </span>
            <p className={styles.muted}>{ne ? "लोड हुँदैछ…" : "Loading…"}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!pin) {
    return (
      <div className={styles.page}>
        <div className={`shell ${styles.shell}`}>
          <div className={styles.gateCard}>
            <span className={styles.gateIcon}>
              <IconLock />
            </span>
            <span className="eyebrow">{ne ? "निजी पहुँच" : "Private access"}</span>
            <h1 className={styles.title}>{ne ? "चिकित्सक इतिहास" : "Doctor History"}</h1>
            <p className={styles.lede}>
              {ne
                ? "क्लिनिकमा सुरक्षित गरिएका प्रकृति परीक्षणका पूरा प्रतिवेदन हेर्न कृपया क्लिनिक PIN प्रविष्ट गर्नुहोस्।"
                : "Enter the clinic PIN to view complete Prakriti Pariksha reports saved in the clinic."}
            </p>

            <form className={styles.pinForm} onSubmit={handleUnlock}>
              <label className={styles.pinLabel} htmlFor="clinic-pin">
                {ne ? "क्लिनिक PIN" : "Clinic PIN"}
              </label>
              <input
                id="clinic-pin"
                className={styles.pinInput}
                type="password"
                inputMode="numeric"
                autoComplete="current-password"
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setAuthError(false);
                }}
                placeholder={ne ? "PIN लेख्नुहोस्" : "Enter PIN"}
                autoFocus
              />
              {authError && (
                <p className={styles.error} role="alert">
                  {ne ? "PIN मिलेन। कृपया फेरि प्रयास गर्नुहोस्।" : "Incorrect PIN. Please try again."}
                </p>
              )}
              <button type="submit" className={`btn btnPrimary ${styles.unlockBtn}`}>
                {ne ? "खोल्नुहोस्" : "Unlock history"}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={`shell ${styles.shell}`}>
        <header className={styles.head}>
          <div>
            <span className="eyebrow">{ne ? "निजी पहुँच" : "Private access"}</span>
            <h1 className={styles.heading}>{ne ? "चिकित्सक इतिहास" : "Doctor History"}</h1>
            <p className={styles.headSub}>
              {ne
                ? "क्लिनिकमा सुरक्षित गरिएका प्रकृति परीक्षणका प्रतिवेदनहरू।"
                : "Prakriti Pariksha reports saved in the clinic."}
            </p>
          </div>
          <div className={styles.headActions}>
            <button
              type="button"
              className={styles.changeBtn}
              aria-expanded={showPinPanel}
              onClick={() => {
                setShowPinPanel((open) => !open);
                setPinChangeError(null);
                setPinChangeSuccess(false);
              }}
            >
              <IconLock />
              {ne ? "पिन परिवर्तन" : "Change PIN"}
            </button>
            <button type="button" className={styles.lockBtn} onClick={lock}>
              <IconOut />
              {ne ? "लक गर्नुहोस्" : "Lock / Logout"}
            </button>
          </div>
        </header>

        {pinChangeSuccess && (
          <p className={styles.success} role="status">
            {ne
              ? "PIN सफलतापूर्वक परिवर्तन भयो। तपाईं लगइन नै रहनुहुनेछ।"
              : "PIN changed successfully. You remain logged in."}
          </p>
        )}

        {showPinPanel && (
          <section className={styles.pinPanel} aria-label={ne ? "पिन परिवर्तन" : "Change PIN"}>
            <div className={styles.pinPanelHead}>
              <h2 className={styles.pinPanelTitle}>
                {ne ? "क्लिनिक PIN परिवर्तन गर्नुहोस्" : "Change clinic PIN"}
              </h2>
              <p className={styles.pinPanelSub}>
                {ne
                  ? "४–१२ अक्षरको नयाँ PIN छान्नुहोस्। परिवर्तनपछि तपाईं लगइन नै रहनुहुनेछ।"
                  : "Choose a new PIN between 4 and 12 characters. You will stay logged in after the change."}
              </p>
            </div>
            <form className={styles.pinPanelForm} onSubmit={handleChangePin}>
              <div className={styles.pinPanelField}>
                <label className={styles.pinLabel} htmlFor="new-clinic-pin">
                  {ne ? "नयाँ PIN" : "New PIN"}
                </label>
                <input
                  id="new-clinic-pin"
                  className={styles.pinInput}
                  type="password"
                  autoComplete="new-password"
                  value={newPin}
                  onChange={(e) => {
                    setNewPin(e.target.value);
                    setPinChangeError(null);
                  }}
                  placeholder={ne ? "नयाँ PIN" : "New PIN"}
                />
              </div>
              <div className={styles.pinPanelField}>
                <label className={styles.pinLabel} htmlFor="confirm-clinic-pin">
                  {ne ? "नयाँ PIN पुष्टि गर्नुहोस्" : "Confirm New PIN"}
                </label>
                <input
                  id="confirm-clinic-pin"
                  className={styles.pinInput}
                  type="password"
                  autoComplete="new-password"
                  value={confirmPin}
                  onChange={(e) => {
                    setConfirmPin(e.target.value);
                    setPinChangeError(null);
                  }}
                  placeholder={ne ? "नयाँ PIN पुष्टि गर्नुहोस्" : "Confirm new PIN"}
                />
              </div>
              {pinChangeError && (
                <p className={`${styles.error} ${styles.pinPanelError}`} role="alert">
                  {pinChangeMessage}
                </p>
              )}
              <div className={styles.pinPanelActions}>
                <button
                  type="submit"
                  className={`btn btnPrimary ${styles.savePinBtn}`}
                  disabled={savingPin}
                  aria-busy={savingPin}
                >
                  {savingPin
                    ? ne
                      ? "परिवर्तन हुँदैछ…"
                      : "Updating…"
                    : ne
                      ? "PIN सुरक्षित गर्नुहोस्"
                      : "Save new PIN"}
                </button>
                <button type="button" className={styles.cancelBtn} onClick={closePinPanel}>
                  {ne ? "रद्द गर्नुहोस्" : "Cancel"}
                </button>
              </div>
            </form>
          </section>
        )}

        <div className={styles.toolbar}>
          <div className={styles.searchWrap}>
            <span className={styles.searchIcon} aria-hidden="true">
              <IconSearch />
            </span>
            <input
              className={styles.searchInput}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={ne ? "नाम वा फोन नम्बरले खोज्नुहोस्…" : "Search by patient name or phone…"}
              aria-label={ne ? "नाम वा फोन नम्बरले खोज्नुहोस्" : "Search by patient name or phone"}
            />
          </div>
          <span className={styles.count}>
            {loading
              ? ne
                ? "खोज्दैछ…"
                : "Searching…"
              : ne
                ? `${localizeDigits(rows.length, lang)} अभिलेख`
                : `${rows.length} ${rows.length === 1 ? "record" : "records"}`}
          </span>
        </div>

        {loadError && (
          <p className={styles.error} role="alert">
            {ne
              ? "अभिलेख ल्याउन सकिएन। कृपया इन्टरनेट जाँचेर फेरि प्रयास गर्नुहोस्।"
              : "Could not load the records. Please check your connection and try again."}
          </p>
        )}

        {deleteError && (
          <p className={styles.error} role="alert">
            {ne
              ? "रेकर्ड हटाउन सकिएन। कृपया फेरि प्रयास गर्नुहोस्।"
              : "Could not delete the record. Please try again."}
          </p>
        )}

        {!loadError && !loading && rows.length === 0 && (
          <div className={styles.empty}>
            {query.trim()
              ? ne
                ? "यो खोजसँग मिल्ने कुनै अभिलेख भेटिएन।"
                : "No saved assessments match this search."
              : ne
                ? "अहिलेसम्म कुनै अभिलेख सुरक्षित गरिएको छैन।"
                : "No saved assessments yet."}
          </div>
        )}

        {rows.length > 0 && (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{ne ? "मिति र समय" : "Date & time"}</th>
                  <th>{ne ? "बिरामी" : "Patient"}</th>
                  <th>{ne ? "फोन" : "Phone"}</th>
                  <th>{ne ? "प्रकृति" : "Constitution"}</th>
                  <th>{ne ? "दोष अनुपात" : "Dosha ratio"}</th>
                  <th>
                    <span className={styles.srOnly}>{ne ? "कार्य" : "Action"}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const meta = isConstitutionKey(row.prakriti_key)
                    ? constitutionCopy(row.prakriti_key, lang)
                    : null;
                  const vata = Math.max(0, Number(row.scores?.vata) || 0);
                  const pitta = Math.max(0, Number(row.scores?.pitta) || 0);
                  const kapha = Math.max(0, Number(row.scores?.kapha) || 0);
                  const total = Math.max(1, vata + pitta + kapha);
                  const vPct = (vata / total) * 100;
                  const pPct = (pitta / total) * 100;
                  const kPct = (kapha / total) * 100;

                  return (
                    <tr key={row.id}>
                      <td className={styles.dateCell}>
                        {formatClinicDateTime(row.created_at, lang)}
                      </td>
                      <td className={styles.nameCell}>{row.patient_name}</td>
                      <td className={styles.phoneCell} dir="ltr">
                        {row.phone}
                      </td>
                      <td>
                        <span
                          className={styles.badge}
                          style={
                            meta
                              ? { color: meta.accent, background: meta.accentSoft, borderColor: `${meta.accent}55` }
                              : undefined
                          }
                        >
                          {meta ? meta.title : row.prakriti_title}
                        </span>
                      </td>
                      <td>
                        <div className={styles.ratio}>
                          <div className={styles.bar} aria-hidden="true">
                            <span style={{ width: `${vPct}%`, background: "#0284c7" }} />
                            <span style={{ width: `${pPct}%`, background: "#d97706" }} />
                            <span style={{ width: `${kPct}%`, background: "#0d9488" }} />
                          </div>
                          <div className={styles.ratioLegend}>
                            <span style={{ color: "#0284c7" }}>
                              V {localizeDigits(Math.round(vata), lang)}%
                            </span>
                            <span style={{ color: "#d97706" }}>
                              P {localizeDigits(Math.round(pitta), lang)}%
                            </span>
                            <span style={{ color: "#0d9488" }}>
                              K {localizeDigits(Math.round(kapha), lang)}%
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className={styles.actionCell}>
                        <div className={styles.actionGroup}>
                          <Link
                            href={`/prakriti-test?historyId=${encodeURIComponent(row.id)}`}
                            className={styles.viewLink}
                          >
                            {ne ? "पूरा प्रतिवेदन हेर्नुहोस्" : "View Full Report"}
                          </Link>
                          <button
                            type="button"
                            className={styles.deleteBtn}
                            onClick={() => handleDelete(row)}
                            disabled={deletingId !== null}
                            aria-busy={deletingId === row.id}
                          >
                            {deletingId === row.id
                              ? ne
                                ? "हटाउँदै…"
                                : "Deleting…"
                              : ne
                                ? "हटाउनुहोस्"
                                : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

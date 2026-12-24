import { DOSHA_ORDER, QUESTIONS, TOTAL_WEIGHT } from "./questions";
import type {
  Answers,
  Classification,
  ConstitutionKey,
  Dosha,
  Scores,
} from "./types";

export const SINGLE_THRESHOLD = 45; // a single dosha must reach 45%
export const SINGLE_LEAD = 12; // ...and lead the runner-up by 12 points
export const DUAL_GAP = 12; // top two within 12 points = dual
export const TRI_GAP = 8; // all three within 8 points = tri-dosha

/** Distribute 100 points across three values using largest-remainder rounding. */
export function normalizeToHundred(raw: Record<Dosha, number>): Scores {
  const total = raw.vata + raw.pitta + raw.kapha;
  if (total <= 0) {
    return { vata: 0, pitta: 0, kapha: 0 };
  }

  const exact = DOSHA_ORDER.map((d) => ({
    dosha: d,
    value: (raw[d] / total) * 100,
  }));

  const floors = exact.map((e) => ({
    dosha: e.dosha,
    base: Math.floor(e.value),
    remainder: e.value - Math.floor(e.value),
  }));

  let remaining = 100 - floors.reduce((sum, f) => sum + f.base, 0);
  const ranked = [...floors].sort((a, b) => b.remainder - a.remainder);

  const result: Record<Dosha, number> = { vata: 0, pitta: 0, kapha: 0 };
  floors.forEach((f) => {
    result[f.dosha] = f.base;
  });

  for (let i = 0; i < ranked.length && remaining > 0; i += 1) {
    result[ranked[i].dosha] += 1;
    remaining -= 1;
  }

  return result;
}

export interface ScoreDetail {
  scores: Scores;
  raw: Record<Dosha, number>;
  answered: number;
  total: number;
  answeredWeight: number;
  maxWeight: number;
  /** Share of the maximum possible weighted score for each dosha (0–100). */
  intensity: Scores;
}

/**
 * Weighted scoring.
 *
 * Each answer adds the question's weight (1.5 for core anatomical traits,
 * 1.0 for behavioural traits) to the chosen dosha. Percentages are then
 * normalised across the three doshas so they always total 100.
 */
export function scoreAnswers(answers: Answers): ScoreDetail {
  const raw: Record<Dosha, number> = { vata: 0, pitta: 0, kapha: 0 };
  let answeredWeight = 0;
  let answered = 0;

  for (const question of QUESTIONS) {
    const choice = answers[question.id];
    if (!choice) continue;
    raw[choice] += question.weight;
    answeredWeight += question.weight;
    answered += 1;
  }

  const scores = normalizeToHundred(raw);

  const intensity: Scores = {
    vata: TOTAL_WEIGHT > 0 ? Math.round((raw.vata / TOTAL_WEIGHT) * 100) : 0,
    pitta: TOTAL_WEIGHT > 0 ? Math.round((raw.pitta / TOTAL_WEIGHT) * 100) : 0,
    kapha: TOTAL_WEIGHT > 0 ? Math.round((raw.kapha / TOTAL_WEIGHT) * 100) : 0,
  };

  return {
    scores,
    raw,
    answered,
    total: QUESTIONS.length,
    answeredWeight,
    maxWeight: TOTAL_WEIGHT,
    intensity,
  };
}

function canonicalPair(a: Dosha, b: Dosha): [Dosha, Dosha] {
  return DOSHA_ORDER.indexOf(a) <= DOSHA_ORDER.indexOf(b) ? [a, b] : [b, a];
}

export function dualKey(a: Dosha, b: Dosha): ConstitutionKey {
  const [first, second] = canonicalPair(a, b);
  if (first === "vata" && second === "pitta") return "vata-pitta";
  if (first === "pitta" && second === "kapha") return "pitta-kapha";
  if (first === "vata" && second === "kapha") return "vata-kapha";
  // Fallback (unreachable with three doshas) — still a valid key.
  return "vata-pitta";
}

export function isSingleKey(key: ConstitutionKey): key is Dosha {
  return key === "vata" || key === "pitta" || key === "kapha";
}

/**
 * Seven-type constitution classification.
 *
 * 1. Sama / Tri-dosha  — all three within 8 points.
 * 2. Single dosha      — one dosha ≥ 45% and leading by ≥ 12 points.
 * 3. Dual dosha        — top two within 12 points.
 * 4. Leaning single    — a clear ≥ 12 point lead that falls just short of 45%.
 */
export function classify(scores: Scores): Classification {
  const ranked = DOSHA_ORDER.map((dosha) => ({ dosha, value: scores[dosha] })).sort(
    (a, b) => b.value - a.value
  );

  const [first, second, third] = ranked;
  const lead = first.value - second.value;
  const spread = first.value - third.value;

  if (spread <= TRI_GAP) {
    return {
      key: "tridosha",
      doshas: ranked.map((r) => r.dosha),
      primary: first.dosha,
      secondary: second.dosha,
      confidence: "clear",
      spread,
      lead,
      note: "All three doshas sit within 8 points of each other — the rare Sama Prakriti.",
    };
  }

  if (first.value >= SINGLE_THRESHOLD && lead >= SINGLE_LEAD) {
    return {
      key: first.dosha,
      doshas: [first.dosha],
      primary: first.dosha,
      secondary: second.dosha,
      confidence: "clear",
      spread,
      lead,
    };
  }

  if (lead <= DUAL_GAP) {
    return {
      key: dualKey(first.dosha, second.dosha),
      doshas: [first.dosha, second.dosha],
      primary: first.dosha,
      secondary: second.dosha,
      confidence: "clear",
      spread,
      lead,
    };
  }

  return {
    key: first.dosha,
    doshas: [first.dosha],
    primary: first.dosha,
    secondary: second.dosha,
    confidence: "leaning",
    spread,
    lead,
    note: `${cap(first.dosha)} leads by ${lead} points but sits just under the classic 45% single-dosha threshold. Read this as a ${cap(
      first.dosha
    )}-dominant constitution.`,
  };
}

export function cap(dosha: Dosha): string {
  return dosha.charAt(0).toUpperCase() + dosha.slice(1);
}

export const DOSHA_LABELS: Record<Dosha, { name: string; english: string; element: string }> = {
  vata: { name: "Vata", english: "Air & Ether", element: "Air + Space" },
  pitta: { name: "Pitta", english: "Fire & Water", element: "Fire + Water" },
  kapha: { name: "Kapha", english: "Earth & Water", element: "Earth + Water" },
};

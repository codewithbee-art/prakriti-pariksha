import { DOSHA_ORDER } from "./questions";
import type { Classification, ConstitutionKey, Dosha, Scores } from "./types";

/** localStorage key for saved quiz progress & result. */
export const STORAGE_KEY = "pp.prakriti.v1";

/** Short, human labels for each item — used in the "signals" chips. */
export const QUESTION_LABELS: Record<string, string> = {
  "body-frame": "Body build",
  "body-weight": "Weight",
  skin: "Skin",
  complexion: "Complexion",
  hair: "Hair",
  nails: "Nails",
  teeth: "Teeth",
  joints: "Joints",
  eyes: "Eyes",
  voice: "Voice",
  hunger: "Hunger",
  temperature: "Body heat",
  bowels: "Digestion",
  sleep: "Sleep",
  dreams: "Dreams",
  weather: "Weather",
  pace: "Work pace",
  thirst: "Thirst",
  sweating: "Sweating",
  energy: "Energy",
  speech: "Speech",
  memory: "Memory",
  focus: "Focus",
  stress: "Stress response",
  mood: "Mood",
  social: "Social style",
  spending: "Spending",
  walking: "Walk",
  decisions: "Decisions",
  learning: "Learning",
};

/** Nepali signal labels used in the "signals that shaped this result" chips. */
export const QUESTION_LABELS_NE: Record<string, string> = {
  "body-frame": "शारीरिक बनावट",
  "body-weight": "तौल",
  skin: "छाला",
  complexion: "वर्ण",
  hair: "कपाल",
  nails: "नङ",
  teeth: "दाँत",
  joints: "जोर्नी",
  eyes: "आँखा",
  voice: "स्वर",
  hunger: "भोक",
  temperature: "शरीरको ताप",
  bowels: "पाचन",
  sleep: "निद्रा",
  dreams: "सपना",
  weather: "मौसम",
  pace: "कामको गति",
  thirst: "तिर्खा",
  sweating: "पसिना",
  energy: "ऊर्जा",
  speech: "बोली",
  memory: "सम्झना",
  focus: "ध्यान",
  stress: "तनावमा प्रतिक्रिया",
  mood: "मनस्थिति",
  social: "सामाजिक शैली",
  spending: "खर्च",
  walking: "हिँडाइ",
  decisions: "निर्णय",
  learning: "सिकाइ",
};

/**
 * Rebuild a classification from a constitution key (used when a shared
 * result link is opened). Keeps the shared report identical to the original.
 */
export function classificationFromKey(
  key: ConstitutionKey,
  scores: Scores
): Classification {
  let doshas: Dosha[];
  if (key === "tridosha") {
    doshas = [...DOSHA_ORDER];
  } else {
    doshas = key.split("-") as Dosha[];
  }

  const sorted = [...doshas].sort((a, b) => scores[b] - scores[a]);

  return {
    key,
    doshas: sorted,
    primary: sorted[0],
    secondary: sorted[1] ?? sorted[0],
    confidence: "clear",
    spread: 0,
    lead: 0,
  };
}

export function isConstitutionKey(value: string): value is ConstitutionKey {
  return (
    value === "vata" ||
    value === "pitta" ||
    value === "kapha" ||
    value === "vata-pitta" ||
    value === "pitta-kapha" ||
    value === "vata-kapha" ||
    value === "tridosha"
  );
}

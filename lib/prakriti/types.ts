export type Dosha = "vata" | "pitta" | "kapha";

export type StageId = 1 | 2 | 3;

export type QuestionWeight = 1 | 1.5;

export interface QuizOption {
  /** Which dosha this answer points to. NEVER rendered during the quiz. */
  dosha: Dosha;
  /** Everyday-language answer text. */
  text: string;
  /** Lowercase noun phrase used to mirror the user's own answer in the report. */
  trait: string;
}

export interface QuizQuestion {
  id: string;
  stage: StageId;
  /** Conversational question text. */
  prompt: string;
  /** Optional short clarifier shown under the prompt. */
  hint?: string;
  /** 1.5 = core lifelong anatomical / physiological trait, 1.0 = behavioural / variable. */
  weight: QuestionWeight;
  /** Canonical order: vata, pitta, kapha. Shuffled at render time. */
  options: QuizOption[];
}

export interface StageMeta {
  id: StageId;
  index: string;
  title: string;
  subtitle: string;
  focus: string;
}

export type ConstitutionKey =
  | "vata"
  | "pitta"
  | "kapha"
  | "vata-pitta"
  | "pitta-kapha"
  | "vata-kapha"
  | "tridosha";

export interface Scores {
  vata: number;
  pitta: number;
  kapha: number;
}

export interface Classification {
  key: ConstitutionKey;
  /** Constituent doshas, dominant first. */
  doshas: Dosha[];
  primary: Dosha;
  secondary: Dosha;
  /** "clear" = meets the textbook threshold, "leaning" = strong lead just under it. */
  confidence: "clear" | "leaning";
  /** max % − min % */
  spread: number;
  /** top % − second % */
  lead: number;
  note?: string;
}

export type Answers = Partial<Record<string, Dosha>>;

/* ---- Shared localisable content shapes (English + Nepali) ---- */

export interface ContentItem {
  title: string;
  body: string;
}

export interface DoshaProfileContent {
  superpowers: ContentItem[];
  warnings: ContentItem[];
  diet: { favor: string[]; minimize: string[]; timing: string };
  routine: { wake: string; workout: string; stressReset: string[]; sleep: string };
}

/** Localisable copy for one of the seven constitutions (accents/Sanskrit are shared). */
export interface ConstitutionCopy {
  short: string;
  title: string;
  subtitle: string;
  essence: string;
  tagline: string;
  mirrorClose: string;
  sharedSummary: string;
  dietNote: string;
  routineNote: string;
}

import type { Dosha } from "../types";

export interface QuestionTranslation {
  prompt: string;
  hint?: string;
  options: Record<Dosha, { text: string; trait: string }>;
}

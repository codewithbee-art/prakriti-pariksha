import { QUESTIONS_NE_STAGE_1 } from "./ne/questions-stage1";
import { QUESTIONS_NE_STAGE_2 } from "./ne/questions-stage2";
import { QUESTIONS_NE_STAGE_3 } from "./ne/questions-stage3";
import type { QuestionTranslation } from "./ne/types";

export { STAGES_NE } from "./ne/stages";
export type { QuestionTranslation } from "./ne/types";

/**
 * Nepali translations for all 30 questions. Keys match the canonical English
 * question ids; option text and traits are grouped in vata / pitta / kapha.
 */
export const QUESTION_TRANSLATIONS_NE: Record<string, QuestionTranslation> = {
  ...QUESTIONS_NE_STAGE_1,
  ...QUESTIONS_NE_STAGE_2,
  ...QUESTIONS_NE_STAGE_3,
};

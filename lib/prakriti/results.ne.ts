import type { ConstitutionKey, Dosha, DoshaProfileContent } from "./types";
import { CONSTITUTIONS_NE } from "./ne/constitutions";
import { DOSHA_NE, TIMING_NE, TRIDOSHA_ROUTINE_NE } from "./ne/extras";
import { PROFILE_NE_KAPHA } from "./ne/profile-kapha";
import { PROFILE_NE_PITTA } from "./ne/profile-pitta";
import { PROFILE_NE_VATA } from "./ne/profile-vata";

export { CONSTITUTIONS_NE, DOSHA_NE, TIMING_NE, TRIDOSHA_ROUTINE_NE };

/** Nepali clinical content for the three doshas. */
export const PROFILES_NE: Record<Dosha, DoshaProfileContent> = {
  vata: PROFILE_NE_VATA,
  pitta: PROFILE_NE_PITTA,
  kapha: PROFILE_NE_KAPHA,
};

export type { ConstitutionKey };

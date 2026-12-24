import { localizeDigits, type Lang } from "../i18n";
import { QUESTION_LABELS, QUESTION_LABELS_NE } from "./labels";
import { QUESTIONS, getLocalizedQuestions } from "./questions";
import { DOSHA_LABELS, cap } from "./scoring";
import {
  CONSTITUTIONS_NE,
  DOSHA_NE,
  PROFILES_NE,
  TIMING_NE,
  TRIDOSHA_ROUTINE_NE,
} from "./results.ne";
import type {
  Answers,
  Classification,
  ConstitutionKey,
  Dosha,
  DoshaProfileContent,
  QuizQuestion,
  Scores,
} from "./types";

export { CONSTITUTIONS_NE, DOSHA_NE } from "./results.ne";

export interface ContentItem {
  title: string;
  body: string;
}

export interface ReportItem extends ContentItem {
  source?: Dosha;
}

interface DoshaProfile {
  superpowers: ContentItem[];
  warnings: ContentItem[];
  diet: { favor: string[]; minimize: string[]; timing: string };
  routine: { wake: string; workout: string; stressReset: string[]; sleep: string };
}

/* ------------------------------------------------------------------ *
 * Per-dosha clinical content
 * ------------------------------------------------------------------ */

const PROFILES: Record<Dosha, DoshaProfile> = {
  vata: {
    superpowers: [
      {
        title: "Quick on your feet",
        body: "Your mind grasps a new idea in a flash and you adapt to change faster than almost anyone around you. New environments energise rather than frighten you.",
      },
      {
        title: "Creative and expressive",
        body: "You connect dots other people miss. Ideas, words and images arrive in sudden gusts when you are inspired, which makes you a natural maker, teacher or communicator.",
      },
      {
        title: "A light, agile body",
        body: "You move with an easy lightness and tend to stay slim without effort. Your body recovers quickly from short bursts of activity.",
      },
      {
        title: "Enthusiasm that lights a room",
        body: "You bring freshness to beginnings — the first day of a project, a new city, a new practice. Your excitement is contagious.",
      },
    ],
    warnings: [
      {
        title: "Gas, bloating and irregular bowels",
        body: "A dry colon and erratic meal timing show up first as distension, constipation or unpredictable stools. This is the earliest and most reliable signal that your vata has risen.",
      },
      {
        title: "An anxious, racing mind at night",
        body: "When overstimulated, sleep becomes light and broken and worry loops. You may fall asleep fine and wake at 2–3 a.m. with a busy head.",
      },
      {
        title: "Dryness everywhere",
        body: "Skin, lips, eyes, hair and joints lose moisture. Cracking, flaking, a dry cough and stiffness in the low back and hips follow.",
      },
      {
        title: "Aches that wander",
        body: "Pain that moves around the body, cold hands and feet, and a feeling of being 'wired but tired' are classic vata imbalance patterns.",
      },
    ],
    diet: {
      favor: [
        "Warm, moist, cooked meals — khichdi, soups, stews, porridge with ghee",
        "Sweet, sour and salty tastes in moderation (they ground the air)",
        "Soaked almonds, dates, warm milk with cardamom",
        "Cooked root vegetables: carrot, beet, pumpkin, zucchini",
        "Steady hydration with warm water and ginger-cumin tea",
      ],
      minimize: [
        "Raw salads, cold drinks and anything straight from the fridge",
        "Dry snacks, crackers, popcorn and excessive beans or chickpeas",
        "Skipping meals, or eating while walking and working",
        "Excess caffeine and carbonated drinks",
        "Late-night eating after 8 p.m.",
      ],
      timing:
        "Eat at the same times every day — breakfast by 8, lunch between 12 and 1, a warm dinner by 7. Never skip lunch; a vata digestive fire scatters easily and needs routine more than quantity.",
    },
    routine: {
      wake: "6:30–7:00 a.m. — a little later than other types, so that you get enough rest.",
      workout:
        "Gentle, grounding movement: slow yoga, walking, tai chi and light strength work. Avoid exhausting cardio and cold-weather overexertion.",
      stressReset: [
        "Warm sesame-oil self-massage (abhyanga) before a shower",
        "Ten minutes of slow alternate-nostril breathing",
        "A warm bath and an early, screen-free night",
        "Write the next day down — uncertainty is your biggest stressor",
      ],
      sleep: "10:00–10:30 p.m., with a warm drink and no screens for the last hour.",
    },
  },
  pitta: {
    superpowers: [
      {
        title: "Razor-sharp focus",
        body: "You can concentrate deeply, learn quickly and master complex material. Once your attention lands, very little can pull it away.",
      },
      {
        title: "Decisive leadership",
        body: "You take charge, set a standard and get things done. People trust you in a crisis because you stay clear-headed and direct.",
      },
      {
        title: "Strong digestion and stamina",
        body: "You extract energy from food efficiently and can keep going long after others have stopped. Your metabolism is a genuine asset.",
      },
      {
        title: "Courageous clarity",
        body: "You speak the truth plainly and are unafraid of hard conversations. That honesty is rare, and it moves people forward.",
      },
    ],
    warnings: [
      {
        title: "Acidity, reflux and loose stools",
        body: "Excess heat shows up as heartburn, a burning sensation in the chest or stomach, or urgent, loose morning motions.",
      },
      {
        title: "Irritability and a short fuse",
        body: "When depleted, your criticism sharpens and patience disappears. Small frustrations land much harder than they should.",
      },
      {
        title: "Skin eruptions and inflammation",
        body: "Rashes, acne, redness, eye strain, migraines and a burning sensation in the palms or soles are pitta's signature.",
      },
      {
        title: "Burnout from overdrive",
        body: "You push past your limits, then crash with exhaustion or insomnia. The pattern is usually overwork plus skipped meals plus coffee.",
      },
    ],
    diet: {
      favor: [
        "Cooling, mildly spiced food — rice, barley, oats, coconut, ghee",
        "Sweet, bitter and astringent tastes: cucumber, leafy greens, coriander, fennel",
        "Sweet fruit — melon, grapes, pomegranate; mango in moderation",
        "Fresh buttermilk, coconut water and room-temperature water",
        "A generous spoon of ghee with lunch to calm the stomach lining",
      ],
      minimize: [
        "Chilli, vinegar, fermented foods and deep-fried snacks",
        "Alcohol, excess coffee and energy drinks",
        "Large amounts of sour citrus and tomato",
        "Eating while angry, or working straight through lunch",
        "Aggressive fasting — your fire has no off-switch",
      ],
      timing:
        "Regular meals are medicine. Breakfast by 7:30, your biggest meal at lunch between 12 and 1 while the sun is highest, and a lighter dinner by 7. Don't skip meals to 'save' calories.",
    },
    routine: {
      wake: "6:00 a.m. — before the day heats up, so you can use the calm morning hours.",
      workout:
        "Moderate, cooling activity: swimming, cycling, evening walks, yoga with forward folds. Avoid midday heat and competition-driven intensity.",
      stressReset: [
        "Step away from the screen — and from needing to be right",
        "Coconut-oil massage and a cool (not cold) shower",
        "Sheetali cooling breath, eight slow rounds",
        "One meal eaten slowly, with no agenda and no phone",
      ],
      sleep: "10:30 p.m. — avoid stimulating work or screens after 9 p.m.",
    },
  },
  kapha: {
    superpowers: [
      {
        title: "Calm under pressure",
        body: "You are the steady one in a crisis. Nothing shakes you easily, and your calm becomes the room's calm.",
      },
      {
        title: "Deep memory and patience",
        body: "You learn slowly but retain permanently, and you finish what you start. Your patience outlasts most people's enthusiasm.",
      },
      {
        title: "Loyalty and warmth",
        body: "You nurture relationships for decades. People trust you with their lives, their secrets and their children.",
      },
      {
        title: "Endurance and immunity",
        body: "Your body is strong, well-lubricated and built for the long haul. You recover well from illness and rarely burn out quickly.",
      },
    ],
    warnings: [
      {
        title: "Sluggishness and weight gain",
        body: "Metabolism slows, clothes tighten and mornings feel heavy. Weight gathers around the middle, hips and thighs.",
      },
      {
        title: "Congestion and mucus",
        body: "Colds, sinusitis, allergies, chest congestion and a heavy head settle in easily, especially in damp weather.",
      },
      {
        title: "Dull digestion and heaviness",
        body: "Bloating after meals, slow bowels, a coated tongue, water retention and a general sense of physical dullness.",
      },
      {
        title: "Low motivation and emotional eating",
        body: "Comfort food, oversleeping and withdrawal when life gets hard. The loop is heaviness feeding more heaviness.",
      },
    ],
    diet: {
      favor: [
        "Warm, light, dry and well-spiced food — millet, barley, quinoa, roasted vegetables",
        "Pungent, bitter and astringent tastes: ginger, turmeric, black pepper, greens, legumes",
        "Raw honey (never heated) and warm water with lemon",
        "Light proteins: lentils, beans, small portions of poultry or fish",
        "A pinch of trikatu or dry ginger before meals to wake up digestion",
      ],
      minimize: [
        "Dairy, cheese, ice cream and heavy sweets",
        "Deep-fried food, white flour and refined sugar",
        "Cold drinks and large raw, heavy salads",
        "Daytime napping and oversized portions",
        "Excess salt, which drives fluid retention",
      ],
      timing:
        "Three lighter meals with a 4–5 hour gap and no snacking. Breakfast by 8 (or skip it if you are genuinely not hungry), lunch at 12–1, and the lightest dinner by 6:30–7.",
    },
    routine: {
      wake: "5:30–6:00 a.m. The kapha hours before 6 are when your body feels heaviest — rising early is the single biggest lever you have.",
      workout:
        "Daily vigorous, sweat-producing movement: brisk walking, running, strength training, vinyasa or hot yoga. Consistency beats intensity.",
      stressReset: [
        "Move rather than rest — a brisk walk clears your head faster than a nap",
        "Dry brushing followed by a warm shower",
        "Kapalabhati or brisk breathing to lift energy",
        "Ginger, tulsi and black-pepper tea instead of another coffee",
      ],
      sleep: "10:30–11:00 p.m., six to seven hours. Avoid oversleeping past 8 a.m.",
    },
  },
};

const TRIDOSHA_ROUTINE: Pick<
  DoshaProfileContent["routine"],
  "wake" | "workout" | "stressReset" | "sleep"
> = {
  stressReset: [
    "Alternate grounding (slow breathing, warm oil) with stimulation (brisk walking, dry brushing) week to week",
    "Rotate practices with the season rather than fixing one routine forever",
    "Protect sleep timing above all — irregular sleep is what destabilises a balanced constitution fastest",
    "Use a short daily self-check: tongue, energy and mood tell you which dosha is currently asking for attention",
  ],
  wake: "6:00 a.m. — early enough to catch the calm, clear part of the morning.",
  workout:
    "A mixed practice works best: strength work twice a week, steady cardio, and yoga. Shift toward gentler, warmer movement in autumn and cooler, more vigorous work in late winter and spring.",
  sleep: "10:30 p.m., seven to eight hours, at the same time every night.",
};

/* ------------------------------------------------------------------ *
 * The seven constitutions
 * ------------------------------------------------------------------ */

interface ConstitutionMeta {
  key: ConstitutionKey;
  short: string;
  title: string;
  subtitle: string;
  sanskrit: string;
  essence: string;
  tagline: string;
  mirrorClose: string;
  sharedSummary: string;
  dietNote: string;
  routineNote: string;
  accent: string;
  accentSoft: string;
  doshas: Dosha[];
}

export const CONSTITUTIONS: Record<ConstitutionKey, ConstitutionMeta> = {
  vata: {
    key: "vata",
    short: "Vata",
    title: "Vata (Air & Ether)",
    subtitle: "The Mover — creative, quick and airy.",
    sanskrit: "वात",
    essence:
      "Vata governs movement: breath, nerve impulses, circulation and the rhythm of elimination. Your body and mind are built to move fast, change direction and invent.",
    tagline: "Light, dry, cool, mobile.",
    mirrorClose: "a pattern where quick, airy movement shapes almost everything",
    sharedSummary:
      "A Vata constitution is light, dry, quick and creative — brilliant in bursts, and happiest when warmth, routine and rest are built into the day.",
    dietNote:
      "The single most useful rule for vata: warm, moist, cooked, and on time. Every skipped meal and every cold drink costs you more than it would cost another type.",
    routineNote:
      "Your nervous system responds to rhythm more than to intensity. Same wake time, same meals, same wind-down — that repetition is the medicine.",
    accent: "#0284c7",
    accentSoft: "#e0f2fe",
    doshas: ["vata"],
  },
  pitta: {
    key: "pitta",
    short: "Pitta",
    title: "Pitta (Fire & Water)",
    subtitle: "The Transformer — sharp, driven and warm.",
    sanskrit: "पित्त",
    essence:
      "Pitta governs transformation: digestion, metabolism, and the sharpness of intellect. Your system runs hot, fast and precise — and it expects the same of everyone around it.",
    tagline: "Hot, sharp, light, penetrating.",
    mirrorClose: "a pattern where fiery intensity and precision lead the way",
    sharedSummary:
      "A Pitta constitution is sharp, driven and warm — an excellent digester and a natural leader, who thrives on cool food, real breaks and a life that is not all deadline.",
    dietNote:
      "Cooling, regular and unhurried. Pitta is the one type that genuinely must not skip meals — an empty stomach turns directly into acid and irritability.",
    routineNote:
      "Your risk is overdrive, not laziness. Schedule rest the way you schedule work, and protect one slow meal a day from your own ambition.",
    accent: "#d97706",
    accentSoft: "#fef3c7",
    doshas: ["pitta"],
  },
  kapha: {
    key: "kapha",
    short: "Kapha",
    title: "Kapha (Earth & Water)",
    subtitle: "The Builder — steady, strong and calm.",
    sanskrit: "कफ",
    essence:
      "Kapha governs structure: tissue, immunity, lubrication and emotional steadiness. Your body is built to endure and your presence is built to soothe.",
    tagline: "Heavy, cool, moist, stable.",
    mirrorClose: "a pattern where steadiness, strength and slow warmth define you",
    sharedSummary:
      "A Kapha constitution is strong, calm and loyal — the most resilient of the three, and the one that benefits most from warmth, stimulation and daily movement.",
    dietNote:
      "Light, warm, dry and spiced. Kapha gains weight on very little, so portion size and the gap between meals matter more than counting calories.",
    routineNote:
      "Early rising and daily sweat are non-negotiable. For kapha, motivation follows movement — it does not precede it.",
    accent: "#0d9488",
    accentSoft: "#ccfbf1",
    doshas: ["kapha"],
  },
  "vata-pitta": {
    key: "vata-pitta",
    short: "Vata-Pitta",
    title: "Vata-Pitta (Air & Fire)",
    subtitle: "The Spark — inventive, fast and intense.",
    sanskrit: "वात-पित्त",
    essence:
      "Air feeds fire. Your vata gives you speed and imagination, your pitta gives it direction and heat. You are one of the most productive and inventive constitutions — when you are not running on empty.",
    tagline: "Quick, hot, light, restless.",
    mirrorClose: "a pattern where airy quickness meets fiery intensity",
    sharedSummary:
      "Vata-Pitta combines a fast, creative mind with a sharp, driven metabolism — highly capable, and highly prone to burnout when meals and rest are skipped.",
    dietNote:
      "Warm and moist, but not spicy — the two doshas pull in opposite directions. Favour cooked meals with cooling spices such as fennel, coriander and cardamom, and never let the tank run dry.",
    routineNote:
      "You need both grounding and cooling: a fixed daily rhythm (for vata) plus enforced downtime (for pitta). The combination of skipped meals and overwork is your classic crash pattern.",
    accent: "#4f46e5",
    accentSoft: "#eef2ff",
    doshas: ["vata", "pitta"],
  },
  "pitta-kapha": {
    key: "pitta-kapha",
    short: "Pitta-Kapha",
    title: "Pitta-Kapha (Fire & Water)",
    subtitle: "The Engine — determined, enduring and structured.",
    sanskrit: "पित्त-कफ",
    essence:
      "Fire and water make steam. Pitta's drive meets kapha's stamina, which is why you can sustain effort for years where others burn out in months. Your structure is your strength and your risk.",
    tagline: "Hot, strong, steady, dense.",
    mirrorClose: "a pattern where steady strength carries a strong inner drive",
    sharedSummary:
      "Pitta-Kapha is the endurance constitution: strong, determined and reliable, with a real tendency toward inflammation, congestion and weight that creeps up quietly.",
    dietNote:
      "Warm and light, with cooling touches. Avoid the combination that hurts you most — heavy, fried, creamy food eaten late. Your digestion is strong enough to handle it and that is exactly the trap.",
    routineNote:
      "You respond best to structured intensity: strength work, brisk cardio, and a firm boundary on work hours. Watch for the pitta-kapha pattern of pushing hard, then soothing yourself with food.",
    accent: "#0f766e",
    accentSoft: "#f0fdfa",
    doshas: ["pitta", "kapha"],
  },
  "vata-kapha": {
    key: "vata-kapha",
    short: "Vata-Kapha",
    title: "Vata-Kapha (Air & Water)",
    subtitle: "The Drifter — creative, calm and unpredictable.",
    sanskrit: "वात-कफ",
    essence:
      "Air moves water. You can be inspired and restless one week, calm and immovable the next. Your gift is range; your challenge is rhythm, because neither dosha gives you a natural anchor.",
    tagline: "Light and heavy, dry and damp, fast and slow.",
    mirrorClose: "a pattern where airy imagination meets calm, watery steadiness",
    sharedSummary:
      "Vata-Kapha pairs a creative, quick mind with a calm, sturdy body — a flexible constitution that does best with warmth, routine and daily movement.",
    dietNote:
      "Warm, cooked and lightly spiced — this is the one combination where both doshas agree. Avoid cold, raw and heavy foods, which aggravate vata's digestion and kapha's congestion at the same time.",
    routineNote:
      "Warmth plus movement is your formula: a consistent wake time, a brisk daily walk, and dry, cosy environments. Cold, damp and irregular is the combination that sets you back.",
    accent: "#0e7490",
    accentSoft: "#cffafe",
    doshas: ["vata", "kapha"],
  },
  tridosha: {
    key: "tridosha",
    short: "Sama Prakriti",
    title: "Sama Prakriti (Vata-Pitta-Kapha)",
    subtitle: "The Rare Balance — all three elements in harmony.",
    sanskrit: "सम प्रकृति",
    essence:
      "All three doshas sit in near-equal measure. This is the rarest constitution in classical Ayurveda, and it is considered the most resilient: no single dosha dominates, so imbalance usually arrives from lifestyle rather than from your nature.",
    tagline: "Balanced, adaptable, resilient.",
    mirrorClose: "a genuinely balanced pattern, where no single element dominates",
    sharedSummary:
      "Sama Prakriti means all three doshas are close to equal — a rare, resilient constitution whose main task is protecting that balance through seasonal adjustments.",
    dietNote:
      "Eat seasonally and moderately. Because no dosha dominates, the right diet shifts with the season: warmer and heavier in autumn and winter, cooler and lighter in late spring and summer. Avoid extremes of any kind.",
    routineNote:
      "Your routine should rotate with the seasons rather than stay fixed: grounding practices in autumn, cooling ones in summer, stimulating ones in late winter. The common thread is regularity.",
    accent: "#1e40af",
    accentSoft: "#dbeafe",
    doshas: ["vata", "pitta", "kapha"],
  },
};

/** Returns the constitution metadata with copy in the requested language. */
export function constitutionCopy(key: ConstitutionKey, lang: Lang = "en"): ConstitutionMeta {
  const base = CONSTITUTIONS[key];
  if (lang !== "ne") return base;
  return { ...base, ...CONSTITUTIONS_NE[key] };
}

/* ------------------------------------------------------------------ *
 * Report composition
 * ------------------------------------------------------------------ */

export interface Report {
  key: ConstitutionKey;
  short: string;
  title: string;
  subtitle: string;
  sanskrit: string;
  essence: string;
  tagline: string;
  scores: Scores;
  doshas: Dosha[];
  traits: string[];
  signals: { label: string; trait: string }[];
  mirrorText: string;
  mirrorClose: string;
  superpowers: ReportItem[];
  warnings: ReportItem[];
  diet: { favor: ReportItem[]; minimize: ReportItem[]; timing: string; note: string };
  routine: { wake: string; workout: string; stressReset: string[]; sleep: string; note: string };
  accent: string;
  accentSoft: string;
  confidenceNote?: string;
}

function pickTraits(
  answers: Answers,
  doshas: Dosha[],
  limit = 5,
  questions: QuizQuestion[] = QUESTIONS
): { questionId: string; trait: string }[] {
  const preferred: { trait: string; weight: number; order: number; questionId: string }[] = [];
  const others: { trait: string; weight: number; order: number; questionId: string }[] = [];

  questions.forEach((question, order) => {
    const choice = answers[question.id];
    if (!choice) return;
    const option = question.options.find((o) => o.dosha === choice);
    if (!option) return;
    const entry = { trait: option.trait, weight: question.weight, order, questionId: question.id };
    if (doshas.includes(choice)) preferred.push(entry);
    else others.push(entry);
  });

  const sortFn = (a: { weight: number; order: number }, b: { weight: number; order: number }) =>
    b.weight - a.weight || a.order - b.order;

  const chosen = [...preferred.sort(sortFn), ...others.sort(sortFn)].slice(0, limit);
  return chosen.map((c) => ({ questionId: c.questionId, trait: c.trait }));
}

function joinTraits(traits: string[], lang: Lang): string {
  if (traits.length === 0) return "";
  if (traits.length === 1) return traits[0];
  if (traits.length === 2) {
    return lang === "ne" ? `${traits[0]} र ${traits[1]}` : `${traits[0]} and ${traits[1]}`;
  }
  const conjunction = lang === "ne" ? " र " : " and ";
  return `${traits.slice(0, -1).join(", ")}${conjunction}${traits[traits.length - 1]}`;
}

function buildMirrorText(meta: ConstitutionMeta, traits: string[], lang: Lang): string {
  if (traits.length === 0) return meta.sharedSummary;
  if (lang === "ne") {
    return `तपाईंका आफ्नै शब्दमा: ${joinTraits(traits, lang)} — ${meta.mirrorClose}।`;
  }
  return `In your own words, you described ${joinTraits(traits, lang)} — ${meta.mirrorClose}.`;
}

function combineItems(
  primary: Dosha,
  secondary: Dosha | undefined,
  pick: (profile: DoshaProfile) => ContentItem[],
  profiles: Record<Dosha, DoshaProfile>
): ReportItem[] {
  const first = pick(profiles[primary]).slice(0, secondary ? 2 : 4).map((item) => ({
    ...item,
    source: primary,
  }));

  if (!secondary) return first;

  const second = pick(profiles[secondary])
    .slice(0, 2)
    .map((item) => ({ ...item, source: secondary }));

  return [...first, ...second];
}

function unique(list: string[]): string[] {
  return Array.from(new Set(list));
}

export function buildReport(
  classification: Classification,
  scores: Scores,
  answers: Answers = {},
  lang: Lang = "en"
): Report {
  const meta = constitutionCopy(classification.key, lang);
  const profiles: Record<Dosha, DoshaProfileContent> = lang === "ne" ? PROFILES_NE : PROFILES;
  const localizedQuestions = lang === "ne" ? getLocalizedQuestions("ne") : QUESTIONS;
  const labels = lang === "ne" ? QUESTION_LABELS_NE : QUESTION_LABELS;
  const triRoutine = lang === "ne" ? TRIDOSHA_ROUTINE_NE : TRIDOSHA_ROUTINE;
  // Keep the score-ranked order from the classifier so the dominant dosha leads.
  const doshas =
    classification.doshas.length === meta.doshas.length ? classification.doshas : meta.doshas;

  const picked = pickTraits(answers, doshas, 5, localizedQuestions);
  const traits = picked.map((p) => p.trait);
  const signals = picked.map((p) => ({
    label: labels[p.questionId] ?? p.questionId,
    trait: p.trait,
  }));

  let superpowers: ReportItem[];
  let warnings: ReportItem[];
  let favor: ReportItem[];
  let minimize: ReportItem[];
  let stressReset: string[];
  let wake: string;
  let workout: string;
  let sleep: string;

  if (doshas.length === 1) {
    const profile = profiles[doshas[0]];
    superpowers = profile.superpowers.map((i) => ({ ...i, source: doshas[0] }));
    warnings = profile.warnings.map((i) => ({ ...i, source: doshas[0] }));
    favor = profile.diet.favor.map((i) => ({ body: i, title: "", source: doshas[0] }));
    minimize = profile.diet.minimize.map((i) => ({ body: i, title: "", source: doshas[0] }));
    stressReset = profile.routine.stressReset;
    wake = profile.routine.wake;
    workout = profile.routine.workout;
    sleep = profile.routine.sleep;
  } else if (doshas.length === 2) {
    const [primary, secondary] = doshas;
    superpowers = combineItems(primary, secondary, (p) => p.superpowers, profiles);
    warnings = combineItems(primary, secondary, (p) => p.warnings, profiles);

    const primaryProfile = profiles[primary];
    const secondaryProfile = profiles[secondary];

    favor = [
      ...primaryProfile.diet.favor.slice(0, 4).map((body) => ({ title: "", body, source: primary })),
      ...secondaryProfile.diet.favor.slice(0, 3).map((body) => ({ title: "", body, source: secondary })),
    ];
    minimize = [
      ...primaryProfile.diet.minimize.slice(0, 3).map((body) => ({ title: "", body, source: primary })),
      ...secondaryProfile.diet.minimize.slice(0, 2).map((body) => ({ title: "", body, source: secondary })),
    ];

    stressReset = unique([
      ...primaryProfile.routine.stressReset.slice(0, 3),
      secondaryProfile.routine.stressReset[0],
    ]);
    wake = primaryProfile.routine.wake;
    workout = `${primaryProfile.routine.workout} ${secondaryProfile.routine.workout}`;
    sleep = primaryProfile.routine.sleep;
  } else {
    // Tri-dosha / Sama Prakriti — balanced, seasonal guidance.
    superpowers = [
      ...profiles.vata.superpowers.slice(0, 2).map((i) => ({ ...i, source: "vata" as Dosha })),
      { ...profiles.pitta.superpowers[0], source: "pitta" as Dosha },
      { ...profiles.kapha.superpowers[3], source: "kapha" as Dosha },
    ];
    warnings = [
      ...profiles.vata.warnings.slice(0, 2).map((i) => ({ ...i, source: "vata" as Dosha })),
      { ...profiles.pitta.warnings[0], source: "pitta" as Dosha },
      { ...profiles.kapha.warnings[0], source: "kapha" as Dosha },
    ];
    favor = [
      ...profiles.vata.diet.favor.slice(0, 2).map((body) => ({ title: "", body, source: "vata" as Dosha })),
      ...profiles.pitta.diet.favor.slice(0, 2).map((body) => ({ title: "", body, source: "pitta" as Dosha })),
      ...profiles.kapha.diet.favor.slice(0, 2).map((body) => ({ title: "", body, source: "kapha" as Dosha })),
    ];
    minimize = [
      ...profiles.vata.diet.minimize.slice(0, 2).map((body) => ({ title: "", body, source: "vata" as Dosha })),
      ...profiles.pitta.diet.minimize.slice(0, 2).map((body) => ({ title: "", body, source: "pitta" as Dosha })),
      ...profiles.kapha.diet.minimize.slice(0, 2).map((body) => ({ title: "", body, source: "kapha" as Dosha })),
    ];
    stressReset = triRoutine.stressReset;
    wake = triRoutine.wake;
    workout = triRoutine.workout;
    sleep = triRoutine.sleep;
  }

  return {
    key: classification.key,
    short: meta.short,
    title: meta.title,
    subtitle: meta.subtitle,
    sanskrit: meta.sanskrit,
    essence: meta.essence,
    tagline: meta.tagline,
    scores,
    doshas,
    traits,
    signals,
    mirrorText: buildMirrorText(meta, traits, lang),
    mirrorClose: meta.mirrorClose,
    superpowers,
    warnings,
    diet: {
      favor,
      minimize,
      timing: doshas.length === 1 ? profiles[doshas[0]].diet.timing : timingFor(meta.key, lang),
      note: meta.dietNote,
    },
    routine: { wake, workout, stressReset, sleep, note: meta.routineNote },
    accent: meta.accent,
    accentSoft: meta.accentSoft,
    confidenceNote: localizeConfidenceNote(classification, lang),
  };
}

function localizeConfidenceNote(classification: Classification, lang: Lang): string | undefined {
  if (!classification.note) return undefined;
  if (lang === "en") return classification.note;

  if (classification.key === "tridosha") {
    return "तीनै दोषहरू एकअर्काबाट ८ अंकभित्र छन् — दुर्लभ सम प्रकृति।";
  }

  if (classification.confidence === "leaning") {
    const name = DOSHA_NE[classification.primary].name;
    return `${name} ${localizeDigits(classification.lead, "ne")} अंकले अगाडि छ तर शास्त्रीय ४५% एकदोष सीमाभन्दा अलिकति तल छ। यसलाई ${name}-प्रधान प्रकृति मान्नुहोस्।`;
  }

  return classification.note;
}

function timingFor(key: ConstitutionKey, lang: Lang = "en"): string {
  if (lang === "ne") return TIMING_NE[key] ?? "";

  switch (key) {
    case "vata-pitta":
      return "Breakfast by 7:30, lunch at 12–1 (your largest meal), a warm dinner by 7. Both of your doshas punish skipped meals, so regularity matters more than any specific food.";
    case "pitta-kapha":
      return "Breakfast by 7:30–8, lunch at 12–1, and the lightest dinner by 6:30–7. Leave 4 hours between meals — your digestion is strong, but late heavy meals are where weight and inflammation begin.";
    case "vata-kapha":
      return "Breakfast by 8, lunch at 12–1, dinner by 7. Keep every meal warm and cooked; avoid grazing, which leaves vata unsatisfied and kapha congested.";
    case "tridosha":
      return "Three meals at consistent times — breakfast by 8, lunch at 12–1, dinner by 7 — adjusted in size and warmth with the season.";
    default:
      return "";
  }
}

export function doshaName(dosha: Dosha, lang: Lang = "en"): string {
  return lang === "ne" ? DOSHA_NE[dosha].name : DOSHA_LABELS[dosha].name;
}

export function constitutionLabel(key: ConstitutionKey, lang: Lang = "en"): string {
  return constitutionCopy(key, lang).title;
}

export function doshaAccent(dosha: Dosha): string {
  return CONSTITUTIONS[dosha].accent;
}

export function doshaSoft(dosha: Dosha): string {
  return CONSTITUTIONS[dosha].accentSoft;
}

export { cap };

import type { Lang } from "../i18n";
import { QUESTION_TRANSLATIONS_NE, STAGES_NE } from "./questions.ne";
import type { Dosha, QuizQuestion, StageMeta, StageId } from "./types";

/**
 * Prakriti Pariksha — 30-item clinical self-assessment.
 *
 * Every item preserves the classical Ayurvedic trait being assessed while
 * being written in plain, everyday language. Options are stored in canonical
 * [vata, pitta, kapha] order and are shuffled at render time so the user
 * answers instinctively.
 *
 * Weighting
 *   1.5  core lifelong anatomical / physiological traits (11 items)
 *        body frame, hair, skin, complexion, nails, teeth, joints,
 *        eyeballs, voice, natural hunger, body temperature
 *   1.0  behavioural / variable traits (19 items)
 */

export const CORE_WEIGHT = 1.5;
export const VARIABLE_WEIGHT = 1.0;

export const STAGES: StageMeta[] = [
  {
    id: 1,
    index: "01",
    title: "Physical Blueprint",
    subtitle: "Your lifelong body — the architecture you were born with.",
    focus: "Body frame · Skin · Hair · Joints · Teeth · Voice",
  },
  {
    id: 2,
    index: "02",
    title: "Digestion, Energy & Daily Rhythm",
    subtitle: "How your body fuels, rests and reacts to the world around it.",
    focus: "Hunger · Bowels · Sleep · Weather · Pace",
  },
  {
    id: 3,
    index: "03",
    title: "Mind, Mood & Personality",
    subtitle: "The way you think, feel, relate and make decisions.",
    focus: "Memory · Focus · Stress · Social & Spending Habits",
  },
];

export const QUESTIONS: QuizQuestion[] = [
  /* ------------------------------------------------------------------
     STAGE 1 — PHYSICAL BLUEPRINT (10)
     ------------------------------------------------------------------ */
  {
    id: "body-frame",
    stage: 1,
    prompt: "How would you describe your natural body build?",
    hint: "Think of the frame you have had all your life, not your current weight.",
    weight: CORE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "Slim and light — my bones and joints are fairly visible, and gaining weight is hard for me.",
        trait: "a naturally slim frame with prominent joints and difficulty gaining weight",
      },
      {
        dosha: "pitta",
        text: "Medium and proportionate — moderate muscle, and my weight stays fairly steady.",
        trait: "a medium, proportionate build with moderate muscle",
      },
      {
        dosha: "kapha",
        text: "Broad and solid — a sturdy frame that gains weight easily, especially around the middle.",
        trait: "a broad, solid frame that gains weight easily",
      },
    ],
  },
  {
    id: "body-weight",
    stage: 1,
    prompt: "How does your weight tend to behave over the years?",
    weight: VARIABLE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "It runs low and changes often — I can lose weight without really trying.",
        trait: "weight that stays on the lower side and fluctuates easily",
      },
      {
        dosha: "pitta",
        text: "It stays fairly stable; if it changes, it goes up or down evenly.",
        trait: "a stable weight that rarely shifts",
      },
      {
        dosha: "kapha",
        text: "It climbs easily and is hard to lose, especially around the hips and middle.",
        trait: "a tendency to hold on to weight",
      },
    ],
  },
  {
    id: "skin",
    stage: 1,
    prompt: "How does the skin on your body usually feel?",
    weight: CORE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "Dry, thin and cool to the touch — it often needs moisturiser.",
        trait: "skin that runs dry, thin and cool",
      },
      {
        dosha: "pitta",
        text: "Warm, soft and sensitive — it flushes, itches or breaks out easily.",
        trait: "warm, sensitive skin that flushes or breaks out easily",
      },
      {
        dosha: "kapha",
        text: "Smooth, thick and a little oily — it rarely feels dry.",
        trait: "smooth, thick skin that is rarely dry",
      },
    ],
  },
  {
    id: "complexion",
    stage: 1,
    prompt: "How would you describe your natural complexion?",
    weight: CORE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "Dusky or dull-toned — I tan quickly and rarely look rosy.",
        trait: "a dusky complexion that tans quickly",
      },
      {
        dosha: "pitta",
        text: "Fair with pink or reddish undertones — freckles, redness or heat show easily.",
        trait: "a fair complexion with pink or reddish undertones",
      },
      {
        dosha: "kapha",
        text: "Fair to pale with a soft glow — I tan slowly and evenly.",
        trait: "a fair, smooth complexion with a natural glow",
      },
    ],
  },
  {
    id: "hair",
    stage: 1,
    prompt: "What is your hair like — its texture and colour?",
    weight: CORE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "Dry, frizzy and brittle — split ends and a dull tone come easily.",
        trait: "dry, frizzy hair that splits and breaks easily",
      },
      {
        dosha: "pitta",
        text: "Fine and soft — it greys or thins early and has a reddish or light-brown tint.",
        trait: "fine, soft hair that greys or thins early",
      },
      {
        dosha: "kapha",
        text: "Thick, heavy and lustrous — a deep dark colour with gentle waves.",
        trait: "thick, lustrous, heavy hair",
      },
    ],
  },
  {
    id: "nails",
    stage: 1,
    prompt: "How do your nails look and feel?",
    weight: CORE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "Dry, brittle and ridged — they chip and break easily.",
        trait: "dry, brittle nails that chip easily",
      },
      {
        dosha: "pitta",
        text: "Soft, smooth and pink — flexible and often warm to the touch.",
        trait: "soft, pink, flexible nails",
      },
      {
        dosha: "kapha",
        text: "Thick, strong and pale — they grow long without breaking.",
        trait: "thick, strong, pale nails",
      },
    ],
  },
  {
    id: "teeth",
    stage: 1,
    prompt: "What are your teeth and gums like?",
    weight: CORE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "Irregular or crooked, sensitive, and my gums tend to recede.",
        trait: "irregular, sensitive teeth with receding gums",
      },
      {
        dosha: "pitta",
        text: "Medium-sized and slightly yellowish — prone to cavities and bleeding gums.",
        trait: "medium teeth prone to cavities and bleeding gums",
      },
      {
        dosha: "kapha",
        text: "Large, strong, even and white.",
        trait: "large, strong, even white teeth",
      },
    ],
  },
  {
    id: "joints",
    stage: 1,
    prompt: "How do your joints — knees, knuckles, back — feel day to day?",
    weight: CORE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "They crack and pop, feel stiff, and look bony or prominent.",
        trait: "joints that crack, pop and feel stiff",
      },
      {
        dosha: "pitta",
        text: "They are soft and flexible, but swell, ache or feel hot when inflamed.",
        trait: "flexible joints that swell or feel hot when inflamed",
      },
      {
        dosha: "kapha",
        text: "They are well-cushioned and stable — strong and well covered.",
        trait: "well-cushioned, stable joints",
      },
    ],
  },
  {
    id: "eyes",
    stage: 1,
    prompt: "What are your eyes like?",
    weight: CORE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "Small and dry, with a restless, quick-moving gaze.",
        trait: "small, dry eyes with a restless gaze",
      },
      {
        dosha: "pitta",
        text: "Medium and sharp, with a penetrating gaze that dislikes bright light.",
        trait: "sharp, penetrating eyes that dislike bright light",
      },
      {
        dosha: "kapha",
        text: "Large and moist, with a calm, steady gaze.",
        trait: "large, moist, calm eyes",
      },
    ],
  },
  {
    id: "voice",
    stage: 1,
    prompt: "How would you describe your voice?",
    weight: CORE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "Quick and a little hoarse — it tires or cracks when I talk a lot.",
        trait: "a quick, slightly hoarse voice that tires easily",
      },
      {
        dosha: "pitta",
        text: "Clear and sharp — it carries across a room.",
        trait: "a clear, sharp voice that carries across a room",
      },
      {
        dosha: "kapha",
        text: "Deep, soft and pleasant — slow and steady.",
        trait: "a deep, soft, steady voice",
      },
    ],
  },

  /* ------------------------------------------------------------------
     STAGE 2 — DIGESTION, ENERGY & DAILY RHYTHM (10)
     ------------------------------------------------------------------ */
  {
    id: "hunger",
    stage: 2,
    prompt: "How does your hunger behave?",
    weight: CORE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "It comes and goes — I often forget to eat and can run on very little.",
        trait: "an irregular appetite that often forgets meals",
      },
      {
        dosha: "pitta",
        text: "It is strong and sharp — I get irritable or shaky if a meal is late.",
        trait: "a sharp hunger that turns irritable when meals are late",
      },
      {
        dosha: "kapha",
        text: "It is mild and steady — I can skip a meal without much trouble.",
        trait: "a steady, mild appetite that can comfortably skip a meal",
      },
    ],
  },
  {
    id: "temperature",
    stage: 2,
    prompt: "How does your body handle temperature?",
    weight: CORE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "My hands and feet are usually cold, and I really dislike the cold.",
        trait: "cold hands and feet and a real dislike of cold weather",
      },
      {
        dosha: "pitta",
        text: "I run warm and overheat easily — I prefer cool weather.",
        trait: "a warm body that overheats easily",
      },
      {
        dosha: "kapha",
        text: "I feel cool and slightly damp — cold, wet weather bothers me most.",
        trait: "a cool, slightly damp body that dislikes cold and wet weather",
      },
    ],
  },
  {
    id: "bowels",
    stage: 2,
    prompt: "How are your bowel movements, typically?",
    weight: VARIABLE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "Dry, hard and irregular — with gas or constipation.",
        trait: "dry, irregular bowels with gas or constipation",
      },
      {
        dosha: "pitta",
        text: "Loose or urgent, sometimes with a burning sensation.",
        trait: "loose, urgent bowels that sometimes burn",
      },
      {
        dosha: "kapha",
        text: "Regular and well-formed — though slow and occasionally heavy.",
        trait: "slow but regular, well-formed bowels",
      },
    ],
  },
  {
    id: "sleep",
    stage: 2,
    prompt: "How do you sleep?",
    weight: VARIABLE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "Light and broken — my mind keeps running and I wake easily.",
        trait: "light, broken sleep and a mind that keeps running",
      },
      {
        dosha: "pitta",
        text: "Sound but short — I wake if the room is too warm and struggle to fall back asleep.",
        trait: "sound but short sleep that heat easily disturbs",
      },
      {
        dosha: "kapha",
        text: "Deep and long — I sleep heavily and find mornings difficult.",
        trait: "deep, long, heavy sleep that is hard to wake from",
      },
    ],
  },
  {
    id: "dreams",
    stage: 2,
    prompt: "What do you usually dream about?",
    weight: VARIABLE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "Flying, falling, running or being chased — fast and vivid.",
        trait: "vivid dreams of flying, falling or being chased",
      },
      {
        dosha: "pitta",
        text: "Conflict, fire, arguments or bright colours.",
        trait: "intense, colourful dreams of conflict or fire",
      },
      {
        dosha: "kapha",
        text: "Water, familiar people and calm scenes — or I rarely remember my dreams.",
        trait: "calm dreams of water and familiar people, or few dreams you remember",
      },
    ],
  },
  {
    id: "weather",
    stage: 2,
    prompt: "Which weather makes you feel worst?",
    weight: VARIABLE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "Cold, dry and windy days.",
        trait: "a body that suffers most in cold, dry, windy weather",
      },
      {
        dosha: "pitta",
        text: "Hot, sunny or humid days.",
        trait: "a body that suffers most in heat, sun and humidity",
      },
      {
        dosha: "kapha",
        text: "Cold, damp and rainy days.",
        trait: "a body that suffers most in cold, damp, rainy weather",
      },
    ],
  },
  {
    id: "pace",
    stage: 2,
    prompt: "How do you move through work and daily tasks?",
    weight: VARIABLE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "Fast and in bursts — quick to start, quick to tire.",
        trait: "a fast, burst-driven pace that ends in tiredness",
      },
      {
        dosha: "pitta",
        text: "Intense and focused — I push until the job is done right.",
        trait: "an intense, focused pace that pushes until the job is done",
      },
      {
        dosha: "kapha",
        text: "Slow and steady — methodical, and I finish what I start.",
        trait: "a slow, steady, methodical pace",
      },
    ],
  },
  {
    id: "thirst",
    stage: 2,
    prompt: "How thirsty are you, generally?",
    weight: VARIABLE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "Barely — I forget to drink until I am parched.",
        trait: "forgetting to drink until you are parched",
      },
      {
        dosha: "pitta",
        text: "Very — I need cold water often through the day.",
        trait: "strong thirst and a frequent need for cold water",
      },
      {
        dosha: "kapha",
        text: "Not much — a few sips here and there is enough.",
        trait: "low thirst and only occasional sips",
      },
    ],
  },
  {
    id: "sweating",
    stage: 2,
    prompt: "How much do you sweat?",
    weight: VARIABLE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "Very little, even when it is hot.",
        trait: "very little sweating, even in heat",
      },
      {
        dosha: "pitta",
        text: "A lot, with a strong smell.",
        trait: "profuse, strong-smelling sweat",
      },
      {
        dosha: "kapha",
        text: "A moderate amount, and it feels cool.",
        trait: "moderate, cool sweating",
      },
    ],
  },
  {
    id: "energy",
    stage: 2,
    prompt: "How does your energy run through the day?",
    weight: VARIABLE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "Bursts of energy, then sudden fatigue.",
        trait: "energy that arrives in bursts and fades fast",
      },
      {
        dosha: "pitta",
        text: "High and driven — I can push through for hours.",
        trait: "high, driven energy that pushes through for hours",
      },
      {
        dosha: "kapha",
        text: "Slow to start, but I keep going long after others stop.",
        trait: "slow-starting but long-lasting endurance",
      },
    ],
  },

  /* ------------------------------------------------------------------
     STAGE 3 — MIND, MOOD & PERSONALITY (10)
     ------------------------------------------------------------------ */
  {
    id: "speech",
    stage: 3,
    prompt: "How do you talk in a conversation?",
    weight: VARIABLE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "Fast and enthusiastic — I jump between topics.",
        trait: "fast, enthusiastic speech that jumps between topics",
      },
      {
        dosha: "pitta",
        text: "Precise and persuasive — I can become critical or sharp.",
        trait: "precise, persuasive speech that can turn critical",
      },
      {
        dosha: "kapha",
        text: "Calm and measured — I say less and listen more.",
        trait: "calm, measured speech with few wasted words",
      },
    ],
  },
  {
    id: "memory",
    stage: 3,
    prompt: "How is your memory?",
    weight: VARIABLE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "I learn quickly and forget just as quickly.",
        trait: "learning quickly and forgetting just as quickly",
      },
      {
        dosha: "pitta",
        text: "I remember sharply and precisely.",
        trait: "a sharp, precise memory",
      },
      {
        dosha: "kapha",
        text: "I learn slowly but never forget.",
        trait: "slow learning that becomes permanent memory",
      },
    ],
  },
  {
    id: "focus",
    stage: 3,
    prompt: "How does your attention behave?",
    weight: VARIABLE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "Scattered — many thoughts at once, and I'm easily distracted.",
        trait: "a scattered attention that jumps between many things",
      },
      {
        dosha: "pitta",
        text: "Laser-focused — I dislike being interrupted.",
        trait: "laser focus that dislikes interruption",
      },
      {
        dosha: "kapha",
        text: "Steady — slow to switch, but calm and consistent.",
        trait: "steady attention that takes time to shift but stays consistent",
      },
    ],
  },
  {
    id: "stress",
    stage: 3,
    prompt: "When you're under real stress, what happens first?",
    weight: VARIABLE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "I get anxious and fearful, and I can't sleep.",
        trait: "anxiety, fear and a racing mind under stress",
      },
      {
        dosha: "pitta",
        text: "I get irritable and angry, and my stomach turns acidic.",
        trait: "irritability, anger and acidity under stress",
      },
      {
        dosha: "kapha",
        text: "I withdraw, feel heavy and reach for comfort food.",
        trait: "withdrawal, heaviness and comfort eating under stress",
      },
    ],
  },
  {
    id: "mood",
    stage: 3,
    prompt: "What is your usual mood pattern?",
    weight: VARIABLE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "Upbeat and excited, then low and worried — it changes quickly.",
        trait: "moods that swing quickly from enthusiasm to worry",
      },
      {
        dosha: "pitta",
        text: "Intense and ambitious, with a short fuse.",
        trait: "intense, ambitious moods with a short fuse",
      },
      {
        dosha: "kapha",
        text: "Calm and content, a little sentimental, and slow to let go.",
        trait: "a calm, content, sentimental mood that is slow to let go",
      },
    ],
  },
  {
    id: "social",
    stage: 3,
    prompt: "How do you show up socially?",
    weight: VARIABLE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "Friendly and talkative, but I need a lot of time alone.",
        trait: "many acquaintances and a real need for time alone",
      },
      {
        dosha: "pitta",
        text: "I naturally take the lead and enjoy a good debate.",
        trait: "a natural leadership role and a love of debate",
      },
      {
        dosha: "kapha",
        text: "Loyal and nurturing, with a few deep friendships.",
        trait: "a few deep, loyal friendships and a nurturing role",
      },
    ],
  },
  {
    id: "spending",
    stage: 3,
    prompt: "How do you handle money and spending?",
    weight: VARIABLE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "I buy small things impulsively and often.",
        trait: "small, frequent, impulsive purchases",
      },
      {
        dosha: "pitta",
        text: "I plan my purchases and pay for quality.",
        trait: "planned spending on quality",
      },
      {
        dosha: "kapha",
        text: "I save carefully and spend on comfort and family.",
        trait: "careful saving and spending on comfort and family",
      },
    ],
  },
  {
    id: "walking",
    stage: 3,
    prompt: "How do you walk?",
    weight: VARIABLE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "Quick, light and a bit restless.",
        trait: "a quick, light, restless walk",
      },
      {
        dosha: "pitta",
        text: "Brisk and purposeful — like I have somewhere to be.",
        trait: "a brisk, purposeful stride",
      },
      {
        dosha: "kapha",
        text: "Slow, heavy and graceful.",
        trait: "a slow, heavy, graceful walk",
      },
    ],
  },
  {
    id: "decisions",
    stage: 3,
    prompt: "How do you make decisions?",
    weight: VARIABLE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "Quickly — and then I often change my mind.",
        trait: "deciding quickly and then changing your mind",
      },
      {
        dosha: "pitta",
        text: "Firmly — and I defend my choice.",
        trait: "deciding firmly and defending the choice",
      },
      {
        dosha: "kapha",
        text: "Slowly — and once decided, I rarely change course.",
        trait: "deciding slowly and rarely changing course",
      },
    ],
  },
  {
    id: "learning",
    stage: 3,
    prompt: "How do you learn something new?",
    weight: VARIABLE_WEIGHT,
    options: [
      {
        dosha: "vata",
        text: "I get the idea instantly, but I lose the details.",
        trait: "grasping ideas instantly but losing the details",
      },
      {
        dosha: "pitta",
        text: "I analyse it deeply and question the fine points.",
        trait: "analysing deeply and questioning the fine points",
      },
      {
        dosha: "kapha",
        text: "I take my time, and then I remember it for life.",
        trait: "learning slowly and remembering for life",
      },
    ],
  },
];

export const TOTAL_QUESTIONS = QUESTIONS.length;

export const STAGE_QUESTIONS: Record<StageId, QuizQuestion[]> = {
  1: QUESTIONS.filter((q) => q.stage === 1),
  2: QUESTIONS.filter((q) => q.stage === 2),
  3: QUESTIONS.filter((q) => q.stage === 3),
};

export const DOSHA_ORDER: Dosha[] = ["vata", "pitta", "kapha"];

export function getQuestion(id: string): QuizQuestion | undefined {
  return QUESTIONS.find((q) => q.id === id);
}

/** Maximum achievable weighted score (used for sanity checks / docs). */
export const TOTAL_WEIGHT = QUESTIONS.reduce((sum, q) => sum + q.weight, 0);

/* ------------------------------------------------------------------ *
 * Localised question set (same ids, weights and option order — only
 * the human-readable copy changes).
 * ------------------------------------------------------------------ */

const QUESTIONS_LOCALIZED_NE: QuizQuestion[] = QUESTIONS.map((question) => {
  const translation = QUESTION_TRANSLATIONS_NE[question.id];
  if (!translation) return question;
  return {
    ...question,
    prompt: translation.prompt,
    hint: translation.hint,
    options: question.options.map((option) => {
      const localized = translation.options[option.dosha];
      return localized
        ? { ...option, text: localized.text, trait: localized.trait }
        : option;
    }),
  };
});

const STAGES_LOCALIZED_NE: StageMeta[] = STAGES.map((stage) => ({
  ...stage,
  ...STAGES_NE[stage.id],
}));

/** Returns the canonical English set for "en" and the Nepali set for "ne". */
export function getLocalizedQuestions(lang: Lang): QuizQuestion[] {
  return lang === "ne" ? QUESTIONS_LOCALIZED_NE : QUESTIONS;
}

export function getLocalizedStages(lang: Lang): StageMeta[] {
  return lang === "ne" ? STAGES_LOCALIZED_NE : STAGES;
}

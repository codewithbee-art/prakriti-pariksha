/**
 * Deterministic, per-question option shuffling.
 *
 * The order must be stable while the user moves back and forth through the
 * quiz (so options never jump under the cursor), but different for every
 * question and every retake. A tiny seeded PRNG gives us both.
 */

function hashString(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Returns a uniformly random permutation of [0, 1, 2] for the given question
 * and attempt seed. Uniformity matters: every option must have an equal
 * 1-in-3 chance of appearing in each position, so no positional habit can
 * form across the 30 questions.
 */
export function optionOrderFor(questionId: string, seed: number): number[] {
  const rand = mulberry32(hashString(`${questionId}:${seed}`));
  const order = [0, 1, 2];

  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = order[i];
    order[i] = order[j];
    order[j] = tmp;
  }

  return order;
}

export function randomSeed(): number {
  return Math.floor(Math.random() * 1_000_000) + 1;
}

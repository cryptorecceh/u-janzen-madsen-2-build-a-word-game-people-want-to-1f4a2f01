// The word list for SPLICE!: pairs of words that share letters.
// A pair (a, b) splices into exactly one word: the suffix of `a` is the prefix of `b`,
// and those shared letters are written once. answer === a + b.slice(overlap).
// Every pair below was hand-checked: the answer is a real English word and the overlap
// is the LONGEST shared seam (2 letters or more), so there is only one splice.
//
//   TEA + EACH = TEACH      (the "EA" is shared)
//   PLAN + ANT = PLANT     (the "AN" is shared)
//   STAR + TART = START    (the "TAR" is shared)
export const PAIRS = [
  // Easy — short answers, a 2-letter seam.
  { a: 'TEA', b: 'EACH', answer: 'TEACH' },
  { a: 'PEA', b: 'EACH', answer: 'PEACH' },
  { a: 'BEA', b: 'EACH', answer: 'BEACH' },
  { a: 'LEA', b: 'EACH', answer: 'LEACH' },
  { a: 'REA', b: 'EACH', answer: 'REACH' },
  { a: 'PAN', b: 'ANT', answer: 'PANT' },
  { a: 'PLAN', b: 'ANT', answer: 'PLANT' },
  { a: 'CAR', b: 'ART', answer: 'CART' },
  { a: 'FAR', b: 'ART', answer: 'FART' },
  { a: 'SUN', b: 'UNDER', answer: 'SUNDER' },
  { a: 'FUN', b: 'UNDER', answer: 'FUNDER' },
  { a: 'SUN', b: 'UNLESS', answer: 'SUNLESS' },
  { a: 'HAND', b: 'ANDLE', answer: 'HANDLE' },
  { a: 'BEA', b: 'EAGLE', answer: 'BEAGLE' },
  // Medium — a 3-letter seam, or a longer answer.
  { a: 'STAR', b: 'TART', answer: 'START' },
  { a: 'TAR', b: 'ART', answer: 'TART' },
  { a: 'MAR', b: 'ART', answer: 'MART' },
  { a: 'HEAR', b: 'EARTH', answer: 'HEARTH' },
  { a: 'DEAR', b: 'EARTH', answer: 'DEARTH' },
  { a: 'MATH', b: 'ATHLETE', answer: 'MATHLETE' },
  { a: 'BEA', b: 'EATEN', answer: 'BEATEN' },
  { a: 'BOAR', b: 'OARFISH', answer: 'BOARFISH' },
  { a: 'COST', b: 'STAR', answer: 'COSTAR' },
  { a: 'WIND', b: 'INDIGO', answer: 'WINDIGO' },
  { a: 'BEAT', b: 'EATEN', answer: 'BEATEN' },
  { a: 'WHEAT', b: 'EATEN', answer: 'WHEATEN' },
  { a: 'PART', b: 'ARTICLE', answer: 'PARTICLE' },
  { a: 'CHART', b: 'ARTIST', answer: 'CHARTIST' },
  { a: 'SWARM', b: 'ARMY', answer: 'SWARMY' },
  { a: 'CHARM', b: 'ARMY', answer: 'CHARMY' },
];

/**
 * The length of the shared seam between `a` and `b`: the longest k (at least 2)
 * with a.slice(-k) === b.slice(0, k). Returns 0 when the words share no seam.
 */
export function overlapOf(a, b) {
  const max = Math.min(a.length, b.length);
  for (let k = max; k >= 2; k -= 1) {
    if (a.slice(-k) === b.slice(0, k)) return k;
  }
  return 0;
}

/** The single word a pair splices into, or null when the pair has no seam. */
export function spliceWord(a, b) {
  const overlap = overlapOf(a, b);
  if (overlap === 0) return null;
  return a + b.slice(overlap);
}

/** A tiny seeded random generator (mulberry32), so a seed always deals the same game. */
export function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A shuffled copy of `list`, dealt by the seeded generator. */
function shuffled(list, random) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Deal one game: 10 rounds, 4 easy (answer of 5 letters or fewer), 4 medium
 * (6 or 7 letters) and 2 hard (8 or more), shuffled. Each round carries its pair
 * plus the seam length, verified against the answer.
 */
export function dealRounds(seed) {
  const random = seededRandom(seed);
  const byTier = { easy: [], medium: [], hard: [] };
  for (const pair of PAIRS) {
    const tier = pair.answer.length <= 5 ? 'easy' : pair.answer.length <= 7 ? 'medium' : 'hard';
    byTier[tier].push(pair);
  }
  const picked = [
    ...shuffled(byTier.easy, random).slice(0, 4),
    ...shuffled(byTier.medium, random).slice(0, 4),
    ...shuffled(byTier.hard, random).slice(0, 2),
  ];
  return shuffled(picked, random).map((pair) => {
    const overlap = overlapOf(pair.a, pair.b);
    if (pair.answer !== pair.a + pair.b.slice(overlap)) {
      throw new Error(`Bad splice pair: ${pair.a} + ${pair.b} is not ${pair.answer}`);
    }
    return { ...pair, overlap };
  });
}

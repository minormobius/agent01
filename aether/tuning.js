// AFINN-en-165 as shipped by Rite. Only score the author's own text. Match
// a phrase before its parts, so "not good" is one negative observation.
const clamp = (x) => Math.max(0, Math.min(1, x));

export function sentiment(text, lexicon) {
  const clean = text
    .toLowerCase()
    .normalize('NFC')
    .replace(/[’‘]/g, "'")
    .replace(/(?:https?:\/\/|www\.)\S+|@[\w.-]+/gu, ';');
  let positive = 0,
    negative = 0,
    count = 0;
  for (const clause of clean.split(/[^\p{L}\p{N}'\s-]+/u)) {
    const words = clause.match(/[\p{L}\p{N}]+(?:['-][\p{L}\p{N}]+)*/gu) || [];
    for (let i = 0; i < words.length; i++) {
      for (let n = Math.min(3, words.length - i); n >= 1; n--) {
        const value = lexicon[words.slice(i, i + n).join(' ')];
        if (!Number.isFinite(value)) continue;
        if (value > 0) positive += value;
        if (value < 0) negative -= value;
        count++;
        i += n - 1;
        break;
      }
    }
  }
  return { score: count ? (positive - negative) / count : 0, positive, negative, count };
}

// Mean valence colours the mode. Accumulated intensity adds motion. Opposing
// words give the two instruments more to say to one another.
export function tuning(text, lexicon, stations, keys) {
  const { score, positive, negative, count } = sentiment(text, lexicon);
  const strength = positive + negative;
  const mixed = strength ? (2 * Math.min(positive, negative)) / strength : 0;
  const energy = 1 - Math.exp(-strength / 7);
  let name = 'rain on glass';
  if (mixed >= 0.55) name = strength >= 9 ? 'duel' : 'blue note';
  else if (score < 0) name = score <= -3 || negative >= 6 ? 'soleá' : '3 am';
  else if (score > 0)
    name = positive >= 7 || score >= 4 ? 'feria' : score < 2 ? 'lullaby' : 'first light';
  const [, preset] = stations.find(([station]) => station === name);
  const knobs = Object.fromEntries(keys.map((key, i) => [key, preset[i]]));
  if (strength) {
    knobs.light = clamp(knobs.light * 0.67 + 0.33 * (0.5 + score / 10));
    knobs.energy = clamp(knobs.energy * 0.7 + energy * 0.3);
    knobs.pace = clamp(knobs.pace * 0.78 + energy * 0.22);
    knobs.tension = clamp(knobs.tension + 0.13 * mixed - 0.04 * score);
    knobs.conversation = clamp(knobs.conversation + 0.18 * mixed);
  }
  return { name, score, count, knobs };
}

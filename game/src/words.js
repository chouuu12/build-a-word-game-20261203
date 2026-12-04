// Letterforge — the word lists: every word the forge accepts, per ingot.
// Each line is one round's whole dictionary, space-separated, lower case.
// A word is forgeable when it uses only the ingot's letters, no letter more
// often than the ingot has it, and appears in its round's list. Any word as
// long as the ingot itself is a MASTERWORK. The lists are hand-picked common
// English words — no abbreviations, no proper names, no obscure Scrabble bait.
export const WORDS = {
  PLANET: 'ale ant ape apt ate eat lap lat lea let nap nat net pal pan pat pea pen pet tan tap tea ten lane late lean leap lent neat pale pane pant pate peal peat pelt plan plea tale tape teal leant leapt panel penal petal plant plate pleat plane planet',
  GARDEN: 'age and are dan den ear end era erg gad gan gar gen nag rad rag ran red reg ren aged dare dean dear drag earn gear near nerd rage rand rang read rend darn anger grade grand range raged danger gander garden grande ranged',
  STARDUST: 'ads art ass dar dat rat sad sat tar tat tau rut tut arts dart dust rats rust star stud tars tart tats taut trad suds ruts darts dusts rusts stars start strut studs tarts trust sutra status struts trusts starts sutras tarsus stardust',
};

// How many words each ingot hides, for the "found / hidden" counter.
export function hiddenCount(ingot) {
  return WORDS[ingot].split(' ').length;
}

// The set a round validates against, built once per round.
export function wordSet(ingot) {
  return new Set(WORDS[ingot].split(' '));
}

// True when the word uses only the ingot's letters, within their counts.
export function fitsIngot(word, ingot) {
  const have = {};
  for (const ch of ingot) have[ch] = (have[ch] || 0) + 1;
  for (const ch of word.toUpperCase()) {
    have[ch] = (have[ch] || 0) - 1;
    if (have[ch] < 0) return false;
  }
  return true;
}

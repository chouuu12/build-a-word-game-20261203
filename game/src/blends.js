// Wordmeld word list: every answer is a portmanteau — two real words melted into one.
// a / b: the two parent words, each with a short gloss the player sees.
// word: the blend the player must type. cut: letters [0..cut) are coloured as
// parent A in the reveal, the rest as parent B. tier: 1 easy, 2 medium, 3 hard.
export const BLENDS = [
  // ---- tier 1: short, familiar blends ----
  { a: "smoke", aGloss: "grey stuff from a fire", b: "fog", bGloss: "misty air", word: "smog", def: "hazy, polluted air", cut: 2, tier: 1 },
  { a: "breakfast", aGloss: "the morning meal", b: "lunch", bGloss: "the midday meal", word: "brunch", def: "a late-morning meal", cut: 2, tier: 1 },
  { a: "motor", aGloss: "an engine", b: "hotel", bGloss: "a place to sleep", word: "motel", def: "a roadside inn for drivers", cut: 2, tier: 1 },
  { a: "spoon", aGloss: "for soup", b: "fork", bGloss: "for spearing food", word: "spork", def: "a spoon with fork tines", cut: 2, tier: 1 },
  { a: "web", aGloss: "the internet", b: "log", bGloss: "a diary", word: "blog", def: "an online journal", cut: 1, tier: 1 },
  { a: "frozen", aGloss: "ice cold", b: "yogurt", bGloss: "cultured milk", word: "froyo", def: "frozen yogurt", cut: 2, tier: 1 },
  { a: "mock", aGloss: "pretend, not real", b: "cocktail", bGloss: "a mixed drink", word: "mocktail", def: "a cocktail with no alcohol", cut: 4, tier: 1 },
  { a: "hungry", aGloss: "needing food", b: "angry", bGloss: "mad", word: "hangry", def: "irritable because you are hungry", cut: 4, tier: 1 },
  { a: "gigantic", aGloss: "huge", b: "enormous", bGloss: "very big", word: "ginormous", def: "extremely big", cut: 3, tier: 1 },
  { a: "friend", aGloss: "a pal", b: "enemy", bGloss: "a foe", word: "frenemy", def: "a friend who acts like an enemy", cut: 4, tier: 1 },
  { a: "bro", aGloss: "a mate", b: "romance", bGloss: "a love story", word: "bromance", def: "a very close male friendship", cut: 3, tier: 1 },
  { a: "skirt", aGloss: "a flared garment", b: "shorts", bGloss: "short trousers", word: "skort", def: "shorts that look like a skirt", cut: 2, tier: 1 },
  { a: "tank", aGloss: "a sleeveless top", b: "bikini", bGloss: "a two-piece swimsuit", word: "tankini", def: "a swimsuit with a tank top", cut: 4, tier: 1 },
  { a: "jeans", aGloss: "denim trousers", b: "leggings", bGloss: "stretchy tights", word: "jeggings", def: "tight, stretchy jeans", cut: 3, tier: 1 },
  { a: "binary", aGloss: "base two", b: "digit", bGloss: "a 0 or a 1", word: "bit", def: "a single 0 or 1", cut: 2, tier: 1 },
  { a: "picture", aGloss: "an image", b: "element", bGloss: "a building block", word: "pixel", def: "the tiniest dot on a screen", cut: 3, tier: 1 },
  { a: "zebra", aGloss: "a striped horse", b: "horse", bGloss: "a riding animal", word: "zorse", def: "a zebra-horse hybrid", cut: 1, tier: 1 },
  { a: "lion", aGloss: "king of beasts", b: "tiger", bGloss: "a striped big cat", word: "liger", def: "a lion-tiger hybrid", cut: 2, tier: 1 },
  { a: "kid", aGloss: "a child", b: "adult", bGloss: "a grown-up", word: "kidult", def: "an adult who loves kids' stuff", cut: 3, tier: 1 },
  { a: "guess", aGloss: "a shot in the dark", b: "estimate", bGloss: "a rough calculation", word: "guesstimate", def: "a rough guess", cut: 5, tier: 1 },
  // ---- tier 2: everyday blends ----
  { a: "glamorous", aGloss: "fancy and stylish", b: "camping", bGloss: "sleeping outdoors", word: "glamping", def: "luxury camping", cut: 4, tier: 2 },
  { a: "stay", aGloss: "remain at home", b: "vacation", bGloss: "a holiday", word: "staycation", def: "a holiday spent at home", cut: 4, tier: 2 },
  { a: "work", aGloss: "your job", b: "vacation", bGloss: "a holiday", word: "workation", def: "a working holiday", cut: 4, tier: 2 },
  { a: "shop", aGloss: "to buy things", b: "alcoholic", bGloss: "addicted to drink", word: "shopaholic", def: "someone who shops compulsively", cut: 4, tier: 2 },
  { a: "chocolate", aGloss: "a sweet treat", b: "alcoholic", bGloss: "addicted to drink", word: "chocoholic", def: "someone who craves chocolate", cut: 4, tier: 2 },
  { a: "work", aGloss: "your job", b: "alcoholic", bGloss: "addicted to drink", word: "workaholic", def: "someone addicted to work", cut: 4, tier: 2 },
  { a: "web", aGloss: "the internet", b: "seminar", bGloss: "a class or talk", word: "webinar", def: "an online seminar", cut: 3, tier: 2 },
  { a: "ipod", aGloss: "a music player", b: "broadcast", bGloss: "a show sent out", word: "podcast", def: "an audio show on demand", cut: 3, tier: 2 },
  { a: "video", aGloss: "moving pictures", b: "blog", bGloss: "an online journal", word: "vlog", def: "a video journal", cut: 1, tier: 2 },
  { a: "emotion", aGloss: "a feeling", b: "icon", bGloss: "a little picture", word: "emoticon", def: "a face made of punctuation", cut: 5, tier: 2 },
  { a: "net", aGloss: "the internet", b: "etiquette", bGloss: "good manners", word: "netiquette", def: "polite behaviour online", cut: 3, tier: 2 },
  { a: "malicious", aGloss: "meant to harm", b: "software", bGloss: "computer programs", word: "malware", def: "harmful software", cut: 3, tier: 2 },
  { a: "cybernetic", aGloss: "machine-like", b: "organism", bGloss: "a living thing", word: "cyborg", def: "part human, part machine", cut: 3, tier: 2 },
  { a: "modulator", aGloss: "it changes signals", b: "demodulator", bGloss: "it changes them back", word: "modem", def: "a device that connects you online", cut: 3, tier: 2 },
  { a: "coder", aGloss: "it writes media", b: "decoder", bGloss: "it reads media", word: "codec", def: "software that encodes media", cut: 3, tier: 2 },
  { a: "camera", aGloss: "it takes pictures", b: "recorder", bGloss: "it records sound", word: "camcorder", def: "a video camera", cut: 3, tier: 2 },
  { a: "situation", aGloss: "a set-up", b: "comedy", bGloss: "something funny", word: "sitcom", def: "a funny TV series", cut: 3, tier: 2 },
  { a: "romantic", aGloss: "about love", b: "comedy", bGloss: "something funny", word: "romcom", def: "a funny love film", cut: 3, tier: 2 },
  { a: "drama", aGloss: "a serious story", b: "comedy", bGloss: "something funny", word: "dramedy", def: "a funny drama", cut: 3, tier: 2 },
  { a: "biographical", aGloss: "about a real life", b: "picture", bGloss: "a film", word: "biopic", def: "a film about a real person", cut: 3, tier: 2 },
  { a: "bombay", aGloss: "an Indian city", b: "hollywood", bGloss: "the film capital", word: "bollywood", def: "India's film industry", cut: 4, tier: 2 },
  { a: "costume", aGloss: "dress-up clothes", b: "play", bGloss: "pretend fun", word: "cosplay", def: "dressing up as a character", cut: 3, tier: 2 },
  { a: "information", aGloss: "facts and news", b: "entertainment", bGloss: "fun shows", word: "infotainment", def: "news made entertaining", cut: 4, tier: 2 },
  { a: "education", aGloss: "learning", b: "entertainment", bGloss: "fun shows", word: "edutainment", def: "learning made fun", cut: 3, tier: 2 },
  { a: "net", aGloss: "the internet", b: "citizen", bGloss: "a member of a place", word: "netizen", def: "a citizen of the internet", cut: 3, tier: 2 },
  { a: "britain", aGloss: "the UK", b: "exit", bGloss: "leaving", word: "brexit", def: "Britain leaving the EU", cut: 2, tier: 2 },
  { a: "free", aGloss: "costs nothing", b: "premium", bGloss: "the paid version", word: "freemium", def: "free to start, pay to upgrade", cut: 4, tier: 2 },
  { a: "photo", aGloss: "a picture", b: "bomb", bGloss: "to crash in", word: "photobomb", def: "ruining a photo by jumping in", cut: 5, tier: 2 },
  { a: "chill", aGloss: "relaxed", b: "relax", bGloss: "unwind", word: "chillax", def: "to relax completely", cut: 5, tier: 2 },
  { a: "labrador", aGloss: "a friendly dog", b: "poodle", bGloss: "a curly dog", word: "labradoodle", def: "a friendly crossbreed dog", cut: 4, tier: 2 },
  { a: "cocker", aGloss: "a spaniel", b: "poodle", bGloss: "a curly dog", word: "cockapoo", def: "a cuddly crossbreed dog", cut: 4, tier: 2 },
  // ---- tier 3: long, tricky blends ----
  { a: "documentary", aGloss: "a factual film", b: "drama", bGloss: "a staged story", word: "docudrama", def: "a drama based on fact", cut: 3, tier: 3 },
  { a: "mock", aGloss: "pretend, not real", b: "documentary", bGloss: "a factual film", word: "mockumentary", def: "a fake documentary", cut: 4, tier: 3 },
  { a: "animated", aGloss: "brought to life", b: "electronic", bGloss: "run by circuits", word: "animatronic", def: "a lifelike robot puppet", cut: 5, tier: 3 },
  { a: "television", aGloss: "TV", b: "marathon", bGloss: "a very long event", word: "telethon", def: "a long charity broadcast", cut: 4, tier: 3 },
  { a: "advertisement", aGloss: "a paid promotion", b: "editorial", bGloss: "magazine writing", word: "advertorial", def: "an ad disguised as an article", cut: 5, tier: 3 },
  { a: "fantastic", aGloss: "wonderful", b: "fabulous", bGloss: "marvellous", word: "fantabulous", def: "wonderfully fabulous", cut: 5, tier: 3 },
  { a: "information", aGloss: "facts and news", b: "commercial", bGloss: "a TV ad", word: "infomercial", def: "a long TV ad", cut: 4, tier: 3 },
  { a: "rock", aGloss: "loud guitar music", b: "documentary", bGloss: "a factual film", word: "rockumentary", def: "a film about rock music", cut: 4, tier: 3 },
  { a: "man", aGloss: "a male", b: "explain", bGloss: "to make clear", word: "mansplain", def: "to explain condescendingly", cut: 3, tier: 3 },
];

// Pick 10 blends for one game: 4 easy, 3 medium, 3 hard, shuffled with a seeded RNG.
export function pickBlends(rng) {
  const byTier = (t) => BLENDS.filter((b) => b.tier === t);
  const shuffled = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const picks = [
    ...shuffled(byTier(1)).slice(0, 4),
    ...shuffled(byTier(2)).slice(0, 3),
    ...shuffled(byTier(3)).slice(0, 3),
  ];
  // Keep difficulty rising overall but shuffle within: easy first, then mixed.
  return picks;
}

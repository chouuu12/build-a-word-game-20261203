// Letterforge — configuration: the three ingots, the clock, and the scoring.
// One small file, one clear job: every number the game balances on lives here.
export const CONFIG = {
  roundsPerGame: 3,
  secondsPerRound: 60,
  minWordLength: 3,
  hintCost: 25,
  masterworkBonus: 500,
  // A forged word is worth its length squared, times ten, times the heat combo.
  pointsPerLetterSquared: 10,
  comboStep: 0.2,
  comboCap: 2.0,
  // Grades on the final screen, by total score across all three rounds.
  grades: [
    { min: 9000, grade: 'S', title: 'Grand Master Smith' },
    { min: 6000, grade: 'A', title: 'Master Smith' },
    { min: 4000, grade: 'B', title: 'Journeyman Smith' },
    { min: 2200, grade: 'C', title: 'Apprentice Smith' },
    { min: 0, grade: 'D', title: 'First Day at the Forge' },
  ],
};

// The three ingots, in order. Each round melts one word down and the player
// forges every word they can from its letters before the metal cools.
export const INGOTS = [
  { word: 'PLANET', blurb: 'A small world, freshly cast. Warm up your hammer.' },
  { word: 'GARDEN', blurb: 'Six letters, five hidden anagrams. The metal runs hotter now.' },
  { word: 'STARDUST', blurb: 'Eight letters, one masterwork hiding inside. Strike while it glows.' },
];

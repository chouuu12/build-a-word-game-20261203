// Word Ascent — the climb rules and scoring.
// One job: decide whether a typed word is a legal next step, and price it.

import { START_WORD, RUNG_COUNT, SECONDS_PER_RUNG, isValidStep, isKnownWord } from './words.js';

/** The length a word must have on rung `rung` (rung 0 is the 3-letter start). */
export function rungLength(rung) {
  return START_WORD.length + rung;
}

/** The letter the next word must start with, given the trail so far. */
export function requiredLetter(trail) {
  const last = trail[trail.length - 1];
  return last[last.length - 1];
}

/** Why a word is rejected, or null when it is a legal step. */
export function rejectionReason(word, trail) {
  const upper = word.toUpperCase();
  const rung = trail.length; // trail holds the placed words; next rung index
  const needLength = rungLength(rung);
  const needLetter = requiredLetter(trail);
  if (upper.length === 0) return 'Type a word first.';
  if (upper.length !== needLength) {
    return `That step needs ${needLength} letters — “${upper}” has ${upper.length}.`;
  }
  if (!upper.startsWith(needLetter)) {
    return `That step must start with “${needLetter}” (the last letter of ${trail[trail.length - 1]}).`;
  }
  if (trail.includes(upper)) return `“${upper}” is already on the trail.`;
  if (!isKnownWord(upper)) return `“${upper}” is not in the wordbook. Try another.`;
  if (!isValidStep(upper, needLetter, needLength)) return `“${upper}” does not fit this step.`;
  return null;
}

/**
 * Points for a legal step: the word's length squared times ten, plus five
 * points per second left on the rope, plus a streak bonus that grows with
 * each unbroken step. A hint costs a flat 50 (see game.js).
 */
export function stepPoints(word, secondsLeft, streak) {
  const base = word.length * word.length * 10;
  const timeBonus = Math.max(0, Math.round(secondsLeft)) * 5;
  const streakBonus = streak * 25;
  return { base, timeBonus, streakBonus, total: base + timeBonus + streakBonus };
}

/** Grade for a finished climb, by final score. A perfect climb tops out near
 *  4,935 points (every step planted with the full rope left), so S sits just
 *  below that and a steady climb still earns it. */
export function gradeFor(score, reachedSummit) {
  if (!reachedSummit) return 'D';
  if (score >= 4400) return 'S';
  if (score >= 3800) return 'A';
  if (score >= 3000) return 'B';
  return 'C';
}

/** A fresh climb state. */
export function newClimb() {
  return {
    trail: [START_WORD],
    score: 0,
    streak: 0,
    bestStreak: 0,
    hintsLeft: 3,
    hintsUsed: 0,
    secondsLeft: SECONDS_PER_RUNG,
    timeBanked: 0,
    over: false,
    reachedSummit: false,
  };
}

export { RUNG_COUNT, SECONDS_PER_RUNG };

// The pure rules of SPLICE!: how a guess is scored and what a correct splice is worth.
// Nothing here touches the DOM, so the same rules run in the browser and in tests.

export const BASE_POINTS = 100;
export const MAX_TIME_BONUS = 50;
export const STREAK_BONUS = 10;
export const HINT_COST = 15;
export const ROUND_SECONDS = 30;

/**
 * Score one guess against the answer, letter by letter (Wordle-style, with proper
 * duplicate handling): "correct" is the right letter in the right place, "present"
 * is a letter of the answer in the wrong place, "absent" is not in the answer.
 * Returns one mark per letter: 'correct' | 'present' | 'absent'.
 */
export function scoreGuess(guess, answer) {
  const marks = new Array(guess.length).fill('absent');
  const left = [];
  for (let i = 0; i < answer.length; i += 1) {
    if (guess[i] === answer[i]) marks[i] = 'correct';
    else left.push(answer[i]);
  }
  for (let i = 0; i < guess.length; i += 1) {
    if (marks[i] === 'correct') continue;
    const at = left.indexOf(guess[i]);
    if (at !== -1) {
      marks[i] = 'present';
      left.splice(at, 1);
    }
  }
  return marks;
}

/**
 * Points for a correct splice: 100 base, up to +50 for answering fast, and
 * +10 for every round in the current streak (the streak counts the round just won).
 */
export function pointsFor(timeLeftSeconds, streakAfterWin) {
  const timeBonus = Math.round((MAX_TIME_BONUS * Math.max(0, timeLeftSeconds)) / ROUND_SECONDS);
  return BASE_POINTS + timeBonus + STREAK_BONUS * streakAfterWin;
}

/** The next unrevealed position of the answer a hint should uncover, or -1 when all are shown. */
export function nextHintPosition(answer, revealed) {
  for (let i = 0; i < answer.length; i += 1) {
    if (!revealed[i]) return i;
  }
  return -1;
}

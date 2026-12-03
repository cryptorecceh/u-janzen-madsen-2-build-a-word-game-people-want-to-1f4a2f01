// The game state machine: menu -> playing -> round over -> next round -> game over.
// It holds no DOM and no timers of its own; the browser loop calls tick() and the
// renderer reads the state. Every rule change goes through here.

import { dealRounds } from './words.js';
import { HINT_COST, nextHintPosition, pointsFor, ROUND_SECONDS, scoreGuess } from './splice.js';

export const TOTAL_ROUNDS = 10;
export const MAX_HEARTS = 3;

/** A fresh game: the how-to screen, ten rounds dealt from the seed, three hearts. */
export function createGame(seed = 1) {
  return {
    seed,
    screen: 'howto', // 'howto' | 'play' | 'end'
    rounds: dealRounds(seed),
    roundIndex: 0,
    score: 0,
    hearts: MAX_HEARTS,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    guessesMade: 0,
    // This round's working state:
    typed: [], // one slot per answer letter; '' means empty
    revealed: [], // true where a hint already uncovered the letter
    lastGuess: null, // { word, marks } of the latest wrong guess, for feedback
    feedback: '', // the one-line message under the tiles
    feedbackKind: '', // 'info' | 'good' | 'bad'
    roundOver: false, // true while the answer is shown before the next round
    timeLeft: ROUND_SECONDS,
    roundStartedAt: 0, // ms timestamp, set when the round begins
    muted: false,
    shotMode: false, // true while a screenshot scene is staged: the clock is frozen
  };
}

/** The round being played, or null on the how-to / end screens. */
export function currentRound(game) {
  return game.rounds[game.roundIndex] ?? null;
}

/** Begin (or restart) the game from the how-to screen. */
export function startGame(game) {
  game.screen = 'play';
  game.roundIndex = 0;
  game.score = 0;
  game.hearts = MAX_HEARTS;
  game.streak = 0;
  game.bestStreak = 0;
  game.solved = 0;
  game.guessesMade = 0;
  beginRound(game);
}

/** Set up a round's empty tiles and its 30-second clock. `now` is a ms timestamp. */
export function beginRound(game, now = Date.now()) {
  const round = currentRound(game);
  game.typed = new Array(round.answer.length).fill('');
  game.revealed = new Array(round.answer.length).fill(false);
  game.lastGuess = null;
  game.feedback = `Round ${game.roundIndex + 1} of ${TOTAL_ROUNDS} — find the shared seam, type the spliced word.`;
  game.feedbackKind = 'info';
  game.roundOver = false;
  game.timeLeft = ROUND_SECONDS;
  game.roundStartedAt = now;
}

/** Type one letter into the next empty, unrevealed slot. Returns false when full. */
export function typeLetter(game, letter) {
  if (game.screen !== 'play' || game.roundOver) return false;
  const ch = String(letter).toUpperCase();
  if (!/^[A-Z]$/.test(ch)) return false;
  for (let i = 0; i < game.typed.length; i += 1) {
    if (!game.revealed[i] && game.typed[i] === '') {
      game.typed[i] = ch;
      return true;
    }
  }
  return false;
}

/** Clear the last typed (not hint-revealed) letter. Returns false when nothing to clear. */
export function eraseLetter(game) {
  if (game.screen !== 'play' || game.roundOver) return false;
  for (let i = game.typed.length - 1; i >= 0; i -= 1) {
    if (!game.revealed[i] && game.typed[i] !== '') {
      game.typed[i] = '';
      return true;
    }
  }
  return false;
}

/** The typed word, or null when a slot is still empty. */
export function currentGuess(game) {
  if (game.typed.some((ch) => ch === '')) return null;
  return game.typed.join('');
}

/**
 * Submit the typed word. A correct splice scores points and ends the round;
 * a wrong one shows per-letter feedback and the streak resets. Returns
 * 'correct' | 'wrong' | 'incomplete'.
 */
export function submitGuess(game, now = Date.now()) {
  if (game.screen !== 'play' || game.roundOver) return 'incomplete';
  const guess = currentGuess(game);
  if (guess === null) {
    game.feedback = 'Type the whole word first — every slot needs a letter.';
    game.feedbackKind = 'bad';
    return 'incomplete';
  }
  const round = currentRound(game);
  game.guessesMade += 1;
  if (guess === round.answer) {
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    game.solved += 1;
    const points = pointsFor(secondsLeft(game, now), game.streak);
    game.score += points;
    game.feedback = `Spliced! ${round.a} + ${round.b} = ${round.answer} — +${points} points.`;
    game.feedbackKind = 'good';
    game.roundOver = true;
    return 'correct';
  }
  game.streak = 0;
  game.lastGuess = { word: guess, marks: scoreGuess(guess, round.answer) };
  // Clear the slots so the player can type a fresh guess; the coloured tiles below
  // keep showing how close the last guess was.
  game.typed = game.typed.map((ch, i) => (game.revealed[i] ? ch : ''));
  game.feedback = 'Not quite — the colours show how close that was. Try again.';
  game.feedbackKind = 'bad';
  return 'wrong';
}

/** Spend 15 points to uncover the next hidden letter. Returns false when nothing to reveal. */
export function useHint(game) {
  if (game.screen !== 'play' || game.roundOver) return false;
  const round = currentRound(game);
  const at = nextHintPosition(round.answer, game.revealed);
  if (at === -1) return false;
  game.score = Math.max(0, game.score - HINT_COST);
  game.revealed[at] = true;
  game.typed[at] = round.answer[at];
  game.feedback = `Hint: the letter at slot ${at + 1} is ${round.answer[at]} (−${HINT_COST} points).`;
  game.feedbackKind = 'info';
  return true;
}

/**
 * Give up on this round: the answer is shown and a heart is lost.
 * Returns the answer that was revealed.
 */
export function skipRound(game) {
  if (game.screen !== 'play' || game.roundOver) return null;
  const round = currentRound(game);
  game.hearts -= 1;
  game.streak = 0;
  game.feedback = `Skipped — the splice was ${round.answer}. One heart lost.`;
  game.feedbackKind = 'bad';
  game.roundOver = true;
  return round.answer;
}

/** Seconds left on this round's clock at `now` (never below 0). */
export function secondsLeft(game, now = Date.now()) {
  if (game.roundOver) return game.timeLeft;
  const elapsed = (now - game.roundStartedAt) / 1000;
  return Math.max(0, ROUND_SECONDS - elapsed);
}

/**
 * Advance the clock; when it hits zero the round times out (answer shown, heart lost).
 * Returns 'timeout' once when it fires, else null. Shot mode freezes the clock.
 */
export function tick(game, now = Date.now()) {
  if (game.screen !== 'play' || game.roundOver || game.shotMode) return null;
  game.timeLeft = secondsLeft(game, now);
  if (game.timeLeft <= 0) {
    const round = currentRound(game);
    game.hearts -= 1;
    game.streak = 0;
    game.feedback = `Time up — the splice was ${round.answer}. One heart lost.`;
    game.feedbackKind = 'bad';
    game.roundOver = true;
    return 'timeout';
  }
  return null;
}

/**
 * Move on after a round ends: next round, or the end screen when the hearts are gone
 * or the ten rounds are done. Returns the screen the game is on now.
 */
export function advance(game, now = Date.now()) {
  if (game.hearts <= 0 || game.roundIndex + 1 >= TOTAL_ROUNDS) {
    game.screen = 'end';
    return 'end';
  }
  game.roundIndex += 1;
  beginRound(game, now);
  return 'play';
}

/** Accuracy: rounds solved out of rounds played (a round counts once it is over). */
export function accuracy(game) {
  const played = game.roundIndex + (game.screen === 'end' ? 1 : 0);
  if (played === 0) return 0;
  return Math.round((100 * game.solved) / played);
}

// The renderer: turns the game state into DOM. It never changes the rules —
// it only shows them. Every screen is one <section> in index.html; renderAll
// picks the visible one and fills its tiles, HUD and feedback.

import { MAX_HEARTS, TOTAL_ROUNDS, accuracy, currentRound } from './state.js';
import { ROUND_SECONDS } from './splice.js';

const $ = (id) => document.getElementById(id);

/** One letter tile. `kind` is '' | 'seam' | 'correct' | 'present' | 'absent' | 'revealed'. */
function tile(letter, kind = '') {
  const span = document.createElement('span');
  span.className = `tile${kind ? ` ${kind}` : ''}`;
  span.textContent = letter;
  return span;
}

/** Fill a tile row with a word; the seam letters (from `seamStart`, `seamLength` long) glow amber. */
function fillWordRow(container, word, seamStart, seamLength) {
  container.replaceChildren();
  for (let i = 0; i < word.length; i += 1) {
    const inSeam = i >= seamStart && i < seamStart + seamLength;
    container.append(tile(word[i], inSeam ? 'seam' : ''));
  }
}

/** The HUD: round, score, hearts, streak, and the draining timer bar. */
export function renderHud(game) {
  $('hud-round').textContent = `${game.roundIndex + 1}/${TOTAL_ROUNDS}`;
  $('hud-score').textContent = String(game.score);
  $('hud-hearts').textContent = '♥'.repeat(game.hearts) + '♡'.repeat(MAX_HEARTS - game.hearts);
  $('hud-streak').textContent = game.streak === 0 ? '—' : `x${game.streak}`;
  const seconds = Math.ceil(game.timeLeft);
  $('timer-text').textContent = `${seconds}s`;
  const fill = $('timer-fill');
  fill.style.width = `${(100 * game.timeLeft) / ROUND_SECONDS}%`;
  fill.classList.toggle('low', game.timeLeft <= 10);
}

/** The two words of this round, with their shared seam glowing amber. */
export function renderPair(game) {
  const round = currentRound(game);
  if (round === null) return;
  fillWordRow($('pair-a'), round.a, round.a.length - round.overlap, round.overlap);
  fillWordRow($('pair-b'), round.b, 0, round.overlap);
}

/** The answer slots: hint-revealed letters locked in, typed letters shown, the rest empty. */
export function renderSlots(game) {
  const slots = $('slots');
  slots.replaceChildren();
  for (let i = 0; i < game.typed.length; i += 1) {
    const letter = game.typed[i];
    slots.append(tile(letter === '' ? ' ' : letter, game.revealed[i] ? 'revealed' : letter === '' ? 'empty' : ''));
  }
  slots.classList.toggle('shake', game.feedbackKind === 'bad' && game.lastGuess !== null);
}

/** The one-line feedback under the tiles, plus the last wrong guess in coloured tiles. */
export function renderFeedback(game) {
  const line = $('feedback');
  line.textContent = game.feedback;
  line.className = `feedback ${game.feedbackKind}`;
  const row = $('last-guess');
  row.replaceChildren();
  if (game.lastGuess !== null) {
    const label = document.createElement('span');
    label.className = 'guess-label';
    label.textContent = 'Last guess:';
    row.append(label);
    for (let i = 0; i < game.lastGuess.word.length; i += 1) {
      row.append(tile(game.lastGuess.word[i], game.lastGuess.marks[i]));
    }
  }
}

/** The end screen: final score and the game's stats. */
export function renderEnd(game) {
  $('end-title').textContent = game.hearts <= 0 ? 'Out of hearts!' : 'All 10 rounds done!';
  $('end-score').textContent = String(game.score);
  $('end-solved').textContent = `${game.solved}/${TOTAL_ROUNDS}`;
  $('end-streak').textContent = `x${game.bestStreak}`;
  $('end-accuracy').textContent = `${accuracy(game)}%`;
  $('end-guesses').textContent = String(game.guessesMade);
}

/** Show the section for the game's screen and render everything in it. */
export function renderAll(game) {
  $('screen-howto').classList.toggle('hidden', game.screen !== 'howto');
  $('screen-play').classList.toggle('hidden', game.screen !== 'play');
  $('screen-end').classList.toggle('hidden', game.screen !== 'end');
  $('btn-sound').textContent = game.muted ? 'Sound: off' : 'Sound: on';
  if (game.screen === 'play') {
    renderHud(game);
    renderPair(game);
    renderSlots(game);
    renderFeedback(game);
  } else if (game.screen === 'end') {
    renderEnd(game);
  }
}

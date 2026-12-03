// The screenshot scenes behind ?shot=howto|play|end&seed=1.
// Each scene plays the REAL rules forward from a fresh game — the same submitGuess,
// useHint and advance the player uses — so the frame is what a real game looks like
// and the same seed always gives the same frame. The clock is frozen while staging.

import { advance, beginRound, currentRound, skipRound, startGame, submitGuess, typeLetter } from './state.js';

/** Type a whole word into the current round's slots. */
function typeWord(game, word) {
  for (const ch of word) typeLetter(game, ch);
}

/** A wrong guess that is one letter off the answer, so the feedback tiles show colours. */
function nearMiss(answer) {
  const last = answer[answer.length - 1];
  const swap = last === 'T' ? 'S' : 'T';
  return answer.slice(0, -1) + swap;
}

/**
 * Set the game to the named scene and return the screen to show.
 * howto: the rules screen. play: round 3 in progress, after two solved rounds and
 * one wrong guess. end: the final screen after all ten rounds.
 */
export function stageShot(name, game) {
  game.shotMode = true;
  // howto shows the rules screen of a fresh game — never start it.
  if (name !== 'play' && name !== 'end') return 'howto';
  startGame(game);

  // Rounds 1 and 2: solved cleanly, through the real submit path.
  for (let round = 0; round < 2; round += 1) {
    typeWord(game, currentRound(game).answer);
    submitGuess(game);
    advance(game);
  }

  if (name === 'play') {
    // Round 3: one wrong guess (coloured feedback tiles), then the first three
    // letters of the answer typed — a round in progress with the player's word.
    const answer = currentRound(game).answer;
    typeWord(game, nearMiss(answer));
    submitGuess(game);
    game.typed = new Array(answer.length).fill('');
    for (let i = 0; i < 3; i += 1) typeLetter(game, answer[i]);
    game.timeLeft = 21;
    return 'play';
  }

  // End: finish the game. Rounds 3-5 solved, round 6 skipped, rounds 7-10 solved.
  for (let round = 2; round < 10; round += 1) {
    if (round === 5) {
      skipRound(game);
    } else {
      typeWord(game, currentRound(game).answer);
      submitGuess(game);
    }
    if (advance(game) === 'end') break;
  }
  // The skipped round cost a heart; the game still ends on the end screen.
  if (game.screen === 'play') {
    beginRound(game);
    game.screen = 'end';
  }
  return 'end';
}

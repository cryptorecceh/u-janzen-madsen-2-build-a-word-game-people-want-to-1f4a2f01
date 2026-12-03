// Input: keyboard and mouse for SPLICE!. Every action goes through the state machine
// and then re-renders; sounds are the only side effect here.

import { advance, eraseLetter, skipRound, startGame, submitGuess, tick, typeLetter, useHint } from './state.js';
import { renderAll, renderHud } from './render.js';
import { playClick, playCorrect, playWin, playWrong } from './sound.js';

/** After a round ends, wait this long (ms) before moving on, so the player reads the feedback. */
const ADVANCE_DELAY_MS = 1200;

/** Wire every button and key to the game. `game` is the state; `rerender` is renderAll. */
export function wireInput(game) {
  const afterAction = () => renderAll(game);

  // Move to the next round (or the end screen) after the feedback has been read.
  const scheduleAdvance = () => {
    window.setTimeout(() => {
      if (game.screen !== 'play') return;
      const screen = advance(game);
      if (screen === 'end') playWin(game.muted);
      renderAll(game);
    }, ADVANCE_DELAY_MS);
  };

  const submit = () => {
    const result = submitGuess(game);
    if (result === 'correct') {
      playCorrect(game.muted);
      renderAll(game);
      scheduleAdvance();
    } else if (result === 'wrong') {
      playWrong(game.muted);
      renderAll(game);
    } else {
      renderAll(game);
    }
  };

  const skip = () => {
    if (skipRound(game) !== null) {
      playWrong(game.muted);
      renderAll(game);
      scheduleAdvance();
    }
  };

  const hint = () => {
    if (useHint(game)) {
      playClick(game.muted);
      renderAll(game);
    }
  };

  const toggleSound = () => {
    game.muted = !game.muted;
    if (!game.muted) playClick(false);
    renderAll(game);
  };

  const start = () => {
    playClick(game.muted);
    startGame(game);
    renderAll(game);
  };

  const restart = () => {
    playClick(game.muted);
    startGame(game);
    renderAll(game);
  };

  document.getElementById('btn-start').addEventListener('click', start);
  document.getElementById('btn-again').addEventListener('click', restart);
  document.getElementById('btn-hint').addEventListener('click', hint);
  document.getElementById('btn-skip').addEventListener('click', skip);
  document.getElementById('btn-sound').addEventListener('click', toggleSound);

  document.addEventListener('keydown', (event) => {
    if (game.screen === 'howto' && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      start();
      return;
    }
    if (game.screen === 'end' && (event.key === 'Enter' || event.key === 'r' || event.key === 'R')) {
      event.preventDefault();
      restart();
      return;
    }
    if (game.screen !== 'play') return;
    if (event.key === 'Enter') {
      event.preventDefault();
      submit();
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      if (eraseLetter(game)) {
        playClick(game.muted);
        afterAction();
      }
    } else if (event.altKey && (event.key === 'h' || event.key === 'H')) {
      // Alt+H: a hint. Plain H types the letter H — it must never hint mid-word.
      event.preventDefault();
      hint();
    } else if (event.altKey && (event.key === 's' || event.key === 'S')) {
      // Alt+S: skip the round. Plain S types the letter S.
      event.preventDefault();
      skip();
    } else if (event.altKey && (event.key === 'm' || event.key === 'M')) {
      event.preventDefault();
      toggleSound();
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      if (typeLetter(game, event.key)) {
        playClick(game.muted);
        afterAction();
      }
    }
  });

  // The clock: every animation frame, advance it and repaint the timer bar only.
  // Timeouts are handled here too, through the same state machine.
  const loop = () => {
    if (game.screen === 'play') {
      if (tick(game) === 'timeout') {
        playWrong(game.muted);
        renderAll(game);
        scheduleAdvance();
      } else {
        renderHud(game);
      }
    }
    window.requestAnimationFrame(loop);
  };
  window.requestAnimationFrame(loop);
}

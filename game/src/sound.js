// Tiny sounds for SPLICE!, made with the Web Audio API — no audio files, no network.
// The context is created on the first user gesture, so the game stays silent until played.

let audio = null;

/** The shared AudioContext, created lazily on first use. Null when audio is unavailable. */
function context() {
  if (audio === null) {
    try {
      const Ctor = window.AudioContext ?? window.webkitAudioContext;
      audio = Ctor ? new Ctor() : null;
    } catch {
      audio = null;
    }
  }
  if (audio !== null && audio.state === 'suspended') void audio.resume();
  return audio;
}

/** One beep: a sine note at `freq` Hz for `seconds`, starting `delay` seconds from now. */
function beep(freq, seconds, delay = 0, type = 'sine', volume = 0.12) {
  const ctx = context();
  if (ctx === null) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const start = ctx.currentTime + delay;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.05);
}

/** A short click for buttons and typed letters. */
export function playClick(muted) {
  if (muted) return;
  beep(660, 0.06, 0, 'triangle', 0.06);
}

/** Two rising notes: a splice was found. */
export function playCorrect(muted) {
  if (muted) return;
  beep(659.25, 0.12, 0);
  beep(880, 0.22, 0.1);
}

/** A low buzz: a wrong guess. */
export function playWrong(muted) {
  if (muted) return;
  beep(140, 0.18, 0, 'sawtooth', 0.07);
}

/** A small arpeggio for the end of a game. */
export function playWin(muted) {
  if (muted) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => beep(freq, 0.2, i * 0.11));
}

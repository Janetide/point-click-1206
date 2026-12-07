// main.js: boot the game and run the loop. One frame at a time:
// advance the clock, walk Mara, type the dialogue, paint everything.

import { CANVAS_WIDTH, CANVAS_HEIGHT, DIALOGUE_CHARS_PER_SECOND } from './config.js';
import { freshState, nextDialogue, hasItem } from './state.js';
import { paint } from './render.js';
import { updateWalk } from './walk.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { LINES, playLines } from './dialogue.js';
import { playBell, playStep } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const state = freshState();
// The test harness and the screenshot driver read the live state here.
window.__game = state;
window.__advanceDialogue = () => {
  if (state.dialogue) {
    if (state.dialogue.shown < state.dialogue.text.length) state.dialogue.shown = state.dialogue.text.length;
    else nextDialogue(state);
  }
};

attachInput(canvas, state);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  applyShot(state, shot);
} else {
  playLines(state, LINES.intro);
}

let last = performance.now();
let lastStepSound = 0;
let bellPlayed = false;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;

  // The ship closes on the rocks while the lamp is dark.
  if (!state.flags.lampLit && !state.flags.won) {
    state.shipDistance = Math.max(0, state.shipDistance - dt * 0.55);
  }
  // Lightning on the cliff, every few seconds.
  if (state.scene === 'cliff') {
    state.nextFlashIn -= dt;
    if (state.nextFlashIn <= 0) {
      state.flash = 0.5;
      state.nextFlashIn = 5 + Math.random() * 5;
    }
  }
  if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 2);

  updateWalk(state, dt);
  if (state.mara.moving && state.time - lastStepSound > 0.32) {
    lastStepSound = state.time;
    playStep();
  }

  // Typewriter dialogue.
  if (state.dialogue && state.dialogue.shown < state.dialogue.text.length) {
    state.dialogue.shown = Math.min(
      state.dialogue.text.length,
      state.dialogue.shown + DIALOGUE_CHARS_PER_SECOND * dt,
    );
  }

  // The bell tolls once when the lamp is lit.
  if (state.flags.lampLit && !bellPlayed) {
    bellPlayed = true;
    playBell();
  }

  paint(ctx, state);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// input.js: mouse and keyboard. The cursor says what answers back:
// a pointer and a label over a hotspot, a hand over an inventory item,
// a plain arrow over empty floor.

import { CANVAS_HEIGHT, SCENE_HEIGHT, INVENTORY_Y, INVENTORY_HEIGHT } from './config.js';
import { hotspotAt } from './scenes.js';
import { orderWalk } from './walk.js';
import { nextDialogue } from './state.js';
import { playClick, startAmbience } from './audio.js';

export function attachInput(canvas, state) {
  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const pos = toGameCoords(event);
    state.mouse = pos;
    if (pos.y < SCENE_HEIGHT) {
      state.hovered = hotspotAt(state, pos.x, pos.y);
      canvas.style.cursor = state.hovered ? 'pointer' : 'default';
    } else if (pos.y >= INVENTORY_Y && pos.y <= INVENTORY_Y + INVENTORY_HEIGHT) {
      state.hovered = null;
      canvas.style.cursor = 'pointer';
    } else {
      state.hovered = null;
      canvas.style.cursor = 'default';
    }
  });

  canvas.addEventListener('click', (event) => {
    startAmbience();
    const pos = toGameCoords(event);
    // Clicking anywhere advances the dialogue first.
    if (state.dialogue) {
      if (state.dialogue.shown < state.dialogue.text.length) {
        state.dialogue.shown = state.dialogue.text.length;
      } else {
        nextDialogue(state);
      }
      return;
    }
    if (pos.y >= INVENTORY_Y && pos.y <= INVENTORY_Y + INVENTORY_HEIGHT) {
      clickInventory(state, pos.x);
      return;
    }
    if (pos.y >= SCENE_HEIGHT) return;
    const spot = hotspotAt(state, pos.x, pos.y);
    if (spot) {
      playClick();
      orderWalk(state, pos.x, pos.y, spot);
    } else {
      // Empty floor: walk there, nothing else.
      orderWalk(state, pos.x, pos.y, null);
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (state.dialogue) nextDialogue(state);
      else state.selectedItem = null;
    }
    if (event.key >= '1' && event.key <= '6') {
      const index = Number(event.key) - 1;
      const id = state.inventory[index];
      if (id) state.selectedItem = state.selectedItem === id ? null : id;
    }
  });
}

function clickInventory(state, x) {
  const startX = 150;
  const slotSize = 46;
  const gap = 10;
  for (let i = 0; i < 6; i += 1) {
    const slotX = startX + i * (slotSize + gap);
    if (x >= slotX && x <= slotX + slotSize) {
      const id = state.inventory[i];
      if (!id) return;
      state.selectedItem = state.selectedItem === id ? null : id;
      playClick();
      return;
    }
  }
}

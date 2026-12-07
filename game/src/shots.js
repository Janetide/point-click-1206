// shots.js: the four screenshot scenes behind ?shot=start|play|puzzle|end.
// Each one sets the exact state a real play-through reaches, then the
// game paints one frame of it — so every screenshot is a real render of
// the game's own code, never staged in an editor.

import { SCENES, addItem, replaceItem } from './state.js';
import { LINES, playLines } from './dialogue.js';

export function applyShot(state, shot) {
  const f = state.flags;
  // Screenshots show the whole line at once, not mid-typewriter.
  const finishDialogue = () => {
    if (state.dialogue) state.dialogue.shown = state.dialogue.text.length;
  };
  if (shot === 'start') {
    // The cottage at the start: Mara by the door, Tomas asleep, the note
    // and the matches in the satchel, the opening line on screen.
    state.scene = SCENES.COTTAGE;
    state.mara.x = 300; state.mara.y = 540; state.mara.tx = 300; state.mara.ty = 540;
    state.mara.face = 1;
    playLines(state, LINES.intro);
  } else if (shot === 'play') {
    // Mid-game on the cliff: the oil can is in hand, the ship is closing,
    // Mara is walking toward the drum.
    state.scene = SCENES.CLIFF;
    f.oilCanTaken = true;
    f.ragTaken = true;
    addItem(state, 'oil_can');
    addItem(state, 'rag');
    state.mara.x = 620; state.mara.y = 540; state.mara.tx = 1060; state.mara.ty = 540;
    state.mara.moving = true;
    state.mara.face = 1;
    state.shipDistance = 55;
    playLines(state, LINES.cliffShip);
  } else if (shot === 'puzzle') {
    // The lamp room: key used, lens wiped, oil poured, match in hand.
    state.scene = SCENES.LAMP;
    f.curtainOpened = true;
    f.spectaclesFound = true;
    f.spectaclesGiven = true;
    f.keyGiven = true;
    f.oilCanTaken = true;
    f.oilCanFilled = true;
    f.ragTaken = true;
    f.lampUnlocked = true;
    f.lensCleaned = true;
    f.oilPoured = true;
    state.inventory = ['matches', 'note', 'oil_can', 'brass_key'];
    state.mara.x = 430; state.mara.y = 570; state.mara.tx = 430; state.mara.ty = 570;
    state.mara.face = 1;
    playLines(state, LINES.oilPoured);
  } else if (shot === 'end') {
    // The win: the lamp burns, the beam sweeps, the ship turns away.
    state.scene = SCENES.LAMP;
    f.curtainOpened = true;
    f.spectaclesFound = true;
    f.spectaclesGiven = true;
    f.keyGiven = true;
    f.oilCanTaken = true;
    f.oilCanFilled = true;
    f.ragTaken = true;
    f.lampUnlocked = true;
    f.lensCleaned = true;
    f.oilPoured = true;
    f.lampLit = true;
    f.crankTurned = true;
    f.won = true;
    state.inventory = ['matches', 'note', 'oil_can', 'brass_key'];
    state.mara.x = 980; state.mara.y = 560; state.mara.tx = 980; state.mara.ty = 560;
    state.mara.face = -1;
    playLines(state, LINES.crankDone);
  }
  finishDialogue();
}

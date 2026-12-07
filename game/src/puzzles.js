// puzzles.js: what happens when Mara uses a hotspot — with her hands, or
// with a selected inventory item. Puzzles are solved from the story, not
// by combining everything with everything: each wrong use gets a real
// answer, each right one moves the night forward.

import { SCENES, addItem, removeItem, replaceItem, hasItem, showToast } from './state.js';
import { LINES, playLines, talkToTomas } from './dialogue.js';

function useItemOn(state, itemId, spotId) {
  const f = state.flags;
  // The lens only takes the rag; the reservoir only takes the full can.
  if (spotId === 'lens') {
    if (itemId === 'rag' && !f.lensCleaned) {
      f.lensCleaned = true;
      removeItem(state, 'rag');
      playLines(state, LINES.lensCleaned);
      return true;
    }
    if (itemId === 'matches' && !f.oilPoured) {
      playLines(state, LINES.useMatchesOnLens);
      return true;
    }
    playLines(state, LINES.wrongItem);
    return true;
  }
  if (spotId === 'reservoir') {
    if (itemId === 'oil_can_full' && f.lensCleaned && !f.oilPoured) {
      f.oilPoured = true;
      replaceItem(state, 'oil_can_full', 'oil_can');
      playLines(state, LINES.oilPoured);
      return true;
    }
    if (itemId === 'oil_can_full' && !f.lensCleaned) {
      playLines(state, [['Mara', 'The lens is black with soot. Oil now would only choke the light.']]);
      return true;
    }
    if (itemId === 'matches' && f.oilPoured && !f.lampLit) {
      f.lampLit = true;
      playLines(state, LINES.lampLit);
      return true;
    }
    playLines(state, LINES.wrongItem);
    return true;
  }
  if (spotId === 'drum') {
    if (itemId === 'oil_can' && !f.oilCanFilled) {
      f.oilCanFilled = true;
      replaceItem(state, 'oil_can', 'oil_can_full');
      playLines(state, LINES.drumFilled);
      return true;
    }
    playLines(state, LINES.wrongItem);
    return true;
  }
  if (spotId === 'tomas' && itemId === 'spectacles') {
    f.spectaclesGiven = true;
    f.keyGiven = true;
    removeItem(state, 'spectacles');
    addItem(state, 'brass_key');
    playLines(state, LINES.tomasSpectacles);
    return true;
  }
  playLines(state, LINES.wrongItem);
  return true;
}

/** Run a hotspot's action. Returns nothing; mutates state. */
export function useHotspot(state, spot) {
  const f = state.flags;
  const selected = state.selectedItem;
  if (selected) {
    state.selectedItem = null;
    useItemOn(state, selected, spot.id);
    return;
  }

  switch (spot.action) {
    case 'exit_cliff':
      state.scene = SCENES.CLIFF;
      state.mara.x = 170; state.mara.y = 520; state.mara.tx = 170; state.mara.ty = 520;
      break;
    case 'exit_cottage':
      state.scene = SCENES.COTTAGE;
      state.mara.x = 170; state.mara.y = 500; state.mara.tx = 170; state.mara.ty = 500;
      break;
    case 'examine_fireplace':
      playLines(state, LINES.examineFireplace);
      break;
    case 'pet_cat':
      if (!f.catPetted) {
        f.catPetted = true;
        playLines(state, LINES.catPet);
      } else {
        playLines(state, LINES.catAgain);
      }
      break;
    case 'window_curtain':
      if (!f.curtainOpened) {
        f.curtainOpened = true;
        playLines(state, LINES.curtainClosed);
      } else if (!f.spectaclesFound) {
        playLines(state, [['Mara', 'The spectacles are right there, on the sill.']]);
      } else {
        playLines(state, LINES.examineWindow);
      }
      break;
    case 'take_spectacles':
      f.spectaclesFound = true;
      addItem(state, 'spectacles');
      playLines(state, LINES.spectaclesFound);
      break;
    case 'take_rag':
      f.ragTaken = true;
      addItem(state, 'rag');
      playLines(state, LINES.ragTaken);
      showToast(state, 'Took the rag.');
      break;
    case 'take_oil_can':
      f.oilCanTaken = true;
      addItem(state, 'oil_can');
      playLines(state, LINES.oilCanTaken);
      showToast(state, 'Took the oil can.');
      break;
    case 'talk_tomas':
      playLines(state, talkToTomas(state));
      break;
    case 'stairs':
      if (f.lampUnlocked) {
        state.scene = SCENES.LAMP;
        state.mara.x = 1180; state.mara.y = 540; state.mara.tx = 1180; state.mara.ty = 540;
      } else if (hasItem(state, 'brass_key')) {
        f.lampUnlocked = true;
        playLines(state, LINES.lampUnlocked);
      } else {
        playLines(state, LINES.lampLocked);
      }
      break;
    case 'examine_gull':
      playLines(state, [['Mara', 'A gull, hunched against the wind. Even the birds are waiting for the light.']]);
      break;
    case 'examine_ship':
      playLines(state, LINES.cliffShip);
      break;
    case 'fill_oil':
      if (!f.oilCanTaken) {
        playLines(state, LINES.drumEmpty);
      } else if (!f.oilCanFilled) {
        f.oilCanFilled = true;
        replaceItem(state, 'oil_can', 'oil_can_full');
        playLines(state, LINES.drumFilled);
      } else {
        playLines(state, [['Mara', 'The can is already full.']]);
      }
      break;
    case 'lens':
      if (!f.lensCleaned) playLines(state, LINES.lensSooty);
      else if (!f.oilPoured) playLines(state, [['Mara', 'Clean glass, dry reservoir. She needs oil.']]);
      else if (!f.lampLit) playLines(state, [['Mara', 'Oil in, glass clean. One match will do it.']]);
      else playLines(state, [['Mara', 'The lens burns bright. Now the crank — swing the beam over the sea.']]);
      break;
    case 'reservoir':
      if (!f.oilPoured) playLines(state, LINES.reservoirEmpty);
      else if (!f.lampLit) playLines(state, [['Mara', 'Full of oil. A match, then.']]);
      else playLines(state, [['Mara', 'The reservoir feeds the flame. She will burn all night.']]);
      break;
    case 'crank':
      if (!f.lampLit) {
        playLines(state, [['Mara', 'The crank is stiff. No point turning a dark lens.']]);
      } else if (!f.crankTurned) {
        f.crankTurned = true;
        f.won = true;
        playLines(state, LINES.crankDone);
      } else {
        playLines(state, [['Mara', 'The beam sweeps the sea, steady as a heartbeat.']]);
      }
      break;
    case 'examine_lamp_window':
      playLines(state, [['Mara', 'Rain hammers the glass. Below, the sea is black — except for one small light, coming closer.']]);
      break;
    default:
      playLines(state, LINES.wrongItem);
      break;
  }
}

/** Win state: the lamp burns, the crank turned, the ship turns away. */
export function isWon(state) {
  return state.flags.won;
}

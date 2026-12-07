// scenes.js: what is in each scene — hotspots, exits and the floor band
// Mara walks on. A hotspot is data only; puzzles.js decides what using
// one does. `walkTo` is where Mara stops before the action runs.

import { SCENES } from './state.js';

export const WALK_BAND = { minY: 470, maxY: 600 };

// A hotspot: id, label shown on hover, rect (scene coordinates), the spot
// Mara walks to, and the action id puzzles.js handles.
function hotspot(id, label, x, y, w, h, walkTo, action) {
  return { id, label, x, y, w, h, walkTo, action };
}

export const SCENE_DEFS = {
  [SCENES.COTTAGE]: {
    name: 'The cottage',
    walkBand: WALK_BAND,
    hotspots: [
      hotspot('door', 'Out to the cliff', 28, 170, 110, 260, { x: 120, y: 500 }, 'exit_cliff'),
      hotspot('fireplace', 'The fireplace', 180, 300, 150, 240, { x: 260, y: 500 }, 'examine_fireplace'),
      hotspot('cat', 'Mackerel the cat', 340, 520, 110, 60, { x: 400, y: 540 }, 'pet_cat'),
      hotspot('window', 'The window', 430, 130, 190, 180, { x: 520, y: 500 }, 'window_curtain'),
      hotspot('spectacles', "Tomas's spectacles", 470, 250, 90, 40, { x: 520, y: 500 }, 'take_spectacles'),
      hotspot('table', 'The table', 640, 400, 190, 110, { x: 730, y: 540 }, 'take_rag'),
      hotspot('cupboard', 'The cupboard', 880, 210, 130, 210, { x: 940, y: 500 }, 'take_oil_can'),
      hotspot('tomas', 'Old Tomas', 1020, 330, 170, 230, { x: 1080, y: 540 }, 'talk_tomas'),
      hotspot('stairs', 'Stairs to the lamp room', 1140, 90, 120, 240, { x: 1180, y: 500 }, 'stairs'),
    ],
  },
  [SCENES.CLIFF]: {
    name: 'The cliff path',
    walkBand: WALK_BAND,
    hotspots: [
      hotspot('tower_door', 'Back inside', 90, 300, 130, 230, { x: 170, y: 520 }, 'exit_cottage'),
      hotspot('gull', 'The gull', 430, 380, 90, 90, { x: 480, y: 540 }, 'examine_gull'),
      hotspot('ship', 'The ship', 660, 390, 320, 70, { x: 820, y: 540 }, 'examine_ship'),
      hotspot('drum', 'The oil drum', 1010, 370, 120, 160, { x: 1060, y: 540 }, 'fill_oil'),
    ],
  },
  [SCENES.LAMP]: {
    name: 'The lamp room',
    walkBand: WALK_BAND,
    hotspots: [
      hotspot('lamp_window', 'The storm window', 70, 110, 220, 260, { x: 180, y: 540 }, 'examine_lamp_window'),
      hotspot('lens', 'The great lens', 470, 110, 330, 360, { x: 640, y: 540 }, 'lens'),
      hotspot('reservoir', 'The oil reservoir', 500, 470, 270, 90, { x: 640, y: 560 }, 'reservoir'),
      hotspot('crank', 'The crank', 920, 300, 130, 190, { x: 980, y: 540 }, 'crank'),
      hotspot('lamp_door', 'Down to the cottage', 1150, 300, 110, 250, { x: 1180, y: 540 }, 'exit_cottage'),
    ],
  },
};

/** Hotspots currently visible in a scene, given the state (taken items hide). */
export function visibleHotspots(state) {
  const defs = SCENE_DEFS[state.scene].hotspots;
  return defs.filter((spot) => {
    if (spot.id === 'spectacles') return state.flags.curtainOpened && !state.flags.spectaclesFound;
    if (spot.id === 'table') return !state.flags.ragTaken;
    if (spot.id === 'cupboard') return !state.flags.oilCanTaken;
    if (spot.id === 'window') return true;
    return true;
  });
}

export function hotspotAt(state, x, y) {
  const spots = visibleHotspots(state);
  for (let i = spots.length - 1; i >= 0; i -= 1) {
    const s = spots[i];
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s;
  }
  return null;
}

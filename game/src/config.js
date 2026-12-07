// The Last Light — a point and click adventure.
// config.js: the one place for canvas size, speeds, palette and timings.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;

// Layout: the painted scene fills the top, the dialogue bar sits under it,
// and the inventory strip runs along the very bottom.
export const SCENE_HEIGHT = 640;
export const DIALOGUE_Y = 648;
export const DIALOGUE_HEIGHT = 84;
export const INVENTORY_Y = 740;
export const INVENTORY_HEIGHT = 60;

export const WALK_SPEED = 260; // pixels per second
export const ARRIVE_DISTANCE = 6;

export const PALETTE = {
  nightSkyTop: '#0d1b2e',
  nightSkyBottom: '#274b63',
  seaDark: '#0a2436',
  seaLight: '#2e6b84',
  stormCloud: '#1a2f42',
  lightning: '#cfe8ff',
  cottageWall: '#5a3d28',
  cottageWallDark: '#3e2a1b',
  cottageFloor: '#2e2016',
  fireGlow: '#ff9a3c',
  fireCore: '#ffd27a',
  lampBrass: '#c9973f',
  lampGlass: '#bfe3ea',
  beam: 'rgba(255, 244, 190, 0.55)',
  parchment: '#efe3c2',
  ink: '#241a10',
  amber: '#e8a33d',
  redScarf: '#b3362b',
  coat: '#2c3a4a',
  skin: '#e8b98a',
  hair: '#3a2417',
};

export const DIALOGUE_CHARS_PER_SECOND = 34;
export const HOTSPOT_PULSE_SECONDS = 1.6;

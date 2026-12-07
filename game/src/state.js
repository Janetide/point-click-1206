// state.js: the whole game state in one place — scene, flags, inventory,
// dialogue, and the walking order. Nothing here draws or listens.

export const SCENES = {
  COTTAGE: 'cottage',
  CLIFF: 'cliff',
  LAMP: 'lamp',
};

export const ITEMS = {
  MATCHES: { id: 'matches', name: 'Matches', blurb: 'A box of matches, half used.' },
  NOTE: { id: 'note', name: "Tomas's note", blurb: '"Lamp dark. Ship coming. — T."' },
  OIL_CAN: { id: 'oil_can', name: 'Oil can', blurb: 'An empty oil can.' },
  OIL_CAN_FULL: { id: 'oil_can_full', name: 'Oil can (full)', blurb: 'Heavy with lamp oil.' },
  SPECTACLES: { id: 'spectacles', name: 'Spectacles', blurb: "Tomas's spectacles, one lens cracked." },
  BRASS_KEY: { id: 'brass_key', name: 'Brass key', blurb: 'The key to the lamp room.' },
  RAG: { id: 'rag', name: 'Rag', blurb: 'A clean rag, good for soot.' },
};

export function freshState() {
  return {
    scene: SCENES.COTTAGE,
    // Where Mara stands in the current scene, and where she is walking to.
    mara: { x: 640, y: 470, tx: 640, ty: 470, moving: false, face: -1, step: 0 },
    // An action queued to run when Mara arrives at her target.
    pendingAction: null,
    // Story flags. Tomas remembers what you did.
    flags: {
      curtainOpened: false,
      spectaclesFound: false,
      spectaclesGiven: false,
      catPetted: false,
      keyGiven: false,
      oilCanTaken: false,
      oilCanFilled: false,
      ragTaken: false,
      lampUnlocked: false,
      lensCleaned: false,
      oilPoured: false,
      lampLit: false,
      crankTurned: false,
      won: false,
    },
    inventory: [ITEMS.MATCHES.id, ITEMS.NOTE.id],
    selectedItem: null,
    dialogue: null, // { speaker, text, shown } or null
    dialogueQueue: [],
    // Which hotspot the mouse is over, for the cursor and the label.
    hovered: null,
    // Seconds since the game started (drives flicker, waves, smoke).
    time: 0,
    // Lightning flash timer for the cliff scene.
    flash: 0,
    nextFlashIn: 6,
    // Ship distance off the rocks, in abstract units; it closes while the lamp is dark.
    shipDistance: 100,
    // One-shot toast line shown above the inventory ("Took the oil can.").
    toast: null,
    toastUntil: 0,
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((entry) => entry !== id);
}

export function replaceItem(state, fromId, toId) {
  state.inventory = state.inventory.map((entry) => (entry === fromId ? toId : entry));
}

export function itemOf(state, id) {
  return ITEMS[id.toUpperCase()] || null;
}

export function say(state, speaker, text) {
  state.dialogueQueue.push({ speaker, text, shown: 0 });
  if (!state.dialogue) nextDialogue(state);
}

export function nextDialogue(state) {
  state.dialogue = state.dialogueQueue.shift() || null;
}

export function showToast(state, text) {
  state.toast = text;
  state.toastUntil = state.time + 2.5;
}

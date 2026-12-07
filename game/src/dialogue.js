// dialogue.js: every spoken line, and what Tomas remembers.
// Tomas's lines change with what Mara has already done — he is an NPC
// with a memory, not a vending machine.

import { say } from './state.js';

export const LINES = {
  intro: [
    ['Mara', 'The lamp is dark. The storm is up, and a ship is out there somewhere.'],
    ['Mara', 'Tomas is asleep by the fire. I have to relight the great lamp — tonight.'],
  ],
  tomasAsleep: [
    ['Tomas', 'Mmm? ... The lamp? Aye, the lamp is dark, girl. My eyes are no good in the dark any more.'],
    ['Tomas', 'My spectacles. I left them somewhere in this room. Find them, and the lamp-room key is yours.'],
  ],
  tomasAfterCat: [
    ['Tomas', 'Mackerel never lets strangers near. She trusts you, girl.'],
    ['Tomas', 'My spectacles are on the windowsill, behind the curtain. Bring them and the key is yours.'],
  ],
  tomasSpectacles: [
    ['Tomas', 'Ah — my eyes! I can see your face again, Mara.'],
    ['Tomas', 'Here. The brass key, to the lamp room. The lens is black with soot — wipe it first, or the light will choke.'],
    ['Tomas', 'The oil drum is out on the cliff. Fill your can there. And mind the wind on the stairs.'],
  ],
  tomasKeyAlready: [
    ['Tomas', 'The lamp room, Mara. The ship will not wait for us.'],
  ],
  tomasAfterLit: [
    ['Tomas', 'There she burns! I knew the light would come back. I knew it.'],
  ],
  catPet: [
    ['Mara', 'Easy, Mackerel. Good girl.'],
    ['Mackerel', 'Purrrrrr.'],
  ],
  catAgain: [['Mackerel', 'Purrrrrr. She head-butts your hand.']],
  curtainClosed: [
    ['Mara', 'The curtain is drawn against the storm. Something glints behind it...'],
  ],
  spectaclesFound: [
    ['Mara', "Tomas's spectacles — one lens cracked, but whole enough. He'll want these back."],
  ],
  oilCanTaken: [
    ['Mara', 'The oil can. Empty — but the drum on the cliff is full.'],
  ],
  ragTaken: [
    ['Mara', 'A clean rag. The lamp-room lens is black with soot; this will cut through it.'],
  ],
  noteRead: [
    ['Note', '"Lamp dark. Ship coming. — T." Tomas wrote this hours ago.'],
  ],
  drumEmpty: [
    ['Mara', 'The oil drum. Full to the brim — but I need the can to carry any of it.'],
  ],
  drumFilled: [
    ['Mara', 'The can gurgles full. Heavy. Enough for one long night.'],
  ],
  cliffShip: [
    ['Mara', 'There — running lights, low on the water. She is making for the gap in the rocks.'],
    ['Mara', 'If the lamp stays dark, she will find the rocks instead.'],
  ],
  lampLocked: [
    ['Mara', 'Locked. The brass key Tomas keeps — I need it before the lamp room opens.'],
  ],
  lampUnlocked: [
    ['Mara', 'The key turns. Salt air, cold iron — and the great lens, black with soot.'],
  ],
  lensSooty: [
    ['Mara', 'The lens is black with soot. Light would choke in there. I need something to wipe it with.'],
  ],
  lensCleaned: [
    ['Mara', 'The glass comes clear, pane by pane. Now she can shine.'],
  ],
  reservoirEmpty: [
    ['Mara', 'The reservoir is dry as a bone. Oil first, then a match.'],
  ],
  oilPoured: [
    ['Mara', 'Oil glugs into the reservoir. One match, and she will burn.'],
  ],
  lampLit: [
    ['Mara', 'The wick catches! The flame steadies — warm, gold, alive.'],
  ],
  crankDone: [
    ['Mara', 'The crank turns — the lens swings, and the beam sweeps out over the sea!'],
    ['Mara', 'There! The ship is turning away from the rocks. The light is back.'],
  ],
  win: [
    ['Mara', 'The light is back. Gull Rock keeps its watch tonight.'],
  ],
  wrongItem: [
    ['Mara', 'That will not help here.'],
  ],
  useMatchesOnLens: [
    ['Mara', 'No oil, no flame. The lens needs oil first.'],
  ],
  examineFireplace: [
    ['Mara', 'The fire is banked low. Tomas sleeps in its warmth, dreaming of calmer seas.'],
  ],
  examineWindow: [
    ['Mara', 'Rain lashes the glass. Somewhere out there, a ship is looking for our light.'],
  ],
  examineStairs: [
    ['Mara', 'The iron stairs climb to the lamp room. The door at the top is locked.'],
  ],
};

export function playLines(state, lines) {
  for (const [speaker, text] of lines) say(state, speaker, text);
}

/** Tomas's greeting, chosen by what he remembers about Mara. */
export function talkToTomas(state) {
  if (state.flags.lampLit) return LINES.tomasAfterLit;
  if (state.flags.keyGiven) return LINES.tomasKeyAlready;
  if (state.flags.spectaclesGiven) return LINES.tomasKeyAlready;
  if (state.flags.catPetted) return LINES.tomasAfterCat;
  return LINES.tomasAsleep;
}

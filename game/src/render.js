// render.js: everything the eye sees — painted scenes, Mara, Tomas,
// the dialogue bar and the inventory strip. All art is drawn in code;
// the game ships no image files.

import {
  CANVAS_WIDTH, CANVAS_HEIGHT, SCENE_HEIGHT, DIALOGUE_Y, DIALOGUE_HEIGHT,
  INVENTORY_Y, INVENTORY_HEIGHT, PALETTE, HOTSPOT_PULSE_SECONDS,
} from './config.js';
import { SCENES, ITEMS } from './state.js';
import { visibleHotspots } from './scenes.js';

// A fixed-seed random, so the painted grain is the same every run.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function grain(ctx, seed, alpha) {
  const rand = mulberry32(seed);
  ctx.save();
  ctx.globalAlpha = alpha;
  for (let i = 0; i < 900; i += 1) {
    const x = rand() * CANVAS_WIDTH;
    const y = rand() * SCENE_HEIGHT;
    ctx.fillStyle = rand() > 0.5 ? '#ffffff' : '#000000';
    ctx.fillRect(x, y, 1.6, 1.6);
  }
  ctx.restore();
}

function vignette(ctx) {
  const grad = ctx.createRadialGradient(640, 320, 300, 640, 320, 900);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
}

// ---- characters ----------------------------------------------------------

function drawMara(ctx, x, y, face, step, moving) {
  const bob = moving ? Math.sin(step) * 2.5 : Math.sin(step * 0.2) * 0.8;
  const legSwing = moving ? Math.sin(step) * 9 : 0;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(face, 1);
  // Legs.
  ctx.strokeStyle = '#1c2733';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(-legSwing, 0);
  ctx.moveTo(0, -34);
  ctx.lineTo(legSwing, 0);
  ctx.stroke();
  // Coat.
  ctx.fillStyle = PALETTE.coat;
  ctx.beginPath();
  ctx.moveTo(-13, -36);
  ctx.quadraticCurveTo(-16, -72, -8, -76);
  ctx.lineTo(8, -76);
  ctx.quadraticCurveTo(16, -72, 13, -36);
  ctx.closePath();
  ctx.fill();
  // Red scarf — the silhouette that reads at a glance.
  ctx.fillStyle = PALETTE.redScarf;
  ctx.beginPath();
  ctx.moveTo(-9, -74);
  ctx.quadraticCurveTo(0, -70, 10, -74);
  ctx.lineTo(12, -66);
  ctx.quadraticCurveTo(0, -61, -10, -66);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-14, -68, 6, 16);
  // Head and hair.
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath();
  ctx.arc(0, -84, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.hair;
  ctx.beginPath();
  ctx.arc(-1, -87, 9.5, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.fillRect(-11, -88, 5, 18);
  // Lantern hand (she carries one when the lamp is dark).
  ctx.strokeStyle = PALETTE.lampBrass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(10, -58);
  ctx.lineTo(20, -46);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 210, 122, 0.9)';
  ctx.beginPath();
  ctx.arc(22, -42, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTomas(ctx, x, y, asleep) {
  ctx.save();
  ctx.translate(x, y);
  // Armchair.
  ctx.fillStyle = '#4a2c1c';
  roundRect(ctx, -52, -96, 104, 96, 14);
  ctx.fill();
  ctx.fillStyle = '#5d3a24';
  roundRect(ctx, -46, -150, 92, 62, 12);
  ctx.fill();
  // Tomas: white beard, nightcap, blanket.
  ctx.fillStyle = '#7a5c40';
  ctx.beginPath();
  ctx.arc(0, -118, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath();
  ctx.moveTo(-20, -112);
  ctx.quadraticCurveTo(0, -84, 20, -112);
  ctx.quadraticCurveTo(0, -96, -20, -112);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a2f28';
  ctx.beginPath();
  ctx.arc(0, -134, 20, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-20, -136, 40, 6);
  // Closed eyes when asleep, open when awake.
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (asleep) {
    ctx.moveTo(-10, -120); ctx.lineTo(-4, -120);
    ctx.moveTo(4, -120); ctx.lineTo(10, -120);
  } else {
    ctx.arc(-7, -120, 2, 0, Math.PI * 2);
    ctx.arc(7, -120, 2, 0, Math.PI * 2);
  }
  ctx.stroke();
  ctx.restore();
}

function drawCat(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  const tailWave = Math.sin(time * 2) * 6;
  ctx.fillStyle = '#4a463f';
  ctx.beginPath();
  ctx.ellipse(0, -14, 26, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(24, -24, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(16, -32); ctx.lineTo(18, -40); ctx.lineTo(22, -32);
  ctx.moveTo(26, -32); ctx.lineTo(28, -40); ctx.lineTo(32, -32);
  ctx.fill();
  ctx.strokeStyle = '#4a463f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-24, -16);
  ctx.quadraticCurveTo(-38, -30, -34, -44 + tailWave);
  ctx.stroke();
  // Pale eyes, so the cat reads against the dark floor.
  ctx.fillStyle = '#d8e8a8';
  ctx.beginPath(); ctx.arc(27, -26, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(32, -26, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ---- scenes --------------------------------------------------------------

function paintCottage(ctx, state) {
  const t = state.time;
  const flicker = 0.75 + Math.sin(t * 7) * 0.08 + Math.sin(t * 13) * 0.05;
  // Walls and floor.
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  wall.addColorStop(0, PALETTE.cottageWall);
  wall.addColorStop(1, PALETTE.cottageWallDark);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
  ctx.fillStyle = PALETTE.cottageFloor;
  ctx.fillRect(0, 460, CANVAS_WIDTH, 180);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let y = 490; y < SCENE_HEIGHT; y += 30) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CANVAS_WIDTH, y); ctx.stroke();
  }
  // Fireplace with a live fire.
  ctx.fillStyle = '#241a12';
  ctx.fillRect(170, 290, 170, 180);
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(150, 270, 210, 24);
  const fire = ctx.createRadialGradient(255, 420, 8, 255, 420, 90);
  fire.addColorStop(0, PALETTE.fireCore);
  fire.addColorStop(0.5, PALETTE.fireGlow);
  fire.addColorStop(1, 'rgba(255, 120, 40, 0)');
  ctx.globalAlpha = flicker;
  ctx.fillStyle = fire;
  ctx.beginPath();
  ctx.arc(255, 420, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // Flame tongues.
  ctx.fillStyle = PALETTE.fireGlow;
  for (const [fx, fh] of [[232, 46], [255, 62], [278, 44]]) {
    ctx.beginPath();
    ctx.moveTo(fx - 12, 452);
    ctx.quadraticCurveTo(fx - 16, 452 - fh, fx, 452 - fh - 14);
    ctx.quadraticCurveTo(fx + 16, 452 - fh, fx + 12, 452);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.fireCore;
  ctx.beginPath();
  ctx.moveTo(243, 452);
  ctx.quadraticCurveTo(240, 420, 255, 408);
  ctx.quadraticCurveTo(270, 420, 267, 452);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2417';
  ctx.fillRect(220, 450, 70, 16);
  // Window: rain outside, curtain, spectacles when revealed.
  ctx.fillStyle = '#0d1b2e';
  ctx.fillRect(430, 130, 190, 180);
  ctx.fillStyle = '#274b63';
  for (let i = 0; i < 5; i += 1) {
    const rx = 440 + i * 34;
    const ry = 140 + ((t * 260 + i * 47) % 160);
    ctx.strokeStyle = 'rgba(190, 220, 240, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 14); ctx.stroke();
  }
  ctx.strokeStyle = '#1c2733';
  ctx.lineWidth = 6;
  ctx.strokeRect(430, 130, 190, 180);
  ctx.beginPath(); ctx.moveTo(525, 130); ctx.lineTo(525, 310); ctx.stroke();
  // Curtain.
  ctx.fillStyle = state.flags.curtainOpened ? '#6e2f2a' : '#7a352e';
  if (state.flags.curtainOpened) {
    ctx.fillRect(430, 130, 34, 180);
    ctx.fillRect(586, 130, 34, 180);
  } else {
    ctx.fillRect(430, 130, 190, 180);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath(); ctx.moveTo(445 + i * 30, 130); ctx.lineTo(445 + i * 30, 310); ctx.stroke();
    }
  }
  if (state.flags.curtainOpened && !state.flags.spectaclesFound) {
    // The glint on the sill.
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(515, 268, 12, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(503, 268); ctx.lineTo(527, 268); ctx.stroke();
    ctx.fillStyle = 'rgba(255, 244, 190, 0.85)';
    ctx.beginPath(); ctx.arc(515, 268, 3, 0, Math.PI * 2); ctx.fill();
  }
  // Framed picture of the lighthouse, and a shelf of jars — the cottage
  // has lived in for forty years.
  ctx.fillStyle = '#2e2016';
  ctx.fillRect(680, 150, 130, 100);
  ctx.strokeStyle = PALETTE.lampBrass;
  ctx.lineWidth = 4;
  ctx.strokeRect(680, 150, 130, 100);
  ctx.fillStyle = '#274b63';
  ctx.fillRect(690, 160, 110, 80);
  ctx.fillStyle = '#d8d2c2';
  ctx.beginPath();
  ctx.moveTo(732, 240); ctx.lineTo(738, 190); ctx.lineTo(752, 190); ctx.lineTo(758, 240);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath(); ctx.arc(745, 184, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(660, 330, 150, 10);
  for (const [jx, jw, jh, jc] of [[670, 26, 34, '#7a5c40'], [706, 22, 44, '#4a5c40'], [738, 26, 30, '#5c4030'], [770, 22, 40, '#6a6a5a']]) {
    ctx.fillStyle = jc;
    ctx.fillRect(jx, 330 - jh, jw, jh);
  }
  // Table with the rag.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(640, 400, 190, 14);
  ctx.fillRect(655, 414, 12, 90);
  ctx.fillRect(803, 414, 12, 90);
  if (!state.flags.ragTaken) {
    ctx.fillStyle = '#ddd6c2';
    ctx.beginPath();
    ctx.moveTo(700, 396); ctx.lineTo(760, 396); ctx.lineTo(752, 404); ctx.lineTo(708, 404);
    ctx.closePath(); ctx.fill();
  }
  // Cupboard with the oil can.
  ctx.fillStyle = '#3e2a1b';
  ctx.fillRect(880, 210, 130, 210);
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 3;
  ctx.strokeRect(880, 210, 130, 210);
  ctx.beginPath(); ctx.moveTo(945, 210); ctx.lineTo(945, 420); ctx.stroke();
  if (!state.flags.oilCanTaken) {
    ctx.fillStyle = '#8a8f96';
    ctx.fillRect(920, 330, 50, 70);
    ctx.fillStyle = '#6a6f76';
    ctx.fillRect(940, 315, 10, 18);
  }
  // Stairs up, top right, with the locked lamp-room door.
  ctx.fillStyle = '#4a3524';
  ctx.fillRect(1120, 70, 150, 280);
  ctx.fillStyle = '#6a4a30';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(1140 + i * 4, 330 - i * 42, 120 - i * 4, 14);
  ctx.fillStyle = '#1c2733';
  ctx.fillRect(1150, 90, 110, 150);
  ctx.strokeStyle = state.flags.lampUnlocked ? '#c9973f' : '#8a8f96';
  ctx.lineWidth = 3;
  ctx.strokeRect(1150, 90, 110, 150);
  ctx.fillStyle = PALETTE.lampBrass;
  ctx.beginPath(); ctx.arc(1240, 170, 5, 0, Math.PI * 2); ctx.fill();
  // Door out to the cliff.
  ctx.fillStyle = '#2e2016';
  ctx.fillRect(28, 170, 110, 260);
  ctx.strokeStyle = '#1c2733';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 170, 110, 260);
  // Tomas and the cat.
  drawTomas(ctx, 1105, 560, !state.flags.spectaclesGiven && !state.flags.keyGiven);
  drawCat(ctx, 395, 560, t);
  // Firelight wash.
  const glow = ctx.createRadialGradient(255, 420, 20, 255, 420, 420);
  glow.addColorStop(0, `rgba(255, 154, 60, ${0.16 * flicker})`);
  glow.addColorStop(1, 'rgba(255, 154, 60, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
}

function paintCliff(ctx, state) {
  const t = state.time;
  // Storm sky.
  const sky = ctx.createLinearGradient(0, 0, 0, 380);
  sky.addColorStop(0, PALETTE.nightSkyTop);
  sky.addColorStop(1, PALETTE.nightSkyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 380);
  // Clouds.
  ctx.fillStyle = PALETTE.stormCloud;
  for (const [cx, cy, cw] of [[180, 70, 260], [600, 40, 320], [1020, 90, 280]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw, 34, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Lightning.
  if (state.flash > 0) {
    ctx.fillStyle = `rgba(207, 232, 255, ${state.flash * 0.5})`;
    ctx.fillRect(0, 0, CANVAS_WIDTH, 380);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(820, 0); ctx.lineTo(780, 120); ctx.lineTo(810, 120); ctx.lineTo(760, 260);
    ctx.stroke();
  }
  // Sea with moving waves and the ship.
  const sea = ctx.createLinearGradient(0, 380, 0, 520);
  sea.addColorStop(0, PALETTE.seaLight);
  sea.addColorStop(1, PALETTE.seaDark);
  ctx.fillStyle = sea;
  ctx.fillRect(0, 380, CANVAS_WIDTH, 140);
  ctx.strokeStyle = 'rgba(190, 220, 240, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    ctx.beginPath();
    for (let x = 0; x <= CANVAS_WIDTH; x += 16) {
      const y = 400 + row * 30 + Math.sin(x * 0.02 + t * 2 + row * 1.7) * 6;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // The ship, closing on the rocks while the lamp is dark.
  const shipX = 700 + (100 - state.shipDistance) * 1.6;
  ctx.fillStyle = '#101820';
  ctx.fillRect(shipX, 420, 150, 26);
  ctx.fillRect(shipX + 55, 396, 12, 26);
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath(); ctx.arc(shipX + 30, 408, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(shipX + 120, 408, 4, 0, Math.PI * 2); ctx.fill();
  // The rocks the ship is heading for.
  ctx.fillStyle = '#0a141f';
  ctx.beginPath();
  ctx.moveTo(1080, 520); ctx.lineTo(1120, 440); ctx.lineTo(1160, 520);
  ctx.moveTo(1180, 520); ctx.lineTo(1210, 460); ctx.lineTo(1240, 520);
  ctx.fill();
  // Cliff ground.
  ctx.fillStyle = '#1d2a33';
  ctx.fillRect(0, 460, CANVAS_WIDTH, 180);
  ctx.fillStyle = '#24363f';
  ctx.fillRect(0, 460, CANVAS_WIDTH, 14);
  // Lighthouse tower on the left.
  ctx.fillStyle = '#d8d2c2';
  ctx.beginPath();
  ctx.moveTo(70, 520); ctx.lineTo(95, 120); ctx.lineTo(205, 120); ctx.lineTo(230, 520);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a2f28';
  ctx.fillRect(88, 260, 124, 22);
  ctx.fillRect(80, 400, 140, 22);
  ctx.fillStyle = '#1c2733';
  ctx.fillRect(95, 70, 110, 52);
  ctx.fillStyle = state.flags.lampLit ? 'rgba(255, 244, 190, 0.95)' : '#22303c';
  ctx.fillRect(105, 78, 90, 36);
  ctx.fillStyle = '#8a2f28';
  ctx.beginPath();
  ctx.moveTo(90, 70); ctx.lineTo(150, 34); ctx.lineTo(210, 70);
  ctx.closePath(); ctx.fill();
  // Tower door back inside.
  ctx.fillStyle = '#2e2016';
  ctx.fillRect(120, 380, 70, 140);
  ctx.strokeStyle = '#1c2733';
  ctx.lineWidth = 3;
  ctx.strokeRect(120, 380, 70, 140);
  // The gull on its rock.
  ctx.fillStyle = '#3a4a55';
  ctx.beginPath();
  ctx.ellipse(470, 500, 40, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e8e2';
  ctx.beginPath();
  ctx.ellipse(468, 472, 20, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(486, 458, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a33d';
  ctx.beginPath();
  ctx.moveTo(493, 456); ctx.lineTo(503, 459); ctx.lineTo(493, 462);
  ctx.closePath(); ctx.fill();
  // Folded wing and tail.
  ctx.strokeStyle = '#9aa5ab';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(452, 468); ctx.quadraticCurveTo(466, 462, 478, 470);
  ctx.stroke();
  ctx.fillStyle = '#e8e8e2';
  ctx.beginPath();
  ctx.moveTo(448, 474); ctx.lineTo(436, 482); ctx.lineTo(450, 482);
  ctx.closePath(); ctx.fill();
  // A few stones and a worn path on the cliff.
  ctx.fillStyle = '#2e3d47';
  for (const [sx, sy, sr] of [[330, 560, 10], [560, 590, 13], [880, 580, 9], [1220, 570, 12]]) {
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(216, 210, 194, 0.25)';
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.moveTo(170, 540);
  ctx.quadraticCurveTo(500, 580, 820, 545);
  ctx.quadraticCurveTo(1000, 530, 1060, 540);
  ctx.stroke();
  // The oil drum.
  ctx.fillStyle = '#5a2e22';
  ctx.beginPath();
  ctx.ellipse(1070, 380, 46, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(1024, 380, 92, 130);
  ctx.fillStyle = '#7a3d2c';
  ctx.fillRect(1024, 420, 92, 8);
  ctx.fillRect(1024, 470, 92, 8);
  ctx.fillStyle = '#c9973f';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('OIL', 1050, 452);
  // Beam from the tower when the lamp burns.
  if (state.flags.lampLit) paintBeam(ctx, 150, 96, t);
}

function paintBeam(ctx, x, y, t) {
  const angle = -0.35 + Math.sin(t * 0.5) * 0.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const beam = ctx.createLinearGradient(0, 0, 1100, 0);
  beam.addColorStop(0, 'rgba(255, 244, 190, 0.75)');
  beam.addColorStop(1, 'rgba(255, 244, 190, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(1100, -70);
  ctx.lineTo(1100, 70);
  ctx.lineTo(0, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function paintLampRoom(ctx, state) {
  const f = state.flags;
  const t = state.time;
  // Round room walls.
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  wall.addColorStop(0, '#22303c');
  wall.addColorStop(1, '#101820');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
  ctx.fillStyle = '#1d2a33';
  ctx.fillRect(0, 460, CANVAS_WIDTH, 180);
  // Storm window, left.
  ctx.fillStyle = '#0d1b2e';
  ctx.fillRect(70, 110, 220, 260);
  ctx.fillStyle = '#274b63';
  for (let i = 0; i < 4; i += 1) {
    const rx = 80 + i * 50;
    const ry = 120 + ((t * 300 + i * 61) % 240);
    ctx.strokeStyle = 'rgba(190, 220, 240, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 14); ctx.stroke();
  }
  ctx.strokeStyle = PALETTE.lampBrass;
  ctx.lineWidth = 5;
  ctx.strokeRect(70, 110, 220, 260);
  ctx.beginPath(); ctx.moveTo(180, 110); ctx.lineTo(180, 370); ctx.stroke();
  // The great lens.
  const cx = 640;
  const cy = 290;
  ctx.fillStyle = '#3a2c14';
  ctx.beginPath();
  ctx.arc(cx, cy, 190, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.lampBrass;
  ctx.beginPath();
  ctx.arc(cx, cy, 178, 0, Math.PI * 2);
  ctx.fill();
  // Glass: sooty black, clean pale, lit gold.
  let glass = '#1a2027';
  if (f.lensCleaned) glass = PALETTE.lampGlass;
  if (f.lampLit) glass = '#ffe9a8';
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.arc(cx, cy, 162, 0, Math.PI * 2);
  ctx.fill();
  // Lens rings and spokes.
  ctx.strokeStyle = 'rgba(60, 44, 20, 0.55)';
  ctx.lineWidth = 6;
  for (const r of [60, 110, 150]) {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  }
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * 162, cy + Math.sin(a) * 162);
    ctx.stroke();
  }
  if (f.lensCleaned && !f.lampLit) {
    // Clean glass catches the storm light.
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.beginPath();
    ctx.ellipse(cx - 50, cy - 60, 70, 40, -0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (f.lampLit) {
    const glow = ctx.createRadialGradient(cx, cy, 20, cx, cy, 320);
    glow.addColorStop(0, 'rgba(255, 233, 168, 0.55)');
    glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 320, 0, Math.PI * 2);
    ctx.fill();
    paintBeam(ctx, cx, cy, t);
  }
  // The oil reservoir under the lens.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(500, 470, 280, 60);
  ctx.fillStyle = f.oilPoured ? '#2e4a3a' : '#241a12';
  ctx.fillRect(512, 482, 256, 36);
  ctx.fillStyle = PALETTE.lampBrass;
  ctx.font = '16px Georgia, serif';
  ctx.fillText(f.oilPoured ? 'RESERVOIR — FULL' : 'RESERVOIR — DRY', 540, 506);
  // The crank, right.
  ctx.strokeStyle = PALETTE.lampBrass;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(985, 380, 46, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(985, 380);
  ctx.lineTo(985 + Math.cos(t * (f.won ? 2 : 0) - 0.6) * 46, 380 + Math.sin(t * (f.won ? 2 : 0) - 0.6) * 46);
  ctx.stroke();
  ctx.fillStyle = '#3a2c14';
  ctx.fillRect(960, 300, 50, 26);
  ctx.fillStyle = PALETTE.lampBrass;
  ctx.font = '16px Georgia, serif';
  ctx.fillText('CRANK', 956, 292);
  // Door down, right.
  ctx.fillStyle = '#2e2016';
  ctx.fillRect(1150, 300, 110, 250);
  ctx.strokeStyle = '#1c2733';
  ctx.lineWidth = 3;
  ctx.strokeRect(1150, 300, 110, 250);
  // Win banner across the lens.
  if (f.won) {
    ctx.fillStyle = 'rgba(13, 27, 46, 0.72)';
    ctx.fillRect(340, 250, 600, 84);
    ctx.strokeStyle = PALETTE.lampBrass;
    ctx.lineWidth = 2;
    ctx.strokeRect(340, 250, 600, 84);
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE LIGHT IS BACK', 640, 302);
    ctx.textAlign = 'left';
  }
}

// ---- chrome: hotspots, dialogue, inventory --------------------------------

function paintHotspots(ctx, state) {
  const spots = visibleHotspots(state);
  const pulse = 0.5 + 0.5 * Math.sin((state.time / HOTSPOT_PULSE_SECONDS) * Math.PI * 2);
  for (const spot of spots) {
    const cx = spot.x + spot.w / 2;
    const cy = spot.y + spot.h / 2;
    const isHover = state.hovered && state.hovered.id === spot.id;
    ctx.save();
    ctx.globalAlpha = isHover ? 0.95 : 0.28 + pulse * 0.18;
    ctx.strokeStyle = isHover ? '#ffd27a' : '#e8e2d4';
    ctx.lineWidth = isHover ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.ellipse(cx, cy, spot.w / 2 + 4, spot.h / 2 + 4, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  // The hover label follows the mouse.
  if (state.hovered && state.mouse) {
    const label = state.selectedItem
      ? `Use ${ITEMS[state.selectedItem.toUpperCase()].name} on ${state.hovered.label}`
      : state.hovered.label;
    ctx.font = '16px Georgia, serif';
    const w = ctx.measureText(label).width + 20;
    const x = Math.min(state.mouse.x + 14, CANVAS_WIDTH - w - 8);
    const y = Math.max(8, state.mouse.y - 30);
    ctx.fillStyle = 'rgba(13, 27, 46, 0.9)';
    roundRect(ctx, x, y, w, 26, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.parchment;
    ctx.fillText(label, x + 10, y + 18);
  }
}

function paintDialogue(ctx, state) {
  ctx.fillStyle = '#101820';
  ctx.fillRect(0, DIALOGUE_Y, CANVAS_WIDTH, DIALOGUE_HEIGHT);
  ctx.strokeStyle = PALETTE.lampBrass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, DIALOGUE_Y);
  ctx.lineTo(CANVAS_WIDTH, DIALOGUE_Y);
  ctx.stroke();
  const d = state.dialogue;
  if (!d) {
    ctx.fillStyle = 'rgba(232, 226, 212, 0.55)';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText('Click a glowing circle to walk there and use it. Click an item, then a circle, to use it.', 24, DIALOGUE_Y + 50);
    return;
  }
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(d.speaker, 24, DIALOGUE_Y + 26);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '19px Georgia, serif';
  const shown = d.text.slice(0, Math.floor(d.shown));
  wrapText(ctx, shown, 24, DIALOGUE_Y + 54, CANVAS_WIDTH - 48, 24);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let lineY = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, lineY);
      line = word;
      lineY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, lineY);
}

function drawItemIcon(ctx, id, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  switch (id) {
    case 'matches': {
      ctx.fillStyle = '#8a2f28';
      ctx.fillRect(-14, -8, 28, 16);
      ctx.fillStyle = '#ffd27a';
      for (let i = 0; i < 3; i += 1) ctx.fillRect(-10 + i * 9, -4, 5, 8);
      break;
    }
    case 'note': {
      ctx.fillStyle = '#efe3c2';
      ctx.fillRect(-12, -14, 24, 28);
      ctx.strokeStyle = '#7a6a4a';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath(); ctx.moveTo(-8, -6 + i * 7); ctx.lineTo(8, -6 + i * 7); ctx.stroke();
      }
      break;
    }
    case 'oil_can':
    case 'oil_can_full': {
      ctx.fillStyle = '#8a8f96';
      ctx.fillRect(-13, -8, 26, 18);
      ctx.fillStyle = '#6a6f76';
      ctx.fillRect(6, -16, 8, 10);
      if (id === 'oil_can_full') {
        ctx.fillStyle = '#2e4a3a';
        ctx.fillRect(-10, -4, 20, 10);
      }
      break;
    }
    case 'spectacles': {
      ctx.strokeStyle = '#c9973f';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(-7, 0, 8, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(8, 0, 8, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(1, 0); ctx.lineTo(1, 0); ctx.stroke();
      break;
    }
    case 'brass_key': {
      ctx.strokeStyle = '#c9973f';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(-6, 0, 8, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(14, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(10, 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(14, 6); ctx.stroke();
      break;
    }
    case 'rag': {
      ctx.fillStyle = '#ddd6c2';
      ctx.beginPath();
      ctx.moveTo(-14, -8); ctx.lineTo(12, -12); ctx.lineTo(14, 8); ctx.lineTo(-10, 12);
      ctx.closePath(); ctx.fill();
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

function paintInventory(ctx, state) {
  ctx.fillStyle = '#0d141c';
  ctx.fillRect(0, INVENTORY_Y, CANVAS_WIDTH, INVENTORY_HEIGHT);
  ctx.strokeStyle = PALETTE.lampBrass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, INVENTORY_Y);
  ctx.lineTo(CANVAS_WIDTH, INVENTORY_Y);
  ctx.stroke();
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('SATCHEL', 24, INVENTORY_Y + 36);
  const slots = 6;
  const slotSize = 46;
  const gap = 10;
  const startX = 150;
  for (let i = 0; i < slots; i += 1) {
    const x = startX + i * (slotSize + gap);
    const y = INVENTORY_Y + 7;
    const id = state.inventory[i];
    const selected = id && state.selectedItem === id;
    ctx.fillStyle = selected ? 'rgba(232, 163, 61, 0.35)' : 'rgba(255, 255, 255, 0.06)';
    roundRect(ctx, x, y, slotSize, slotSize, 6);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd27a' : 'rgba(232, 226, 212, 0.35)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    roundRect(ctx, x, y, slotSize, slotSize, 6);
    ctx.stroke();
    if (id) {
      drawItemIcon(ctx, id, x + slotSize / 2, y + 15, slotSize);
      ctx.fillStyle = PALETTE.parchment;
      ctx.font = '10px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[id.toUpperCase()].name, x + slotSize / 2, y + slotSize - 5);
      ctx.textAlign = 'left';
    }
  }
  // Toast line, right side.
  if (state.toast && state.time < state.toastUntil) {
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = 'italic 16px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(state.toast, CANVAS_WIDTH - 24, INVENTORY_Y + 36);
    ctx.textAlign = 'left';
  }
  // Win line.
  if (state.flags.won) {
    ctx.fillStyle = PALETTE.fireCore;
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('The ship is safe — the light is back.', CANVAS_WIDTH - 24, INVENTORY_Y + 36);
    ctx.textAlign = 'left';
  }
}

export function paint(ctx, state) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  if (state.scene === SCENES.COTTAGE) paintCottage(ctx, state);
  else if (state.scene === SCENES.CLIFF) paintCliff(ctx, state);
  else paintLampRoom(ctx, state);
  // Mara walks the floor of every scene.
  const mara = state.mara;
  drawMara(ctx, mara.x, mara.y, mara.face, mara.step, mara.moving);
  paintHotspots(ctx, state);
  grain(ctx, 20261206, 0.05);
  vignette(ctx);
  paintDialogue(ctx, state);
  paintInventory(ctx, state);
}

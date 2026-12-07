// walk.js: Mara walks to where you click, then the action runs.
// "Walking and using that answer at once" — the click is the whole order.

import { WALK_SPEED, ARRIVE_DISTANCE } from './config.js';
import { useHotspot } from './puzzles.js';

export function orderWalk(state, x, y, hotspot) {
  const band = { minY: 470, maxY: 600 };
  const target = hotspot ? hotspot.walkTo : { x, y: Math.max(band.minY, Math.min(band.maxY, y)) };
  state.mara.tx = Math.max(40, Math.min(1240, target.x));
  state.mara.ty = Math.max(band.minY, Math.min(band.maxY, target.y));
  state.mara.moving = true;
  state.pendingAction = hotspot || null;
}

export function updateWalk(state, dt) {
  const mara = state.mara;
  if (!mara.moving) return;
  const dx = mara.tx - mara.x;
  const dy = mara.ty - mara.y;
  const dist = Math.hypot(dx, dy);
  if (dist <= ARRIVE_DISTANCE) {
    mara.x = mara.tx;
    mara.y = mara.ty;
    mara.moving = false;
    if (state.pendingAction) {
      const spot = state.pendingAction;
      state.pendingAction = null;
      useHotspot(state, spot);
    }
    return;
  }
  const step = WALK_SPEED * dt;
  mara.x += (dx / dist) * step;
  mara.y += (dy / dist) * step;
  mara.face = dx >= 0 ? 1 : -1;
  mara.step += dt * 9;
}

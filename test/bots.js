import { Sim, STEP } from '../js/sim.js';
import { TOWERS } from '../js/towers.js';
// moveAt: この揺れ以下になったら動く / react: 反応の遅れ / patience: これ以上は待たない / cling: 待つ間しがみつく
// pick: 元気な人の肩へ移る / dodge: くしゃみの前ぶれで、しがみつく
export function play({ tower = 0, shape = TOWERS[tower], moveAt = 1, react = 0.25, patience = 99, cling = false, pick = false, dodge = false, tuning } = {}) {
  const s = new Sim(shape, tuning); let wait = 0, ready = 0, topAt = null, topTired = 0, sides = 0, moved = false; const peak = { up: 0, down: 0 };
  while (s.state === 'play' && s.time < 600) {
    if (!s.busy) {
      const hold = dodge && (s.cue || s.splash) && s.pos > 0; wait += STEP; ready = !hold && (s.sway <= moveAt || wait > patience) ? ready + STEP : 0; s.holding = hold || (cling && ready === 0);
      if (ready >= react) {
        s.holding = false; ready = wait = 0;
        if (s.atTop && !s.raised) { s.raise(); topAt = s.time; topTired = s.tired; }
        else {
          const dir = s.raised ? -1 : 1, to = s.pos + dir; let d = 0;
          if (pick && !moved && s.width > 1 && s.pos > 0 && !s.atTop && to > 0) { const t = s.heldTier(to), q = l => s.weary(t, (s.lane + l + s.width) % s.width); if (q(0) - Math.min(q(1), q(-1)) > .13) d = q(1) < q(-1) ? 1 : -1; }
          if (d) { s.side(d); sides++; moved = true; } else { dir < 0 ? s.down() : s.up(); moved = false; }
        }
      }
    }
    s.step(); const k = s.raised ? 'down' : 'up'; peak[k] = Math.max(peak[k], s.sway);
  }
  return { state: s.state, raised: s.raised, pos: s.pos, best: s.best, time: s.time, topAt, topTired, tired: s.tired, peak, sides };
}

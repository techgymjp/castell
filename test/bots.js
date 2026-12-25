import { Sim, STEP } from '../js/sim.js';
// moveAt: この揺れ以下になったら動く / react: 反応の遅れ / patience: これ以上は待たない / cling: 待つ間しがみつく
export function play({ moveAt = 1, react = 0.25, patience = 99, cling = false, tuning } = {}) {
  const s = new Sim(tuning); let wait = 0, ready = 0, topAt = null, topTired = 0; const peak = { up: 0, down: 0 };
  while (s.state === 'play' && s.time < 200) {
    if (!s.busy) {
      wait += STEP; ready = s.sway <= moveAt || wait > patience ? ready + STEP : 0;
      s.holding = cling && ready === 0;
      if (ready >= react) { s.holding = false; ready = wait = 0; if (s.atTop && !s.raised) { s.raise(); topAt = s.time; topTired = s.tired; } else s.raised ? s.down() : s.up(); }
    }
    s.step(); const k = s.raised ? 'down' : 'up'; peak[k] = Math.max(peak[k], s.sway);
  }
  return { state: s.state, raised: s.raised, pos: s.pos, time: s.time, topAt, topTired, tired: s.tired, peak };
}

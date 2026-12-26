// 塔の状態だけを計算する。画面・音・乱数には触れない。
import { TUNING } from './tuning.js';
import { TOWERS } from './towers.js';
export const STEP = 1 / 60;

export class Sim {
  constructor(tower = TOWERS[0], tuning = TUNING) { this.T = tuning; this.setTower(tower); }
  setTower(tower) { this.tower = tower; this.levels = tower.levels; this.pace = Math.pow(4 / tower.levels, this.T.tireTall); this.reset(); }
  reset() {
    Object.assign(this, {
      time: 0, sway: this.T.swayRest, tired: 0, phase: 0, pos: 0, best: 0, move: null, kick: 0,
      holding: false, raised: false, raiseT: 0, state: 'play', events: [], summitLeft: 0,
      lane: 0, load: this.tower.who.map(() => [0, 0, 0]), sneezed: 0, cue: false,
    });
  }
  emit(type, data) { this.events.push({ type, ...data }); }
  // tier 段目・lane 列の人の疲れ（0〜1）
  weary(tier, lane) {
    const w = this.tower.who[tier][lane], one = (t, l) => this.tired * this.T.rate[this.tower.who[t][l]] + this.load[t][l];
    if (w !== 't') return Math.min(1, one(tier, lane));
    let m = 0; this.tower.who.forEach((r, t) => r.forEach((x, l) => { if (x === 't') m = Math.max(m, one(t, l)); })); return Math.min(1, m);
  }
  // 位置 pos で肩をつかんでいる人の段
  heldTier(pos = this.pos) { return Math.min(pos, this.levels - 1); }
  get atTop() { return this.pos === this.levels && !this.move; }
  get lean() { return this.sway * Math.sin(this.phase); }
  get limit() { return this.holding && !this.move ? this.T.limitCling : this.T.limit; }
  get busy() { return !!this.move || this.raiseT > 0; }

  up() { return !this.raised && this.pos < this.levels && this.go(1, 0); }
  down() {
    if (this.atTop && !this.raised) { this.emit('needRaise'); return false; }
    return this.pos > 0 && this.go(-1, 0);
  }
  side(d) { return this.pos > 0 && !this.atTop && this.go(0, d); }
  go(dir, d) {
    if (this.state !== 'play' || this.busy) return false;
    const T = this.T, to = this.pos + dir, lane = (this.lane + d + 3) % 3, tier = this.heldTier(to), tiredHere = this.weary(tier, lane);
    const dur = d ? T.sideTime : Math.max(to, this.pos) === this.levels ? T.topStepTime : T.stepTime;
    this.move = { from: this.pos, to, t: 0, dur, lane: this.lane, toLane: lane, d };
    const pick = to === 0 ? 1 : Math.min(T.pickMax, Math.max(T.pickMin, 1 + T.pick * (tiredHere - this.tired)));
    this.kick += (T.moveKick + T.moveKickSway * this.sway) * (1 + T.moveKickTired * this.tired) * (dir < 0 ? T.moveKickDown : d ? T.sideKick : 1) * pick;
    this.tired += T.tireMove * this.sway;
    this.emit('move', { dir, d, sway: this.sway, pick, tier, lane });
    return true;
  }
  raise() {
    if (this.state !== 'play' || !this.atTop || this.raised) return false;
    this.raised = true; this.raiseT = this.T.raiseTime;
    this.kick += this.T.raiseKick; this.summitLeft = this.T.tireSummit;
    this.emit('raise');
    return true;
  }
  step(dt = STEP) {
    if (this.state !== 'play') return;
    const T = this.T;
    this.time += dt;
    this.phase += dt * 2 * Math.PI / T.swayPeriod;
    const cling = this.holding && !this.move;

    this.tired += dt * this.pace * (this.raised ? T.tireDown : T.tireUp) * (cling ? T.tireCling : 1);
    if (this.pos > 0) this.load[this.heldTier()][this.lane] += dt * T.load * (cling ? T.tireCling : 1);
    this.sneeze(cling);
    if (this.summitLeft > 0 && this.raiseT <= 0) {
      const d = Math.min(this.summitLeft, dt * T.tireSummit); this.summitLeft -= d; this.tired += d;
    }
    this.tired = Math.min(1, this.tired);

    const f = this.tired;
    const swell = 0.5 - 0.5 * Math.cos(2 * Math.PI * this.time / T.swellPeriod);
    const rest = T.swayRest + T.swayTired * Math.pow(f, T.swayTiredCurve) + (T.swellRest + T.swellTired * f) * swell;
    const settle = T.settle * (1 - T.settleTired * f) * (cling ? T.clingSettle : 1);
    this.sway += (rest - this.sway) * (1 - Math.exp(-settle * dt));
    if (this.kick > 0) { const k = Math.min(this.kick, dt * Math.max(0.35, this.kick * 4)); this.kick -= k; this.sway += k; }

    if (this.raiseT > 0) this.raiseT = Math.max(0, this.raiseT - dt);
    if (this.move) {
      this.move.t += dt;
      if (this.move.t >= this.move.dur) {
        this.pos = this.move.to; this.lane = this.move.toLane; this.move = null; this.best = Math.max(this.best, this.pos);
        this.emit('arrive', { pos: this.pos });
        if (this.raised && this.pos === 0) { this.state = 'done'; this.emit('done'); return; }
      }
    }
    if (this.sway >= this.limit || this.tired >= 1) { this.state = 'fallen'; this.emit('fall', { raised: this.raised }); }
  }
  // パン屋のくしゃみ：時刻は塔ごとに決まっていて、必ず前ぶれがある
  sneeze(cling) {
    const T = this.T; let at = null; this.tower.who.forEach((r, t) => r.forEach((x, l) => { if (x === 'b') (at ??= []).push([t, l]); })); if (!at) return;
    const next = T.sneezeFirst + this.sneezed * T.sneezeEvery, [tier, lane] = at[this.sneezed % at.length];
    if (!this.cue && this.time >= next - T.sneezeCue) { this.cue = [tier, lane]; this.emit('cue', { tier, lane }); }
    if (this.time < next) return;
    const near = this.pos > 0 && this.lane === lane && (tier === this.heldTier() || tier === this.pos - 1);
    this.kick += (near ? T.sneezeNear : T.sneezeFar) * (cling ? T.sneezeCling : 1); this.sneezed++; this.cue = false; this.emit('sneeze', { tier, lane, near });
  }
}

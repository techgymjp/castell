// 塔の状態だけを計算する。画面・音・乱数には触れない。
import { TUNING } from './tuning.js';
import { TOWERS } from './towers.js';
export const STEP = 1 / 60;

export class Sim {
  constructor(tower = TOWERS[0], tuning = TUNING) { this.T = tuning; this.setTower(tower); }
  setTower(tower) { this.tower = tower; this.levels = tower.levels; this.width = tower.width; this.pace = tower.endless ? this.T.endPace : Math.pow(4 / tower.levels, this.T.tireTall); this.reset(); }
  reset() {
    if (this.tower.endless) this.tower.restart();
    Object.assign(this, {
      time: 0, sway: this.T.swayRest, tired: 0, phase: 0, pos: 0, best: 0, move: null, kick: 0,
      holding: false, raised: false, raiseT: 0, state: 'play', events: [], summitLeft: 0,
      lane: 0, mile: 0, load: this.tower.who.map(r => r.map(() => 0)), sneezed: 0, cue: false,
      wet: 0, splash: null, waterAt: this.T.waterFirst,
    }); this.grow();
  }
  // どこまでも：登る人の少し上まで、先に組んでおく
  grow() {
    if (this.tower.endless) while (this.tower.who.length < this.pos + 8) { const r = this.tower.row(); this.tower.who.push(r); this.load.push(r.map(() => 0)); }
  }
  emit(type, data) { this.events.push({ type, ...data }); }
  // tier 段目・lane 列の人の疲れ（0〜1）
  weary(tier, lane) {
    const w = this.tower.who[tier][lane], one = (t, l) => this.tired * this.T.rate[this.tower.who[t][l]] + this.load[t][l];
    if (w !== 't') return Math.min(1, one(tier, lane));
    const far = this.tower.endless ? 2 : 99; let m = 0; this.tower.who.forEach((r, t) => Math.abs(t - tier) <= far && r.forEach((x, l) => { if (x === 't') m = Math.max(m, one(t, l)); })); return Math.min(1, m);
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
  side(d) { return this.width > 1 && this.pos > 0 && !this.atTop && this.go(0, d); }
  go(dir, d) {
    if (this.state !== 'play' || this.busy) return false;
    const T = this.T, to = this.pos + dir, lane = (this.lane + d + this.width) % this.width, tier = this.heldTier(to), tiredHere = this.weary(tier, lane);
    const dur = (this.wet > 0 ? T.wetSlow : 1) * (d ? T.sideTime * (this.width === 2 ? T.sideFar : 1) : Math.max(to, this.pos) === this.levels ? T.topStepTime : T.stepTime);
    this.move = { from: this.pos, to, t: 0, dur, lane: this.lane, toLane: lane, d };
    const pick = to === 0 ? 1 : Math.min(T.pickMax, Math.max(T.pickMin, 1 + T.pick * (tiredHere - this.tired)));
    this.kick += (T.moveKick + T.moveKickSway * this.sway) * (1 + T.moveKickTired * this.tired) * (dir < 0 ? T.moveKickDown : d ? T.sideKick : 1) * pick * T.shake[this.width] * (this.wet > 0 ? T.wetKick : 1);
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
    this.sneeze(cling); if (this.tower.water) this.water(cling);
    if (this.summitLeft > 0 && this.raiseT <= 0) {
      const d = Math.min(this.summitLeft, dt * T.tireSummit); this.summitLeft -= d; this.tired += d;
    }
    this.tired = Math.min(1, this.tired);

    const f = this.tired;
    const swell = 0.5 - 0.5 * Math.cos(2 * Math.PI * this.time / T.swellPeriod);
    const rest = T.swayRest + T.swayTired * Math.pow(f, T.swayTiredCurve) + (T.swellRest + T.swellTired * f) * swell;
    const settle = T.settle * (1 + T.steady * (this.tower.steady || 0)) * (1 - T.settleTired * f) * (cling ? T.clingSettle : 1);
    this.sway += (rest - this.sway) * (1 - Math.exp(-settle * dt));
    if (this.kick > 0) { const k = Math.min(this.kick, dt * Math.max(0.35, this.kick * 4)); this.kick -= k; this.sway += k; }

    if (this.raiseT > 0) this.raiseT = Math.max(0, this.raiseT - dt);
    if (this.move) {
      this.move.t += dt;
      if (this.move.t >= this.move.dur) {
        this.pos = this.move.to; this.lane = this.move.toLane; this.move = null; this.best = Math.max(this.best, this.pos);
        this.grow(); this.emit('arrive', { pos: this.pos });
        if (this.tower.endless && this.pos === this.best && this.pos % T.mileEvery === 0 && this.pos > this.mile) { this.mile = this.pos; this.tired = Math.max(0, this.tired - T.mileRest - T.mileBread * this.tower.bread); this.emit('mile', { pos: this.pos }); }
        if (this.raised && this.pos === 0) { this.state = 'done'; this.emit('done'); return; }
      }
    }
    if (this.sway >= this.limit || this.tired >= 1) { this.state = 'fallen'; this.emit('fall', { raised: this.raised }); }
  }
  // 組み直し：崩れる直前にいた場所へ戻り、塔をいったん落ち着かせる
  redo() {
    if (this.state !== 'fallen') return false; const T = this.T;
    Object.assign(this, { state: 'play', sway: T.swayRest, kick: 0, move: null, holding: false, raiseT: 0, summitLeft: 0, wet: 0, splash: null, waterAt: this.time + T.waterFirst, tired: Math.min(this.tired, T.redoTired), events: [] });
    this.load = this.load.map(r => r.map(x => Math.min(x, T.redoLoad)));
    if (this.cue) { this.cue = false; this.sneezed++; }
    return true;
  }
  // 水：いまいる列をねらって飛んでくる。前ぶれの間に、となりへ移るか、しがみつけばよい
  water(cling) {
    const T = this.T; this.wet = Math.max(0, this.wet - 1 / 60);
    if (!this.splash) {
      if (this.time < this.waterAt) return;
      if (this.pos === 0 || this.pos < (this.tower.waterFrom || 0) || this.move || this.raiseT > 0 || this.atTop) { this.waterAt = this.time + .5; return; }
      this.splash = { lane: this.lane, at: this.time + T.waterCue }; this.emit('waterCue', { lane: this.lane }); return;
    }
    if (this.time < this.splash.at) return;
    const m = this.move, here = m && m.d && m.t > m.dur * .35 ? m.toLane : this.lane, hit = here === this.splash.lane && this.pos > 0;
    if (hit) { this.kick += T.waterKick * (cling ? T.waterCling : 1); if (!cling) this.wet = T.wetTime; }
    this.emit('water', { hit, cling, lane: this.splash.lane }); this.splash = null; this.waterAt = this.time + T.waterEvery;
  }
  // パン屋のくしゃみ：時刻は塔ごとに決まっていて、必ず前ぶれがある
  sneeze(cling) {
    const T = this.T, close = t => !this.tower.endless || t >= this.pos - 1 && t <= this.pos + 2; let at = this.cue ? [this.cue] : null; if (!at) this.tower.who.forEach((r, t) => r.forEach((x, l) => { if (x === 'b' && close(t)) (at ??= []).push([t, l]); })); if (!at) { if (this.tower.endless && this.time > T.sneezeFirst + this.sneezed * T.sneezeEvery - T.sneezeCue) this.sneezed += .1; return; }
    const next = T.sneezeFirst + this.sneezed * T.sneezeEvery, [tier, lane] = at[Math.floor(this.sneezed) % at.length];
    if (!this.cue && this.time >= next - T.sneezeCue) { this.cue = [tier, lane]; this.emit('cue', { tier, lane }); }
    if (this.time < next) return;
    const near = this.pos > 0 && this.lane === lane && (tier === this.heldTier() || tier === this.pos - 1);
    this.kick += (near ? T.sneezeNear : T.sneezeFar) * (cling ? T.sneezeCling : 1); this.sneezed++; this.cue = false; this.emit('sneeze', { tier, lane, near });
  }
}

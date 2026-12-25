// 塔の状態だけを計算する。画面・音・乱数には触れない。
import { TUNING } from './tuning.js';
export const STEP = 1 / 60;

export class Sim {
  constructor(tuning = TUNING) { this.T = tuning; this.reset(); }
  reset() {
    Object.assign(this, {
      time: 0, sway: this.T.swayRest, tired: 0, phase: 0, pos: 0, best: 0, move: null, kick: 0,
      holding: false, raised: false, raiseT: 0, state: 'play', events: [], summitLeft: 0,
    });
  }
  emit(type, data) { this.events.push({ type, ...data }); }
  get atTop() { return this.pos === this.T.levels && !this.move; }
  get lean() { return this.sway * Math.sin(this.phase); }
  get limit() { return this.holding && !this.move ? this.T.limitCling : this.T.limit; }
  get busy() { return !!this.move || this.raiseT > 0; }

  up() { return !this.raised && this.pos < this.T.levels && this.go(1); }
  down() {
    if (this.atTop && !this.raised) { this.emit('needRaise'); return false; }
    return this.pos > 0 && this.go(-1);
  }
  go(dir) {
    if (this.state !== 'play' || this.busy) return false;
    const T = this.T, to = this.pos + dir;
    const dur = Math.max(to, this.pos) === T.levels ? T.topStepTime : T.stepTime;
    this.move = { from: this.pos, to, t: 0, dur };
    this.kick += (T.moveKick + T.moveKickSway * this.sway) * (1 + T.moveKickTired * this.tired) * (dir < 0 ? T.moveKickDown : 1);
    this.tired += T.tireMove * this.sway;
    this.emit('move', { dir, sway: this.sway });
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

    this.tired += dt * (this.raised ? T.tireDown : T.tireUp) * (cling ? T.tireCling : 1);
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
        this.pos = this.move.to; this.move = null; this.best = Math.max(this.best, this.pos);
        this.emit('arrive', { pos: this.pos });
        if (this.raised && this.pos === 0) { this.state = 'done'; this.emit('done'); return; }
      }
    }
    if (this.sway >= this.limit || this.tired >= 1) { this.state = 'fallen'; this.emit('fall', { raised: this.raised }); }
  }
}

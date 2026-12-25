// 塔・登る人・カメラの見た目。sim を読むだけで、書きかえない。
import * as THREE from '../vendor/three.js';
import { People, makePose, makeLook, SHOULDER, EXPR } from './people.js';
import { buildWorld } from './world.js';
import { TUNING } from './tuning.js';

const RING = .56, TOP = TUNING.levels * SHOULDER, AISLE = .38, SWAY = 1.15;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t, a = 0, b = 1) => { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); };
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = v3(0, 1, 0), DIR = v3(Math.cos(AISLE), 0, -Math.sin(AISLE)), SIDE = v3(Math.sin(AISLE), 0, Math.cos(AISLE));
const flip = new THREE.Matrix4().makeRotationY(Math.PI);

export class View {
  constructor(canvas, lite) {
    this.lite = lite; this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.shadowMap.enabled = !lite; this.dpr = Math.min(devicePixelRatio || 1, lite ? 1.3 : 2);
    this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(56, 1, .1, 120);
    this.world = buildWorld(this.scene, { lite });

    // 塔の12人
    this.tower = [];
    for (let t = 0; t < TUNING.levels; t++) for (let i = 0; i < 3; i++) {
      const a = i * Math.PI * 2 / 3, n = t * 3 + i;
      const base = new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(0, 0, RING)).multiply(flip);
      this.tower.push({ t, i, base, pose: makePose(), look: makeLook(n * 3 + 1), M: new THREE.Matrix4() });
    }
    for (const p of this.tower) { // となりの人の肩に手を置く
      const inv = p.base.clone().invert();
      p.grip = [1, -1].map(s => {
        const own = v3(s * .25, 1.08, 0).applyMatrix4(p.base); let best = null;
        for (const q of this.tower) if (q.t === p.t && q !== p) for (const s2 of [1, -1]) { const h = v3(s2 * .2, 1.14, -.05).applyMatrix4(q.base); if (!best || h.distanceTo(own) < best.distanceTo(own)) best = h; }
        return best.applyMatrix4(inv);
      });
    }
    // 土台の人たち
    this.base = []; let k = 40;
    for (const [r, n] of lite ? [[1.36, 9], [2.0, 12]] : [[1.36, 9], [1.98, 12], [2.6, 16]]) for (let i = 0; i < n; i++) {
      const a = AISLE + (r < 1.5 ? .6 : .8) + (Math.PI * 2 - (r < 1.5 ? 1.2 : 1.6)) * (i / (n - 1));
      this.base.push({ a, r, k: ++k, M: new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(0, 0, r)).multiply(flip), pose: makePose(), look: makeLook(k) });
    }
    this.climber = { pose: makePose(), look: makeLook(3, { helmet: true, face: 0, shirt: new THREE.Color('#fff3da'), sleeve: new THREE.Color('#e8694a'), pants: new THREE.Color('#3f6f78'), sash: new THREE.Color('#7a2f3f') }), M: new THREE.Matrix4() };
    this.people = new People(this.scene, { lite, max: this.tower.length + this.base.length + 1 });
    this.cam = { az: .5, dist: 6, y: 3, lookY: 2, lookZ: 0, fov: 56 }; this.camGoal = {};
    this.look = v3(0, 0, 0); this.joy = 0; this.t = 0; this.sag = [];
    this.reset(); this.resize();
  }
  reset() { this.fall = null; this.joyGoal = 0; this.sinceRaise = 0; this.sinceDone = 0; this.snap = true; }
  resize() {
    const w = innerWidth, h = innerHeight; this.renderer.setPixelRatio(this.dpr); this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.wide = clamp((w / h - .5) / 1.1);
  }
  lower() { if (this.dpr > .75) { this.dpr = Math.max(.75, this.dpr * .8); this.resize(); } }

  // 高さ y での塔のずれと傾き
  frame(y, out) {
    const u = clamp(y / TOP, 0, 1.2), d = this.lean * SWAY * Math.pow(u, 1.4), e = this.lean2 * SWAY * .3 * Math.pow(u, 1.4);
    const ang = -this.lean * SWAY * 1.4 / TOP * Math.pow(u, .4) * .8;
    _q.setFromAxisAngle(SIDE, ang); _p.set(0, y, 0).addScaledVector(DIR, d).addScaledVector(SIDE, e);
    return out.compose(_p, _q, _one);
  }

  update(dt, sim, mode) {
    this.t += dt; const t = this.t, st = sim.time, playing = mode === 'play';
    this.lean = sim.lean; this.lean2 = sim.sway * Math.sin(sim.phase * .5 + 1);
    const weary = clamp(sim.tired / .5);
    if (sim.raised) this.sinceRaise += dt; if (sim.state === 'done') this.sinceDone += dt;
    const cheering = sim.raised && this.sinceRaise > .45 && this.sinceRaise < 2.5;
    this.joyGoal = cheering || sim.state === 'done' ? 1 : 0;
    this.joy += (this.joyGoal - this.joy) * Math.min(1, dt * 4);
    if (sim.state === 'fallen' && !this.fall) this.startFall();
    if (this.fall) this.fall.t += dt;

    // ---- 塔の人 ----
    let y = 0; const down = [];
    for (let k = 0; k < TUNING.levels; k++) { down[k] = y; const w = 1 - k * .13; y += SHOULDER - (.012 + .055 * weary * w * (.7 + .3 * Math.sin(st * 17 + k))); }
    down[TUNING.levels] = y; this.sag = down;
    const climbY = this.climbHeight(sim);
    for (const p of this.tower) {
      const o = p.pose, w = 1 - p.t * .13, tr = weary * w, s = p.t * 2.1 + p.i * 1.7;
      const dip = SHOULDER - (down[p.t + 1] - down[p.t]);
      if (!this.fall) {
        o.hip.set(Math.sin(st * 21 + s) * .018 * tr, .645 - dip, -.02 - .05 * tr); o.leanZ = .05 + .05 * tr; o.leanX = 0;
        for (let i = 0; i < 2; i++) {
          o.knee[i] = Math.sin(st * (24 + p.i) + s + i * 2) * .5 * tr; o.hands[i].copy(p.grip[i]);
          o.feet[i].set((i ? -1 : 1) * (p.t ? .215 : .2), 0, p.t ? 0 : .02);
        }
        o.kneeOut = .3; o.elbowOut = .4; o.elbowUp = -.6; o.elbowZ = .2;
        const near = p.i === 0;
        o.headY = near ? (Math.sin(st * .5 + p.t) > 0 ? 1 : -1) * .95 : (p.i === 1 ? 1.05 : -.6); o.headX = clamp((down[p.t] + 1 - climbY) * .16, -.5, .4) + Math.sin(st * 25 + s) * .02 * tr;
        const x = tr * .95 + sim.sway * .55;
        o.expr = cheering ? EXPR.laugh : sim.state === 'done' ? EXPR.laugh : sim.sway > .62 ? EXPR.panic : x < .3 ? (p.i === 1 ? EXPR.smile : EXPR.calm) : x < .55 ? EXPR.strain : x < .95 ? EXPR.hard : (p.i + p.t) % 2 ? EXPR.panic : EXPR.hard;
        if (o.expr < 3 && (st * .37 + s * .31) % 1 < .04) o.expr = EXPR.blink;
        this.frame(down[p.t], p.M).multiply(p.base);
      } else if (p.t === 0) { const e = ease(this.fall.t, 0, .6); o.hip.set(0, .62 - .2 * e, -.08 * e); o.expr = this.fall.t < .8 ? EXPR.wow : EXPR.laugh; o.headX = -.2; p.M.copy(p.base); if (this.fall.t > .9) o.hip.y += Math.abs(Math.sin(t * 9 + s)) * .04; }
      else this.tumble(p);
      this.people.draw(p.M, o, p.look);
    }
    // ---- 登る人 ----
    if (this.fall) this.tumble(this.climber); else this.poseClimber(sim, t, weary);
    this.people.draw(this.climber.M, this.climber.pose, this.climber.look);

    // ---- 土台 ----
    const catching = this.fall ? ease(this.fall.t, 0, .3) : 0, intro = playing && !this.fall ? ease(st, 0, .9) : 1;
    for (const p of this.base) {
      const o = p.pose, hop = this.joy * (sim.state === 'done' ? 1 : .55), b = Math.abs(Math.sin(t * 6.5 + p.k)) * hop;
      let sink = 0; if (this.fall) for (const f of this.fall.list) if (f.land > 0) { const d = Math.hypot(f.x - Math.sin(p.a) * p.r, f.z - Math.cos(p.a) * p.r); if (d < .8) sink = Math.max(sink, .2 * Math.exp(-f.land * 3) * Math.cos(f.land * 9)); }
      const up = Math.max(catching, hop), work = 1 - up;
      o.hip.set(0, .62 + b * .02 - sink - .02 * weary, -.04); o.leanZ = .13 * work; o.leanX = Math.sin(t * 1.3 + p.k) * .012;
      for (let i = 0; i < 2; i++) { const s = i ? -1 : 1; o.feet[i].set(s * .16, 0, i ? .1 : -.1); o.hands[i].set(s * (.19 + .1 * hop * work), .7 + .62 * intro + up * .32 - sink + b * .05, .42 - .22 * up); }
      o.elbowOut = .8; o.elbowUp = -.5; o.elbowZ = -.1;
      o.headX = -.18 - .12 * up; o.headY = Math.sin(t * .6 + p.k) * .12;
      o.expr = this.fall ? (this.fall.t < .9 ? EXPR.wow : EXPR.laugh) : hop > .4 ? EXPR.laugh : sim.sway > .6 ? EXPR.wow : p.k % 3 ? EXPR.calm : EXPR.smile;
      _m.copy(p.M); if (b) _m.elements[13] += b * .16; this.people.draw(_m, o, p.look, true);
    }
    this.people.flush();
    this.world.crowd(t, this.joy); this.world.confetti(t, dt);
    this.moveCamera(dt, sim, mode, climbY);
    this.renderer.render(this.scene, this.camera);
  }

  // 位置 p にいる時の手・足・腰（塔の中心から見た座標。zは外向き）
  anchors(p, out) {
    const D = this.sag, top = p === TUNING.levels, b = D[p];
    if (p === 0) { out.hip.set(0, .64, RING + .74); for (let i = 0; i < 2; i++) { const s = i ? -1 : 1; out.feet[i].set(s * .14, 0, RING + .74); out.hands[i].set(s * .2, 1.02, RING + .24); } }
    else if (top) { out.hip.set(0, b + .6, RING - .02); for (let i = 0; i < 2; i++) { const s = i ? -1 : 1; out.feet[i].set(s * .215, b, RING); out.hands[i].set(s * .56, b + .92, RING - .1); } }
    else { out.hip.set(0, b + .1, RING + .4); for (let i = 0; i < 2; i++) { const s = i ? -1 : 1; out.feet[i].set(s * .17, b - .44, RING + .27); out.hands[i].set(s * .235, b + 1.06, RING + .1); } }
    return out;
  }
  climbHeight(sim) { const D = this.sag, f = p => p ? D[p] - (p === TUNING.levels ? 0 : .44) : 0; const m = sim.move; return m ? f(m.from) + (f(m.to) - f(m.from)) * ease(m.t / m.dur, .2, .85) : f(sim.pos); }

  poseClimber(sim, t, weary) {
    const c = this.climber, o = c.pose, m = sim.move, W = this.work; let a = this.anchors(m ? m.from : sim.pos, W[0]), out = W[2];
    out.hip.copy(a.hip); for (let i = 0; i < 2; i++) { out.feet[i].copy(a.feet[i]); out.hands[i].copy(a.hands[i]); }
    if (m) {
      const b = this.anchors(m.to, W[1]), k = m.t / m.dur, up = m.to > m.from;
      const H = up ? [[0, .35], [.2, .55]] : [[.45, .8], [.62, 1]], F = up ? [[.4, .75], [.6, 1]] : [[0, .4], [.2, .6]], B = up ? [.22, .85] : [.15, .8];
      const e = ease(k, ...B); out.hip.lerp(b.hip, e); out.hip.z += Math.sin(e * Math.PI) * .1;
      for (let i = 0; i < 2; i++) { let e = ease(k, ...H[i]); out.hands[i].lerp(b.hands[i], e); out.hands[i].z += Math.sin(e * Math.PI) * .1; e = ease(k, ...F[i]); out.feet[i].lerp(b.feet[i], e); out.feet[i].z += Math.sin(e * Math.PI) * .16; }
    }
    const cling = sim.holding && !m && sim.pos > 0, top = sim.atTop; this.clingK += ((cling ? 1 : 0) - this.clingK) * .2;
    out.hip.y -= this.clingK * (top ? .2 : .06); out.hip.z -= top ? 0 : this.clingK * .06;
    if (top) for (let i = 0; i < 2; i++) { out.hands[i].y += Math.sin(sim.phase * 2 + i * 3) * .1 * (.4 + sim.sway) - this.clingK * .3; }
    out.hip.y += Math.sin(t * 4) * .008;
    const yb = out.hip.y; let yaw = Math.PI, z0 = 0;
    const L = (v, w) => v.set(-w.x, w.y - yb, -w.z);
    L(o.hip, out.hip); for (let i = 0; i < 2; i++) { L(o.feet[i], out.feet[1 - i]); L(o.hands[i], out.hands[1 - i]); o.knee[i] = Math.sin(t * 20 + i) * .1 * weary; }
    o.reach[1] = 1; o.kneeOut = top || sim.pos === 0 ? .3 : 1.1; o.elbowOut = .9; o.elbowUp = -.7; o.elbowZ = -.3; o.leanX = 0; o.leanZ = top ? .02 + this.clingK * .1 : sim.pos || m ? .04 : 0;
    o.headY = 0; o.headX = sim.raised ? .42 : -.35; o.expr = sim.sway > .6 ? EXPR.panic : sim.sway > .4 ? EXPR.strain : EXPR.calm;
    if (top && sim.raised) {
      const k = ease(this.sinceRaise, 0, .4); const e = k * (1 - ease(this.sinceRaise, 2.6, 3.1)); _p.set(-.34, 1.24 + Math.sin(t * 9) * .02, -RING + .05); o.hands[1].lerp(_p, e); o.reach[1] = 1 + .4 * e; // 遠くからでも見えるよう、腕を少し伸ばす
      const joy = this.sinceRaise < 2.4; o.headX = joy ? -.3 : .55; o.headY = joy ? .5 : 0; o.expr = joy ? EXPR.laugh : EXPR.wow;
    } else if (top) { o.headX = -.1; o.expr = EXPR.smile; }
    this.frame(yb, c.M);
    if (sim.state === 'done') { // 地面でふり返って喜ぶ
      const k = ease(this.sinceDone, .1, .7), j = Math.abs(Math.sin(this.sinceDone * 6)) * .22 * k; yaw = Math.PI + (Math.PI + AISLE * .5) * k; z0 = RING + .74 + .25 * k;
      o.hip.set(0, 0, 0); for (let i = 0; i < 2; i++) { const s = i ? -1 : 1; o.feet[i].set(s * .16, -.64, 0); o.hands[i].set(s * (.3 + .08 * Math.sin(t * 9)), .5 + .5 * k, .05); }
      o.headX = -.1; o.expr = EXPR.laugh; c.M.makeTranslation(z0 * Math.sin(AISLE) * k * .6, .64 + j, z0);
    }
    c.M.multiply(_m.makeRotationY(yaw));
  }

  startFall() {
    const f = this.fall = { t: 0, list: [] }, all = [this.climber, ...this.tower.filter(p => p.t > 0).reverse()], n = all.length;
    all.forEach((p, i) => {
      const q0 = new THREE.Quaternion(), c = v3(0, p === this.climber ? 0 : .75, p === this.climber ? p.pose.hip.z : 0).applyMatrix4(p.M); q0.setFromRotationMatrix(p.M);
      const slot = (i * 7) % n, a = p === this.climber ? AISLE + .85 : AISLE + 1.25 + (Math.PI * 2 - 2) * (slot / (n - 1)), r = p === this.climber ? 1.75 : 1.35 + (i % 3) * .38;
      const yaw = Math.atan2(Math.sin(a), Math.cos(a));
      const q1 = new THREE.Quaternion().setFromAxisAngle(UP, yaw + (i % 2 ? .5 : -.4)).multiply(new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), -Math.PI / 2 + .12));
      const q2 = new THREE.Quaternion().setFromAxisAngle(UP, AISLE + (i - n / 2) * .13);
      const s = { p, c, q0, q1, q2, x: Math.sin(a) * r, z: Math.cos(a) * r, y: 1.66, delay: (i % 4) * .07, dur: .62 + c.y * .13, land: 0, i };
      p.fall = s; f.list.push(s); if (p === this.climber) { p.pose.hip.set(0, .64, 0); }
    });
  }
  tumble(p) {
    const s = p.fall, o = p.pose, u = clamp((this.fall.t - s.delay) / s.dur), T = this.fall.t; s.land = Math.max(0, T - s.delay - s.dur);
    const h = .55; _p.set(s.c.x + (s.x - s.c.x) * u, s.c.y + (s.y - s.c.y) * u + 4 * h * u * (1 - u), s.c.z + (s.z - s.c.z) * u);
    _p.y += u >= 1 ? .42 * Math.exp(-s.land * 2.6) * Math.abs(Math.sin(s.land * 6)) - .16 * Math.exp(-s.land * 6) * Math.sin(Math.min(Math.PI, s.land * 12)) : 0;
    _q.copy(s.q0).slerp(s.q1, ease(u)); const sit = ease(s.land, .55 + (s.i % 4) * .12, 1.05 + (s.i % 4) * .12); if (sit) _q.slerp(s.q2, sit);
    const lerp = (v, x, y, z) => { v.x += (x - v.x) * .18; v.y += (y - v.y) * .18; v.z += (z - v.z) * .18; }, wave = Math.sin(this.t * 10 + s.i) * .1;
    o.leanZ = -.03 * sit; o.leanX = 0; o.knee[0] = o.knee[1] = 0; lerp(o.hip, 0, .64, 0);
    for (let i = 0; i < 2; i++) { const g = i ? -1 : 1; lerp(o.feet[i], g * .24, .05 + .5 * sit, .05 + .58 * sit); lerp(o.hands[i], g * (.55 - .1 * sit), 1.25 + .3 * sit + wave * (1 + sit), .12); }
    o.headX = -.05; o.headY = 0; o.expr = s.land > .12 ? EXPR.laugh : EXPR.wow; o.elbowUp = -.3;
    p.M.compose(_p, _q, _one).multiply(_m.makeTranslation(0, -.66, 0));
  }

  moveCamera(dt, sim, mode, cy) {
    const g = this.camGoal, w = this.wide, up = cy / TOP; let speed = 3;
    if (mode === 'title') Object.assign(g, { az: AISLE + .1 + Math.sin(this.t * .16) * .4, dist: 8.2 - w * .2, y: 3.6, lookY: 2.75 + w * .75, r: 0, fov: 58 - w * 12 });
    else if (this.fall) { Object.assign(g, { az: AISLE + .1, dist: 6.9 - w, y: 5, lookY: 1.0 - (1 - w) * .5, r: 0, fov: 56 - w * 8 }); speed = 3.4; }
    else if (sim.state === 'done') { Object.assign(g, { az: AISLE + .05, dist: 5.6, y: 2.3, lookY: -.1 + w * 1.3, r: 1, fov: 52 - w * 6 }); speed = 2.6; }
    else if (sim.raised && this.sinceRaise < 2.5) { Object.assign(g, { az: AISLE + 1.15, dist: 5.2, y: cy + .75, lookY: cy + .55, r: .5, fov: 54 - w * 8 }); speed = 2.4; }
    else if (sim.raised) { Object.assign(g, { az: AISLE + .12 - .2 * up, dist: 3.7 - .5 * up, y: cy + 2.3 + .75 * up, lookY: cy + .05 - .95 * up, r: .75, fov: 64 + 8 * up - w * 12 }); speed = this.sinceRaise < 4 ? 2.2 : 3.4; }
    else Object.assign(g, { az: AISLE + .3 - .35 * up, dist: 4.6 - .6 * up, y: cy + 2.3, lookY: cy + .75 - .55 * up, r: .55, fov: 58 + 8 * up - w * 11 });
    const k = this.snap ? 1 : 1 - Math.exp(-dt * speed); this.snap = false;
    for (const n in g) this.cam[n] = (this.cam[n] ?? g[n]) + (g[n] - (this.cam[n] ?? g[n])) * k;
    const c = this.cam, live = mode === 'play' && !this.fall && sim.state === 'play', u = Math.pow(clamp(up + .1), 1.4), sx = live ? this.lean * SWAY * u : 0;
    this.sx = (this.sx || 0) + (sx - (this.sx || 0)) * Math.min(1, dt * 8);
    this.camera.position.set(Math.sin(c.az) * c.dist, c.y, Math.cos(c.az) * c.dist).addScaledVector(DIR, this.sx * .55);
    this.look.set(Math.sin(AISLE) * c.r * .4, c.lookY, c.r).addScaledVector(DIR, this.sx * .7);
    this.camera.up.set(0, 1, 0); this.camera.lookAt(this.look); if (!this.calm) this.camera.rotateZ(this.sx * .07);
    this.camera.fov = c.fov; this.camera.updateProjectionMatrix();
  }

  // 吹き出しの位置（画面の%）。who: 'climber' または塔の番号
  screenOf(who, out) {
    const p = who === 'climber' ? this.climber : this.tower[who], h = p.pose.hip; _p.set(h.x, h.y + .95, h.z).applyMatrix4(p.M).project(this.camera);
    out.x = _p.x * .5 + .5; out.y = .5 - _p.y * .5; return out;
  }
}
View.prototype.clingK = 0;
View.prototype.work = [0, 0, 0].map(() => ({ hip: v3(0, 0, 0), feet: [v3(0, 0, 0), v3(0, 0, 0)], hands: [v3(0, 0, 0), v3(0, 0, 0)] }));
const _q = new THREE.Quaternion(), _p = v3(0, 0, 0), _m = new THREE.Matrix4(), _one = v3(1, 1, 1);

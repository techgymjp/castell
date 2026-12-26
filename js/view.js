// 塔・登る人・カメラの見た目。sim を読むだけで、書きかえない。
import * as THREE from '../vendor/three.js';
import { People, makePose, makeLook, SHOULDER, EXPR } from './people.js';
import { buildWorld } from './world.js';

const RING = .35, SWAY = .95, THIRD = Math.PI * 2 / 3, AISLE = .12, SASH_Y = .31;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t, a = 0, b = 1) => { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); };
const turn = a => Math.atan2(Math.sin(a), Math.cos(a));
const v3 = (x, y, z) => new THREE.Vector3(x, y, z), UP = v3(0, 1, 0), col = c => new THREE.Color(c);
const flip = new THREE.Matrix4().makeRotationY(Math.PI);
const seat = (a, r) => new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(0, 0, r)).multiply(flip);
// 登り口（3つの列の外側）からの角度の差
const gap = a => Math.min(...[0, 1, 2].map(i => Math.abs(turn(a - i * THIRD - AISLE))));

export class View {
  constructor(canvas, kit, tex, lite) {
    this.lite = lite; this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; r.toneMapping = THREE.AgXToneMapping; r.toneMappingExposure = 1.3; this.dpr = Math.min(devicePixelRatio || 1, lite ? 1.35 : 2);
    this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(56, 1, .1, 140); this.world = buildWorld(this.scene, tex, { lite });
    this.climber = { pose: makePose(), look: makeLook(3, { body: 0, helmet: true, beard: .35, shirt: col('#e9e0cc'), pattern: 0, pants: col('#3b5560'), sash: col('#8c2f2a') }), M: new THREE.Matrix4() };
    // 土台の人たち
    this.base = []; let k = 40;
    for (const [q, r] of (lite ? [.78, 1.13, 1.5] : [.78, 1.13, 1.48, 1.83, 2.2]).entries()) { const n = Math.round(r * Math.PI * 2 / .43); for (let i = 0; i < n; i++) { const a = (i + (q % 2) * .5) / n * Math.PI * 2; if (gap(a) < (q ? .4 : .34)) continue; this.base.push({ a, r, k: ++k, M: seat(a + Math.sin(k * 3) * .03, r + Math.sin(k * 5) * .04), pose: makePose(), look: makeLook(k) }); } }
    this.people = new People(this.scene, kit, { max: 18 + 1 + this.base.length, shadow: true, lods: lite ? [1.7, 3.4, 7.5] : [3, 6, 12] });
    // 見物客
    const N = lite ? 70 : 210, rnd = this.world.rnd; this.folk = []; const r0 = lite ? 2.2 : 2.9;
    while (this.folk.length < N) { const a = rnd() * Math.PI * 2, r = r0 + Math.pow(rnd(), .85) * (lite ? 6.5 : 8.5); if (r < 6 && gap(a) < .5 || this.folk.some(f => Math.hypot(f.x - Math.sin(a) * r, f.z - Math.cos(a) * r) < .36)) { if (rnd() < .98) continue; } this.folk.push({ x: Math.sin(a) * r, z: Math.cos(a) * r, M: seat(a + (rnd() - .5) * .5, r), pose: makePose(), look: makeLook(100 + this.folk.length * 3), k: rnd() * 6.28 }); }
    this.crowd = new People(this.scene, kit, { max: N, shadow: false, lods: lite ? [0, 2.4, 5] : [2, 4.5, 8], fine: lite ? 2 : 1 }); this.crowdJoy = -1;
    this.cam = {}; this.camGoal = {}; this.look = v3(0, 0, 0); this.joy = 0; this.t = 0; this.sag = []; this.dir = v3(1, 0, 0); this.sideV = v3(0, 0, 1); this.frameNo = 0; this.clingK = 0;
  }
  // 塔を組み直す
  setTower(sim) {
    this.levels = sim.levels; this.TOP = this.levels * SHOULDER; this.tower = [];
    const KIND = {
      f: { shirt: col('#2f4a68'), pattern: 1, cap: col('#24384f'), beard: 1, body: 1 }, r: { shirt: col('#b9cf3f'), pattern: 0, body: 2, beard: 0 }, b: { shirt: col('#f1ece0'), pattern: 0, cap: col('#f4f1ea'), body: 0, beard: .7 }, t: { shirt: col('#c43d38'), pattern: 3, body: 3, hair: 1 },
    };
    sim.tower.who.forEach((row, t) => [...row].forEach((w, i) => { const n = t * 3 + i, look = makeLook(w === 't' ? 9 : n * 3 + 1 + this.levels, KIND[w] || {}); this.tower.push({ t, i, w, base: seat(i * THIRD, RING), pose: makePose(), look, M: new THREE.Matrix4(), yaw: 0, sneeze: 0 }); }));
    for (const p of this.tower) { // となりの人の肩に手を置く
      const inv = p.base.clone().invert(); p.grip = [1, -1].map(s => { const own = v3(s * .14, 1.07, 0).applyMatrix4(p.base); let best = null; for (const q of this.tower) if (q.t === p.t && q !== p) for (const s2 of [1, -1]) { const h = v3(s2 * .115, 1.145, -.01).applyMatrix4(q.base); if (!best || h.distanceTo(own) < best.distanceTo(own)) best = h; } return best.applyMatrix4(inv); });
    }
  }
  reset(sim) { this.setTower(sim); this.fall = null; this.joyGoal = 0; this.sinceRaise = 0; this.sinceDone = 0; this.snap = true; this.laneA = 0; this.climber.pose.exK = 1; this.pop = 0; }
  resize() { const w = innerWidth, h = innerHeight; this.renderer.setPixelRatio(this.dpr); this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.wide = clamp((w / h - .5) / 1.1); }
  // 重い端末：画素数 → 影 の順に軽くする
  lower() { if (this.dpr > .8) { this.dpr = Math.max(.8, this.dpr * .82); this.resize(); } else if (this.world.sun.castShadow) this.world.sun.castShadow = false; }

  // 高さ y での塔のずれと傾き
  frame(y, out) {
    const T = 4.48, u = clamp(y / T, 0, 1.6), d = this.lean * SWAY * Math.pow(u, 1.4) * (4 / this.levels) ** .5, e = this.lean2 * SWAY * .3 * Math.pow(u, 1.4), ang = -this.lean * SWAY * 1.4 / T * Math.pow(u, .4) * .8;
    _q.setFromAxisAngle(this.sideV, ang); _p.set(0, y, 0).addScaledVector(this.dir, d).addScaledVector(this.sideV, e); return out.compose(_p, _q, _one);
  }
  who(t, i) { return this.tower[t * 3 + i]; }

  update(dt, sim, mode) {
    this.t += dt; const t = this.t, st = sim.time, playing = mode === 'play'; this.frameNo++;
    const m = sim.move, goal = m && m.d ? m.lane * THIRD + turn(m.d * THIRD) * ease(m.t / m.dur, .15, .9) : sim.lane * THIRD; this.laneA += turn(goal - this.laneA) * (m && m.d ? 1 : Math.min(1, dt * 12)); this.camLane = (this.camLane ?? 0) + turn(this.laneA - (this.camLane ?? 0)) * (this.snap ? 1 : 1 - Math.exp(-dt * 4.5));
    const da = this.camLane + .3; this.dir.set(Math.cos(da), 0, -Math.sin(da)); this.sideV.set(Math.sin(da), 0, Math.cos(da));
    this.lean = sim.lean; this.lean2 = sim.sway * Math.sin(sim.phase * .5 + 1);
    if (sim.raised) this.sinceRaise += dt; if (sim.state === 'done') this.sinceDone += dt;
    const cheering = sim.raised && this.sinceRaise > .45 && this.sinceRaise < 3.1; this.pop = Math.max(0, (this.pop || 0) - dt * 1.4);
    this.joyGoal = cheering || sim.state === 'done' ? 1 : 0; this.joy += (Math.max(this.joyGoal, Math.min(.6, this.pop)) - this.joy) * Math.min(1, dt * 4);
    if (sim.state === 'fallen' && !this.fall) this.startFall(); if (this.fall) this.fall.t += dt;
    const P = this.people; P.begin(dt, this.camera); P.uniforms.uTime.value = this.crowd.uniforms.uTime.value = t;

    // ---- 塔の人 ----
    let y = 0; const down = this.sag, tr = this.tower.map(p => clamp(sim.weary(p.t, p.i) / .5)), avg = clamp(sim.tired / .5);
    for (let k = 0; k < this.levels; k++) { down[k] = y; const mean = (tr[k * 3] + tr[k * 3 + 1] + tr[k * 3 + 2]) / 3; y += SHOULDER - (.006 + .042 * (avg * .5 + mean * .5) * (.7 + .3 * Math.sin(st * 17 + k))); } down[this.levels] = y;
    const cy = this.climbHeight(sim), held = sim.heldTier(m ? m.to : sim.pos), lane = m ? m.toLane : sim.lane;
    this.tower.forEach((p, n) => {
      const o = p.pose, w = tr[n], s = p.t * 2.1 + p.i * 1.7, dip = SHOULDER - (down[p.t + 1] - down[p.t]); p.sneeze = Math.max(0, p.sneeze - dt * 1.6);
      if (!this.fall) {
        o.hip.set(Math.sin(st * 21 + s) * .010 * w, .698 - dip, -.01 - .03 * w); o.leanZ = .03 + .05 * w + p.sneeze * .1; o.leanX = Math.sin(st * 1.1 + s) * .008;
        for (let i = 0; i < 2; i++) { o.knee[i] = Math.sin(st * (24 + p.i) + s + i * 2) * .55 * w; o.hands[i].copy(p.grip[i]); o.feet[i].set((i ? -1 : 1) * (p.t ? .112 : .12), 0, p.t ? 0 : i ? .05 : -.04); }
        o.kneeOut = .25 + .25 * w; o.elbowOut = .5; o.elbowUp = -.8; o.elbowZ = -.1; o.toe = p.t ? .05 : .25;
        const rel = (p.i - sim.lane + 3) % 3, want = rel === 0 ? (Math.sin(st * .4 + p.t) > 0 ? 1 : -1) * .85 : rel === 1 ? 1.0 : -.62; p.yaw += (want - p.yaw) * Math.min(1, dt * 4); o.headY = p.yaw;
        o.headX = clamp((down[p.t] + 1.1 - cy) * .2, -.5, .35) + Math.sin(st * 25 + s) * .015 * w; o.stress = clamp(w * .9 + (sim.sway - .4) * .6);
        const x = w * .95 + sim.sway * .5, cue = sim.cue && sim.cue[0] === p.t && sim.cue[1] === p.i;
        o.expr = cheering || sim.state === 'done' ? EXPR.laugh : sim.sway > .62 ? EXPR.panic : x < .3 ? (n % 3 === 1 ? EXPR.smile : EXPR.calm) : x < .55 ? EXPR.strain : x < .95 ? EXPR.hard : n % 2 ? EXPR.panic : EXPR.hard;
        if (cue) { const c = .5 + .5 * Math.sin(st * 9); o.headX = -.35 - .2 * c; o.expr = EXPR.wow; } if (p.sneeze > 0) { o.headX = .75 * p.sneeze; o.expr = EXPR.hard; }
        if (o.expr < 2 && (st * .37 + s * .31) % 1 < .04) o.expr = EXPR.blink;
        this.frame(down[p.t], p.M).multiply(p.base);
      } else if (p.t === 0) { const e = ease(this.fall.t, 0, .6); o.hip.set(0, .69 - .2 * e, -.06 * e); o.expr = this.fall.t < .8 ? EXPR.wow : EXPR.laugh; o.stress = .3; o.headX = -.2; p.M.copy(p.base); if (this.fall.t > .9) o.hip.y += Math.abs(Math.sin(t * 9 + s)) * .03; }
      else this.tumble(p);
      P.draw(p.M, o, p.look, p.t === held && p.i === lane ? -1 : 0);
    });
    // ---- 登る人 ----
    if (this.fall) this.tumble(this.climber); else this.poseClimber(sim, t, avg); P.draw(this.climber.M, this.climber.pose, this.climber.look, -1);

    // ---- 土台 ----
    const catching = this.fall ? ease(this.fall.t, 0, .3) : 0, intro = playing && !this.fall ? ease(st, 0, .9) : 1;
    for (const p of this.base) {
      const o = p.pose, hop = this.joy * (sim.state === 'done' ? 1 : .55), b = Math.abs(Math.sin(t * 6.5 + p.k)) * hop; let sink = 0;
      if (this.fall) for (const f of this.fall.list) if (f.land > 0) { const d = Math.hypot(f.x - Math.sin(p.a) * p.r, f.z - Math.cos(p.a) * p.r); if (d < .6) sink = Math.max(sink, .14 * Math.exp(-f.land * 3) * Math.cos(f.land * 9)); }
      const up = Math.max(catching, hop), work = 1 - up; o.hip.set(0, .675 + b * .02 - sink - .02 * avg, -.02 - .05 * work); o.leanZ = .09 * work; o.leanX = Math.sin(t * 1.3 + p.k) * .01;
      for (let i = 0; i < 2; i++) { const s = i ? -1 : 1; o.feet[i].set(s * .1, 0, i ? .1 : -.12); o.hands[i].set(s * (.11 + .07 * up), .75 + .43 * intro + up * .32 - sink + b * .05, .36 - .24 * up); }
      o.elbowOut = .7; o.elbowUp = -.7; o.elbowZ = -.1; o.headX = -.22 - .2 * up; o.headY = Math.sin(t * .6 + p.k) * .2; o.stress = avg * .4;
      o.expr = this.fall ? (this.fall.t < .9 ? EXPR.wow : EXPR.laugh) : hop > .25 ? EXPR.laugh : sim.sway > .6 ? EXPR.wow : p.k % 3 ? EXPR.calm : EXPR.smile;
      _m.copy(p.M); if (b) _m.elements[13] += b * .1; P.draw(_m, o, p.look);
    }
    P.flush(); this.drawCrowd(dt, sim); this.world.confetti(t, dt); this.moveCamera(dt, sim, mode, cy);
    if (this.world.sun.castShadow || this.frameNo < 3) this.renderer.shadowMap.needsUpdate = !this.lite || this.frameNo % 2 === 0 || this.frameNo < 3;
    this.renderer.render(this.scene, this.camera);
  }

  // 見物客：姿勢を変えるのは沸いた時だけ。跳ねる動きは描画側で行う
  drawCrowd(dt, sim) {
    const goal = this.fall ? (this.fall.t < 1.1 ? .5 : 1) : this.joy, j = Math.round(goal * 8) / 8; this.crowd.uniforms.uHop.value = this.fall && this.fall.t < 1.1 ? 0 : goal; if (j === this.crowdJoy && this.frameNo % 90) return; this.crowdJoy = j;
    this.crowd.begin(1, this.camera);
    this.folk.forEach((f, n) => { const o = f.pose, k = f.k; o.hip.set(0, .698, 0); o.feet[0].set(.09, 0, .02); o.feet[1].set(-.09, 0, -.02); o.headX = -.28; o.headY = Math.sin(k * 3) * .15;
      for (let i = 0; i < 2; i++) { const s = i ? -1 : 1, a = n % 4 === 0 ? [.07, .98, .2] : n % 4 === 1 ? [.1, .82, .16] : [.2, .62, .05], up = j * (n % 5 === i ? .6 : 1); o.hands[i].set(s * (a[0] + (.17 - a[0]) * up), a[1] + (1.46 - a[1]) * up, a[2] + (.06 - a[2]) * up); }
      o.elbowOut = .6; o.expr = j > .3 ? (this.fall && this.fall.t < 1.1 ? EXPR.wow : EXPR.laugh) : sim.sway > .6 ? EXPR.wow : n % 3 ? EXPR.calm : EXPR.smile; o.exK = 1; o.exB = o.expr; this.crowd.draw(f.M, o, f.look); }); this.crowd.flush();
  }

  // 位置 p にいる時の手・足・腰（列の中心線から見た座標。zは外向き）
  anchors(p, out) {
    const D = this.sag, b = D[p], set = (h, f, a) => { out.hip.set(...h); for (let i = 0; i < 2; i++) { const s = i ? -1 : 1; out.feet[i].set(s * f[0], f[1], f[2]); out.hands[i].set(s * a[0], a[1], a[2]); } return out; };
    if (p === 0) return set([0, .695, RING + .56], [.1, 0, RING + .56], [.12, .98, RING + .2]);
    if (p === this.levels) return set([0, b + .665, RING - .01], [.112, b, RING], [.36, b + .92, RING - .04]);
    return set([0, b + .31, RING + .27], [.09, b - SASH_Y, RING + .19], [.125, b + 1.13, RING + .05]);
  }
  climbHeight(sim) { const D = this.sag, f = p => p ? D[p] - (p === this.levels ? 0 : SASH_Y) : 0, m = sim.move; return m ? f(m.from) + (f(m.to) - f(m.from)) * ease(m.t / m.dur, .2, .85) : f(sim.pos); }

  poseClimber(sim, t, weary) {
    const c = this.climber, o = c.pose, m = sim.move, W = this.work, a = this.anchors(m ? m.from : sim.pos, W[0]), out = W[2], side = m && m.d; out.hip.copy(a.hip); for (let i = 0; i < 2; i++) { out.feet[i].copy(a.feet[i]); out.hands[i].copy(a.hands[i]); }
    let lead = 0;
    if (side) { // 横へ移る：先に手と足をのばし、体があとから追う
      const k = m.t / m.dur, r = Math.sin(ease(k) * Math.PI); lead = m.d * r * .16; const near = m.d > 0 ? 0 : 1; out.hip.y -= r * .05; out.hip.z -= r * .04;
      for (let i = 0; i < 2; i++) { const e = i === near ? r : r * .35; out.hands[i].x += m.d * .16 * e * (i === near ? 1 : -.6); out.hands[i].y += .05 * r; out.feet[i].x += m.d * .1 * e * (i === near ? 1 : -.6); out.feet[i].z -= r * .02; }
    } else if (m) {
      const b = this.anchors(m.to, W[1]), k = m.t / m.dur, up = m.to > m.from, H = up ? [[0, .35], [.2, .55]] : [[.45, .8], [.62, 1]], F = up ? [[.4, .75], [.6, 1]] : [[0, .4], [.2, .6]], B = up ? [.22, .85] : [.15, .8];
      let e = ease(k, ...B); out.hip.lerp(b.hip, e); out.hip.z += Math.sin(e * Math.PI) * .07; lead = Math.sin(k * Math.PI * 2) * .06;
      for (let i = 0; i < 2; i++) { e = ease(k, ...H[i]); out.hands[i].lerp(b.hands[i], e); out.hands[i].z += Math.sin(e * Math.PI) * .07; e = ease(k, ...F[i]); out.feet[i].lerp(b.feet[i], e); out.feet[i].z += Math.sin(e * Math.PI) * .1; }
    }
    const cling = sim.holding && !m && sim.pos > 0, top = sim.atTop; this.clingK += ((cling ? 1 : 0) - this.clingK) * .2; out.hip.y -= this.clingK * (top ? .24 : .03); out.hip.z -= top ? 0 : this.clingK * .07;
    if (top) for (let i = 0; i < 2; i++) { out.hands[i].y += Math.sin(sim.phase * 2 + i * 3) * .08 * (.4 + sim.sway) - this.clingK * .4; out.hands[i].x *= 1 - this.clingK * .4; }
    out.hip.y += Math.sin(t * 4) * .004; const yb = out.hip.y, L = (v, w) => v.set(-w.x, w.y - yb, -w.z); L(o.hip, out.hip); for (let i = 0; i < 2; i++) { L(o.feet[i], out.feet[1 - i]); L(o.hands[i], out.hands[1 - i]); o.knee[i] = Math.sin(t * 20 + i) * .1 * weary; }
    const ground = sim.pos === 0 && !m; o.kneeOut = top || ground ? .25 : .9; o.toe = top || ground ? .1 : .45; o.footPitch = top || ground ? 0 : -.15; o.elbowOut = .8; o.elbowUp = -.9; o.elbowZ = -.4; o.leanX = -lead; o.leanZ = top ? .03 + this.clingK * .25 : ground ? 0 : .07 + this.clingK * .06;
    o.headY = side ? -m.d * .7 * Math.sin(Math.PI * m.t / m.dur) : 0; o.headX = sim.raised ? .45 : -.4; o.stress = clamp(weary * .4 + sim.sway * .4); o.expr = sim.sway > .6 ? EXPR.panic : sim.sway > .4 ? EXPR.strain : EXPR.calm;
    if (top && sim.raised) {
      const e = ease(this.sinceRaise, 0, .4) * (1 - ease(this.sinceRaise, 3, 3.5)); _p.set(-.12, .8, -RING - .02); o.hands[1].lerp(_p, e); o.elbowUp = -.9 + e; const joy = this.sinceRaise < 2.9; o.headX = joy ? -.25 : .6; o.headY = joy ? .45 : 0; o.expr = joy ? EXPR.laugh : EXPR.wow;
    } else if (top) { o.headX = .05; o.expr = EXPR.smile; }
    this.frame(yb, c.M); _m.makeRotationY(this.laneA); c.M.multiply(_m); let yaw = Math.PI;
    if (sim.state === 'done') { // 地面でふり返って喜ぶ
      const k = ease(this.sinceDone, .1, .7), j = Math.abs(Math.sin(this.sinceDone * 6)) * .16 * k; yaw = Math.PI + (Math.PI + .2) * k; o.hip.set(0, 0, 0); for (let i = 0; i < 2; i++) { const s = i ? -1 : 1; o.feet[i].set(s * .1, -.69, 0); o.hands[i].set(s * (.2 + .05 * Math.sin(t * 9)), .1 + .68 * k, .04); }
      o.headX = -.1; o.headY = 0; o.leanZ = 0; o.elbowUp = 0; o.expr = EXPR.laugh; c.M.makeRotationY(this.laneA).multiply(_m.makeTranslation(.12 * k, .69 + j, RING + .56 + .2 * k));
    }
    c.M.multiply(_m.makeRotationY(yaw));
  }

  startFall() {
    const f = this.fall = { t: 0, list: [] }, all = [this.climber, ...this.tower.filter(p => p.t > 0).reverse()], n = all.length;
    all.forEach((p, i) => {
      const me = p === this.climber, c = v3(0, me ? 0 : .7, me ? p.pose.hip.z : 0).applyMatrix4(p.M), q0 = new THREE.Quaternion().setFromRotationMatrix(p.M);
      let a = me ? this.laneA + .72 : i * 2.399 + .4, r = me ? 1.12 : .82 + (i % 3) * (this.lite ? .26 : .42); for (let k = 0; k < 9 && gap(a) < .42; k++) a += .16;
      const q1 = new THREE.Quaternion().setFromAxisAngle(UP, a + (i % 2 ? .5 : -.4)).multiply(new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), -Math.PI / 2 + .1)), q2 = new THREE.Quaternion().setFromAxisAngle(UP, this.laneA + .1 + (i - n / 2) * .1);
      p.fall = { c, q0, q1, q2, x: Math.sin(a) * r, z: Math.cos(a) * r, y: 1.46 + (i > 9 ? .16 : 0), delay: (i % 4) * .07, dur: .55 + c.y * .13, land: 0, i }; f.list.push(p.fall); if (me) p.pose.hip.set(0, .69, 0);
    });
  }
  tumble(p) {
    const s = p.fall, o = p.pose, T = this.fall.t, u = clamp((T - s.delay) / s.dur), h = .4; s.land = Math.max(0, T - s.delay - s.dur); _p.set(s.c.x + (s.x - s.c.x) * u, s.c.y + (s.y - s.c.y) * u + 4 * h * u * (1 - u), s.c.z + (s.z - s.c.z) * u);
    if (u >= 1) _p.y += .3 * Math.exp(-s.land * 2.6) * Math.abs(Math.sin(s.land * 6)) - .12 * Math.exp(-s.land * 6) * Math.sin(Math.min(Math.PI, s.land * 12));
    _q.copy(s.q0).slerp(s.q1, ease(u)); const w = (s.i % 4) * .12, sit = ease(s.land, .55 + w, 1.05 + w); if (sit) _q.slerp(s.q2, sit);
    const lerp = (v, x, y, z) => { v.x += (x - v.x) * .18; v.y += (y - v.y) * .18; v.z += (z - v.z) * .18; }, wave = Math.sin(this.t * 10 + s.i) * .07; o.leanZ = -.03 * sit; o.leanX = 0; o.knee[0] = o.knee[1] = 0; o.footPitch = 0; lerp(o.hip, 0, .69, 0);
    for (let i = 0; i < 2; i++) { const g = i ? -1 : 1; lerp(o.feet[i], g * .15, .06 + .5 * sit, .03 + .46 * sit); lerp(o.hands[i], g * (.36 - .1 * sit), 1.15 + .25 * sit + wave * (1 + sit), .08); }
    o.headX = -.05; o.headY = 0; o.stress = .2; o.expr = s.land > .12 ? EXPR.laugh : EXPR.wow; o.elbowUp = -.3; p.M.compose(_p, _q, _one).multiply(_m.makeTranslation(0, -.7, 0));
  }

  moveCamera(dt, sim, mode, cy) {
    const g = this.camGoal, w = this.wide, up = clamp(cy / this.TOP); let speed = 3, lane = this.camLane;
    if (mode === 'title') { Object.assign(g, { az: AISLE + .22 + Math.sin(this.t * .13) * .3, dist: 6.6, y: 2.5, lookY: 2.5 + w * .5, r: 0, fov: 58 - w * 14 }); lane = 0; }
    else if (this.fall) { Object.assign(g, { az: AISLE + .1, dist: 4.9 - w * .4, y: 3.7, lookY: 1.05 - (1 - w) * .75, r: 0, fov: 56 - w * 10 }); speed = 3.4; }
    else if (sim.state === 'done') { Object.assign(g, { az: AISLE + .04, dist: 3.7, y: 1.55, lookY: .18 + w * .75, r: .8, fov: 50 - w * 8 }); speed = 2.6; }
    else if (sim.raised && this.sinceRaise < 3.1) { Object.assign(g, { az: AISLE + 1.05 + this.sinceRaise * .12, dist: 3.7, y: cy + .55, lookY: cy + .5, r: .2, fov: 56 - w * 10 }); speed = 2.6; }
    else if (sim.raised) { Object.assign(g, { az: AISLE + .2 - .16 * up, dist: 2.75 - .35 * up, y: cy + 1.95 + .5 * up, lookY: cy + .28 - .75 * up, r: .55, fov: 62 + 9 * up - w * 13 }); speed = this.sinceRaise < 4.6 ? 2.2 : 3.4; }
    else Object.assign(g, { az: AISLE + .32 - .3 * up, dist: 3.35 - .45 * up, y: cy + 1.85, lookY: cy + .85 - .3 * up, r: .4, fov: 58 + 8 * up - w * 12 });
    const k = this.snap ? 1 : 1 - Math.exp(-dt * speed); for (const n in g) this.cam[n] = (this.cam[n] ?? g[n]) + (g[n] - (this.cam[n] ?? g[n])) * k; this.snap = false;
    const c = this.cam, live = mode === 'play' && !this.fall && sim.state === 'play', u = Math.pow(clamp(cy / 4.48 + .1, 0, 1.5), 1.4), sx = live ? this.lean * SWAY * u * (4 / this.levels) ** .5 : 0; this.sx = (this.sx || 0) + (sx - (this.sx || 0)) * Math.min(1, dt * 8);
    const a = lane + c.az; this.camera.position.set(Math.sin(a) * c.dist, c.y, Math.cos(a) * c.dist).addScaledVector(this.dir, this.sx * .55); this.look.set(Math.sin(lane) * c.r * .6, c.lookY, Math.cos(lane) * c.r * .6).addScaledVector(this.dir, this.sx * .7);
    this.camera.up.set(0, 1, 0); this.camera.lookAt(this.look); if (!this.calm) this.camera.rotateZ(this.sx * .08); this.camera.fov = c.fov; this.camera.updateProjectionMatrix();
  }

  // 吹き出しの位置（画面の%）。who: 'climber' または塔の番号
  screenOf(who, out) { const p = who === 'climber' ? this.climber : this.tower[who], h = p.pose.hip; _p.set(h.x, h.y + .68, h.z).applyMatrix4(p.M).project(this.camera); out.x = _p.x * .5 + .5; out.y = .5 - _p.y * .5; return out; }
}
View.prototype.work = [0, 0, 0].map(() => ({ hip: v3(0, 0, 0), feet: [v3(0, 0, 0), v3(0, 0, 0)], hands: [v3(0, 0, 0), v3(0, 0, 0)] }));
const _q = new THREE.Quaternion(), _p = v3(0, 0, 0), _m = new THREE.Matrix4(), _one = v3(1, 1, 1);

// 人の体。丸・筒などの部品を種類ごとに一括で描く（端末の負担を小さくするため）。
import * as THREE from '../vendor/three.js';

export const EXPR = { calm: 0, smile: 1, strain: 2, hard: 3, panic: 4, laugh: 5, blink: 6, wow: 7 };
const UPPER_ARM = .29, FORE_ARM = .29, THIGH = .36, SHIN = .35;
export const SHOULDER = 1.12;     // 足の裏から肩まで
export const STYLES = 4;

// ---- 顔（表情8 × 顔つき4）を1枚の絵にまとめる ----
function faceAtlas(size) {
  const c = document.createElement('canvas'); c.width = size * 8; c.height = size * STYLES;
  const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round';
  const INK = '#3a2320';
  for (let row = 0; row < STYLES; row++) for (let e = 0; e < 8; e++) {
    g.save(); g.translate(e * size, row * size); g.scale(size / 128, size / 128);
    g.beginPath(); g.rect(1, 1, 126, 126); g.clip();
    const line = (w, pts, col = INK) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => p.length === 2 ? (i ? g.lineTo(...p) : g.moveTo(...p)) : g.quadraticCurveTo(...p)); g.stroke(); };
    const oval = (x, y, rx, ry, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
    // ほお
    const hot = [.28, .4, .5, .62, .55, .5, .3, .4][e];
    oval(25, 74, 12, 9, `rgba(226,84,62,${hot})`); oval(103, 74, 12, 9, `rgba(226,84,62,${hot})`);
    // ひげ・しわ（全員が大人とわかる顔つき）
    const hair = ['#4a2f22', '#8b8178', '#2b2020', '#7a4322'][row];
    if (row === 1) { g.fillStyle = hair; g.beginPath(); g.moveTo(22, 78); g.quadraticCurveTo(64, 70, 106, 78); g.quadraticCurveTo(100, 126, 64, 126); g.quadraticCurveTo(28, 126, 22, 78); g.fill(); oval(64, 96, 21, 15, '#d99b77'); }
    if (row === 3) { g.fillStyle = 'rgba(90,60,50,.20)'; g.beginPath(); g.ellipse(64, 100, 36, 24, 0, 0, 7); g.fill(); }
    // まゆ
    const b = [[48, 48], [45, 45], [52, 46], [55, 43], [40, 48], [42, 42], [48, 48], [38, 38]][e]; // 内側, 外側
    const inner = e === 4 ? 36 : b[0], outer = e === 4 ? 47 : b[1];
    const bw = row === 2 ? 4 : 7;
    line(bw, [[26, outer], [38, Math.min(inner, outer) - 3, 50, inner]], hair); line(bw, [[102, outer], [90, Math.min(inner, outer) - 3, 78, inner]], hair);
    // 目
    for (const [x, s] of [[39, 1], [89, -1]]) {
      if (e === 0 || e === 1) { oval(x, 64, 6.5, 8.5, INK); oval(x + 2, 61, 2.3, 2.6, '#fff'); }
      if (e === 2) { oval(x, 65, 7, 5.5, INK); line(4, [[x - 9, 60 - s], [x + 9, 60 + s]]); }
      if (e === 3) line(5.5, [[x - 9 * s, 57], [x + 7 * s, 65], [x - 9 * s, 72]]);
      if (e === 4) { oval(x, 64, 12, 14, '#fff'); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); oval(x, 66, 4, 5, INK); }
      if (e === 5) line(5.5, [[x - 10, 68], [x, 53, x + 10, 68]]);
      if (e === 6) line(5, [[x - 9, 64], [x, 69, x + 9, 64]]);
      if (e === 7) { oval(x, 63, 9, 11, INK); oval(x + 3, 59, 3.4, 4, '#fff'); }
      if (row === 2 && e !== 3 && e !== 5) line(3.5, [[x - 10 * s, 58], [x - 15 * s, 53]]);
    }
    if (row === 3) for (const x of [39, 89]) { g.strokeStyle = '#6b4a2a'; g.lineWidth = 3.5; g.beginPath(); g.arc(x, 64, 17, 0, 7); g.stroke(); }
    if (row === 3) line(3.5, [[56, 63], [64, 59, 72, 63]], '#6b4a2a');
    // 口
    const my = 97;
    if (e === 0 || e === 6) line(5, [[52, my], [64, my + 6, 76, my]]);
    if (e === 1) line(5.5, [[46, my - 3], [64, my + 14, 82, my - 3]]);
    if (e === 2) line(5, [[50, my + 2], [57, my - 4, 64, my + 1], [71, my + 6, 78, my]]);
    if (e === 3) { g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(44, my - 9, 40, 17, 7); g.fill(); g.stroke(); line(2.5, [[45, my], [83, my]]); line(2.5, [[58, my - 8], [58, my + 7]]); line(2.5, [[71, my - 8], [71, my + 7]]); }
    if (e === 4) { g.fillStyle = '#7c2430'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(46, my + 9); g.quadraticCurveTo(50, my - 12, 64, my - 10); g.quadraticCurveTo(78, my - 12, 82, my + 9); g.quadraticCurveTo(73, my + 2, 64, my + 8); g.quadraticCurveTo(55, my + 2, 46, my + 9); g.fill(); g.stroke(); }
    if (e === 5) { g.fillStyle = '#7c2430'; g.beginPath(); g.moveTo(42, my - 9); g.lineTo(86, my - 9); g.quadraticCurveTo(82, my + 19, 64, my + 19); g.quadraticCurveTo(46, my + 19, 42, my - 9); g.fill(); g.fillStyle = '#fff'; g.fillRect(48, my - 9, 32, 6); }
    if (e === 7) oval(64, my + 3, 9, 12, '#7c2430');
    if (row === 0 || row === 3) { g.fillStyle = hair; g.beginPath(); g.moveTo(64, 82); g.quadraticCurveTo(48, 76, 36, 90); g.quadraticCurveTo(52, 95, 64, 88); g.quadraticCurveTo(76, 95, 92, 90); g.quadraticCurveTo(80, 76, 64, 82); g.fill(); }
    // 汗
    if (e >= 2 && e <= 4) for (const [x, y, r] of e === 2 ? [[108, 42, 5]] : [[110, 38, 6], [17, 46, 5]]) { g.fillStyle = '#8fd3ee'; g.beginPath(); g.moveTo(x, y - r * 2); g.quadraticCurveTo(x + r * 1.5, y, x, y + r); g.quadraticCurveTo(x - r * 1.5, y, x, y - r * 2); g.fill(); }
    g.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 2; return t;
}

class Batch {
  constructor(scene, geo, mat, max, shadow) {
    const m = this.mesh = new THREE.InstancedMesh(geo, mat, max);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.setColorAt(0, new THREE.Color(1, 1, 1)); m.instanceColor.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false; m.castShadow = shadow; this.max = max; this.n = 0; scene.add(m);
  }
  add(matrix, color) {
    if (this.n >= this.max) return -1;
    matrix.toArray(this.mesh.instanceMatrix.array, this.n * 16);
    color.toArray(this.mesh.instanceColor.array, this.n * 3);
    return this.n++;
  }
  flush() {
    const m = this.mesh; m.count = this.n;
    for (const [a, k] of [[m.instanceMatrix, 16], [m.instanceColor, 3]]) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * k); a.needsUpdate = true; }
    this.n = 0;
  }
}

const V = () => new THREE.Vector3();
const _x = V(), _y = V(), _z = V(), _d = V(), _m = new THREE.Matrix4(), _r = new THREE.Matrix4();
const WHITE = new THREE.Color(1, 1, 1), HELMET = new THREE.Color('#ffb91f'), STRAP = new THREE.Color('#5b3420');

export class People {
  constructor(scene, { lite, max }) {
    const s = lite ? 0 : 1, sh = !lite;
    const mat = new THREE.MeshLambertMaterial();
    const ball = new THREE.SphereGeometry(1, s ? 16 : 10, s ? 12 : 8);
    const limb = new THREE.CylinderGeometry(1, .88, 1, s ? 10 : 6, 1, true);
    const body = new THREE.LatheGeometry([[0, -.06], [.72, -.04], [.98, .12], [1, .35], [.96, .62], [1, .82], [.78, .97], [.35, 1.04], [0, 1.05]].map(p => new THREE.Vector2(...p)), s ? 14 : 9);
    const cap = new THREE.SphereGeometry(1, s ? 16 : 10, s ? 7 : 5, 0, Math.PI * 2, 0, Math.PI * .52);
    const face = new THREE.SphereGeometry(1, 8, 6, Math.PI * .5 - .92, 1.84, Math.PI * .5 - .72, 1.62);
    const sash = new THREE.CylinderGeometry(1, 1.02, 1, s ? 14 : 9, 1, true);
    const n = max;
    this.ball = new Batch(scene, ball, mat, n * 11, sh);
    this.limb = new Batch(scene, limb, mat, n * 8, sh);
    this.body = new Batch(scene, body, mat, n, sh);
    this.cap = new Batch(scene, cap, mat, n * 2, sh);
    this.sash = new Batch(scene, sash, mat, n + 2, false);
    const fm = new THREE.MeshLambertMaterial({ map: faceAtlas(lite ? 96 : 160), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
    this.cell = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2).setUsage(THREE.DynamicDrawUsage);
    face.setAttribute('cell', this.cell);
    fm.onBeforeCompile = sh => {
      sh.vertexShader = 'attribute vec2 cell;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv = vec2((uv.x + cell.x) / 8.0, (uv.y + ' + (STYLES - 1) + '.0 - cell.y) / ' + STYLES + '.0);');
    };
    this.face = new Batch(scene, face, fm, n, false);
  }
  flush() { for (const k of ['ball', 'limb', 'body', 'cap', 'sash', 'face']) this[k].flush(); this.cell.needsUpdate = true; }

  // a から b へ向く部品。sx/sz は太さ
  bar(batch, M, a, b, sx, sz, color, len) {
    _y.subVectors(b, a); const l = _y.length() || 1e-4; _y.multiplyScalar(1 / l);
    _x.set(1, 0, 0).addScaledVector(_y, -_y.x); if (_x.lengthSq() < 1e-3) _x.set(0, 0, 1).addScaledVector(_y, -_y.z); _x.normalize();
    _z.crossVectors(_x, _y); const L = len ?? l;
    _m.makeBasis(_x.multiplyScalar(sx), _y.multiplyScalar(L), _z.multiplyScalar(sz));
    const mid = batch === this.limb || batch === this.sash;
    _m.setPosition(mid ? (a.x + b.x) / 2 : a.x, mid ? (a.y + b.y) / 2 : a.y, mid ? (a.z + b.z) / 2 : a.z);
    batch.add(_r.multiplyMatrices(M, _m), color);
  }
  dot(M, p, rx, ry, rz, color) { _m.makeScale(rx, ry, rz).setPosition(p.x, p.y, p.z); this.ball.add(_r.multiplyMatrices(M, _m), color); }

  joint(out, a, b, l1, l2, px, py, pz) {
    _d.subVectors(b, a); let d = _d.length() || 1e-4; const max = (l1 + l2) * .995;
    if (d > max) { b.copy(a).addScaledVector(_d, max / d); d = max; _d.subVectors(b, a); }
    _d.multiplyScalar(1 / d);
    const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
    _x.set(px, py, pz).addScaledVector(_d, -(px * _d.x + py * _d.y + pz * _d.z)).normalize();
    return out.copy(a).addScaledVector(_d, k).addScaledVector(_x, h);
  }

  // p: 姿勢（makePose） / w: 見た目（makeLook） / M: 立っている場所。体の正面は +z
  draw(M, p, w, simple) {
    const hip = p.hip, neck = _neck.set(hip.x + p.leanX, hip.y + .47, hip.z + p.leanZ);
    this.bar(this.body, M, hip, neck, .255 * w.girth, .19 * w.girth, w.shirt, .5);
    _a.lerpVectors(hip, neck, -.02); _b.lerpVectors(hip, neck, .26);
    this.bar(this.sash, M, _a, _b, .262 * w.girth, .2 * w.girth, w.sash);
    for (let i = 0; i < 2; i++) {
      const s = i ? -1 : 1;
      // 脚
      _a.set(hip.x + s * .115, hip.y + .02, hip.z); _b.copy(p.feet[i]); _b.y += .05;
      this.joint(_j, _a, _b, THIGH, SHIN, s * p.kneeOut + p.knee[i], 0, 1);
      this.bar(this.limb, M, _j, _a, .098, .1, w.pants); this.bar(this.limb, M, _b, _j, .078, .08, w.pants);
      if (!simple) this.dot(M, _j, .092, .092, .094, w.pants);
      _c.set(_b.x, _b.y - .005, _b.z + .05); this.dot(M, _c, .075, .055, .125, w.shoe);
      // 腕
      _a.set(neck.x + s * .245 * w.girth, neck.y - .055, neck.z); _b.copy(p.hands[i]);
      this.joint(_j, _a, _b, UPPER_ARM * p.reach[i], FORE_ARM * p.reach[i], s * p.elbowOut, p.elbowUp, p.elbowZ);
      if (!simple) { this.dot(M, _a, .092, .092, .092, w.sleeve); this.dot(M, _j, .066, .066, .066, w.sleeve); }
      this.bar(this.limb, M, _j, _a, .08, .08, w.sleeve); this.bar(this.limb, M, _b, _j, .058, .058, w.skin);
      this.dot(M, _b, .073, .073, .073, w.skin);
    }
    // 頭
    _e.set(p.headX, p.headY, p.headZ, 'YXZ'); _H.makeRotationFromEuler(_e);
    _a.set(0, .235, .03).applyMatrix4(_H).add(neck); _H.setPosition(_a); _H.premultiply(M);
    const R = .225;
    const put = (batch, x, y, z, sx, sy, sz, col, rx = 0) => { _m.makeRotationX(rx); _m.scale(_x.set(sx, sy, sz)); _m.setPosition(x, y, z); return batch.add(_r.multiplyMatrices(_H, _m), col); };
    put(this.ball, 0, 0, 0, R, R * 1.03, R * .97, w.skin);
    const id = put(this.face, 0, 0, 0, R * 1.012, R * 1.04, R * .985, WHITE);
    if (id >= 0) { this.cell.array[id * 2] = p.expr; this.cell.array[id * 2 + 1] = w.face; }
    if (w.helmet) {
      put(this.cap, 0, .035, -.012, R * 1.2, R * 1.12, R * 1.24, HELMET, -.1);
      put(this.ball, 0, .075, -.015, .035, R * 1.03, R * 1.22, WHITE, -.1);
      put(this.sash, 0, .0, 0, R * 1.03, .028, R * 1.02, STRAP);
    } else {
      put(this.cap, 0, .014, -.022, R * 1.1, R * 1.09, R * 1.09, w.hair, -.42);
      if (w.top === 1) put(this.ball, 0, .13, -.2, .085, .085, .085, w.hair);
      if (w.top === 2) put(this.ball, .03, .21, -.03, .225, .075, .215, w.hat);
      if (w.top === 3) { put(this.cap, 0, .05, -.02, R * 1.16, R * 1.08, R * 1.16, w.hat, -.3); put(this.ball, .0, .0, -.24, .06, .045, .05, w.hat); }
    }
  }
}
const _neck = V(), _a = V(), _b = V(), _c = V(), _j = V(), _e = new THREE.Euler(), _H = new THREE.Matrix4();

export const makePose = () => ({
  hip: new THREE.Vector3(0, .64, 0), leanX: 0, leanZ: 0,
  feet: [new THREE.Vector3(.13, 0, 0), new THREE.Vector3(-.13, 0, 0)], knee: [0, 0], kneeOut: .25,
  hands: [new THREE.Vector3(.36, .6, .06), new THREE.Vector3(-.36, .6, .06)], reach: [1, 1], elbowOut: .7, elbowUp: -.4, elbowZ: -.5,
  headX: 0, headY: 0, headZ: 0, expr: 0,
});

// 服は一人ずつばらばら。そろいの単色シャツ（実在のチームや体操服に見えるもの）にしない
const C = a => a.map(c => new THREE.Color(c));
const SHIRT = C(['#4f9c94', '#d9694a', '#e3b04b', '#7b8fc4', '#a8636f', '#8aa866', '#c98a5a', '#5d7f9e', '#d98f9b']);
const SLEEVE = C(['#f6ead2', '#efe0c4', '#f3e7da', '#e9dcc0']);
const PANTS = C(['#6d5a4c', '#4e5668', '#8a7358', '#5b4a50', '#75705f']);
const SKIN = C(['#f0b98f', '#d99a6c', '#f4c9a4', '#b87a50', '#e5aa7c', '#9a6240']);
const HAIR = C(['#4a2f22', '#8b8178', '#2b2020', '#7a4322']);
const SASH = C(['#5a2f4f', '#3d3a5c', '#6b2f34', '#2f4c4a']);
const SHOE = C(['#efe4cf', '#c9a77a', '#7c4a35']);
export function makeLook(i, extra) {
  const pick = (a, k) => a[(i * k + (i >> 2)) % a.length], face = (i * 3 + (i >> 2)) % 4;
  return { shirt: pick(SHIRT, 5), sleeve: pick(SLEEVE, 3), pants: pick(PANTS, 3), skin: pick(SKIN, 5), hair: HAIR[face], face, sash: pick(SASH, 3), shoe: pick(SHOE, 2), hat: pick(SHIRT, 7), top: face === 2 ? 1 : [0, 2, 0, 3][i % 4], girth: 1 + ((i * 7) % 5) * .035, helmet: false, ...extra };
}

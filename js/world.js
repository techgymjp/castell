// 夕方の石畳の広場。動かないものは最初に1回だけ作り、種類ごとに1つにまとめる。
import * as THREE from '../vendor/three.js';

const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(4242); // 配置用の決まった並び（遊びには影響しない）
const col = c => new THREE.Color(c);

export async function loadWorld(base = 'assets/') {
  const L = new THREE.TextureLoader(), get = (n, srgb = true) => new Promise((ok, ng) => L.load(`${base}${n}.webp`, t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; ok(t); }, undefined, ng));
  const [stone, stoneN, wall, roof, sky] = await Promise.all([get('stone_color'), get('stone_normal', false), get('wall'), get('roof'), get('sky')]); return { stone, stoneN, wall, roof, sky };
}

// 直方体を集めて1つの形にする。模様は実寸で貼る
class Boxes {
  constructor(tile = 1) { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; this.tile = tile; }
  add(M, x, y, z, w, h, d, c, skip = '') {
    const F = [['z+', [0, 0, 1], [1, 0, 0], [0, 1, 0], w, h, d], ['z-', [0, 0, -1], [-1, 0, 0], [0, 1, 0], w, h, d], ['x+', [1, 0, 0], [0, 0, -1], [0, 1, 0], d, h, w], ['x-', [-1, 0, 0], [0, 0, 1], [0, 1, 0], d, h, w], ['y+', [0, 1, 0], [1, 0, 0], [0, 0, -1], w, d, h], ['y-', [0, -1, 0], [1, 0, 0], [0, 0, 1], w, d, h]];
    for (const [k, n, a, b, s, t, o] of F) { if (skip.includes(k)) continue; const at = this.p.length / 3; for (const [u, v] of [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]]) { _v.set(x + n[0] * o / 2 + a[0] * u * s + b[0] * v * t, y + n[1] * o / 2 + a[1] * u * s + b[1] * v * t, z + n[2] * o / 2 + a[2] * u * s + b[2] * v * t).applyMatrix4(M); this.p.push(_v.x, _v.y, _v.z); _v.set(...n).transformDirection(M); this.n.push(_v.x, _v.y, _v.z); this.u.push((u * s + x + z) / this.tile, (v * t + y) / this.tile); this.c.push(c.r, c.g, c.b); } this.i.push(at, at + 1, at + 2, at, at + 2, at + 3); }
  }
  quad(M, a, b, c, d, color, uv) { const at = this.p.length / 3, P = [a, b, c, d].map(q => new THREE.Vector3(...q).applyMatrix4(M)), n = P[1].clone().sub(P[0]).cross(P[3].clone().sub(P[0])).normalize(); P.forEach((q, i) => { this.p.push(q.x, q.y, q.z); this.n.push(n.x, n.y, n.z); this.u.push(uv[i][0], uv[i][1]); this.c.push(color.r, color.g, color.b); }); this.i.push(at, at + 1, at + 2, at, at + 2, at + 3); }
  mesh(mat) { const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.u, 2], ['color', this.c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); g.setIndex(this.i); mat.vertexColors = true; return new THREE.Mesh(g, mat); }
}
const _v = new THREE.Vector3();

export function buildWorld(scene, tex, { lite }) {
  scene.background = col('#e9c9a0'); scene.fog = new THREE.Fog('#e6c7a2', 16, 75);
  scene.add(new THREE.HemisphereLight('#cfe0f5', '#93704f', 1.55));
  const sun = new THREE.DirectionalLight('#ffd9a6', 4.3); sun.position.set(-7, 9.5, 8); sun.target.position.set(0, 2, 0); scene.add(sun, sun.target); sun.castShadow = true;
  const sm = lite ? 1024 : 2048; sun.shadow.mapSize.set(sm, sm); sun.shadow.bias = -.0006; sun.shadow.normalBias = .014; const R = lite ? 3.4 : 5.6; Object.assign(sun.shadow.camera, { left: -R, right: R, top: 6.2, bottom: -4.4, near: 1, far: 30 });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(80, 32, 12, 0, Math.PI * 2, 0, Math.PI * .5), new THREE.MeshBasicMaterial({ map: tex.sky, side: THREE.BackSide, fog: false, toneMapped: false })); sky.rotation.y = 2.4; scene.add(sky);

  tex.stone.repeat.set(29, 29); tex.stoneN.repeat.set(29, 29); tex.stone.anisotropy = tex.stoneN.anisotropy = lite ? 4 : 12;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(56, 56), new THREE.MeshStandardMaterial({ map: tex.stone, normalMap: tex.stoneN, roughness: .82, color: '#e8dccb' })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // 人だかりの下は、光が届かず暗い
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 6, 64, 64, 63); gr.addColorStop(0, 'rgba(24,14,10,.66)'); gr.addColorStop(.55, 'rgba(24,14,10,.4)'); gr.addColorStop(1, 'rgba(24,14,10,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false })); shade.rotation.x = -Math.PI / 2; shade.position.y = .006; scene.add(shade);

  // ---- 建物 ----
  const W = new Boxes(4.2), T = new Boxes(1), RF = new Boxes(1), GL = new Boxes(1), D = 15.5, WD = 6.2;
  const tint = ['#e2bb84', '#cf9a72', '#eadbbd', '#c58a68', '#dcc09a', '#d8b48e', '#e6cfa4'].map(col), shut = ['#5f7564', '#4f6672', '#7a5a3e', '#6d7a58'].map(col), stone = col('#c9b99f'), dark = col('#2b2f35'), iron = col('#26221f'), wood = col('#5b3d28'), warm = col('#ffcf87');
  for (let side = 0; side < 4; side++) for (let i = 0; i < 5; i++) {
    const h = 7.4 + rnd() * 3.2, floors = h > 9 ? 3 : 2, k = side * 5 + i, c = tint[(k * 3 + side) % 7], M = new THREE.Matrix4().makeRotationY(side * Math.PI / 2).multiply(new THREE.Matrix4().makeTranslation((i - 2) * WD, 0, -D - rnd() * .35)), s = shut[(k * 5 + 1) % 4], g0 = 2.75, fh = (h - g0 - .5) / floors;
    W.add(M, 0, h / 2, -2, WD, h, 4, c, 'y-z-'); T.add(M, 0, .28, .05, WD, .56, .12, stone, 'z-y-'); T.add(M, 0, g0, .07, WD, .16, .2, stone, 'z-'); T.add(M, 0, h - .06, .2, WD + .1, .2, .5, stone, 'z-'); T.add(M, 0, h - .24, .1, WD, .12, .26, stone, 'z-');
    RF.quad(M, [WD / 2, h, -4.3], [-WD / 2, h, -4.3], [-WD / 2, h + 1.25, -2.2], [WD / 2, h + 1.25, -2.2], col('#ffffff'), [[0, 0], [2, 0], [2, .9], [0, .9]]);
    RF.quad(M, [-WD / 2 - .12, h, .52], [WD / 2 + .12, h, .52], [WD / 2 + .12, h + 1.25, -2.2], [-WD / 2 - .12, h + 1.25, -2.2], col('#ffffff'), [[0, 0], [2, 0], [2, 1.1], [0, 1.1]]);
    for (let x = -1; x <= 1; x++) {
      const X = x * 1.95;
      // 1階：石の縁取りの入口
      GL.add(M, X, 1.08, .012, .98, 2.16, .02, x === 0 ? wood : dark, 'z-'); T.add(M, X - .58, 1.1, .06, .2, 2.2, .16, stone, 'z-'); T.add(M, X + .58, 1.1, .06, .2, 2.2, .16, stone, 'z-'); T.add(M, X, 2.28, .08, 1.4, .24, .2, stone, 'z-');
      if (x === 0) for (const o of [-.24, .24]) for (const y of [.55, 1.45]) T.add(M, X + o, y, .03, .36, .7, .04, col('#6f4c33'), 'z-');
      if ((k + x) % 4 === 1) { const a = col(k % 2 ? '#b0563f' : '#d8c7a4'); T.quad(M, [X - .85, 2.12, 1.0], [X + .85, 2.12, 1.0], [X + .85, 2.62, .1], [X - .85, 2.62, .1], a, [[0, 0], [1, 0], [1, 1], [0, 1]]); T.quad(M, [X - .85, 1.95, 1.0], [X + .85, 1.95, 1.0], [X + .85, 2.12, 1.0], [X - .85, 2.12, 1.0], a, [[0, 0], [1, 0], [1, 1], [0, 1]]); }
      for (let f = 0; f < floors; f++) {
        const y = g0 + fh * (f + .52), wh = Math.min(1.5, fh * .66), lit = (k * 7 + x * 3 + f * 5) % 9 === 0;
        GL.add(M, X, y, .012, .82, wh, .02, lit ? warm : dark, 'z-'); T.add(M, X, y, .03, .05, wh, .05, col('#d9cdb8'), 'z-'); T.add(M, X, y + wh * .14, .03, .82, .05, .05, col('#d9cdb8'), 'z-');
        for (const q of [-1, 1]) { T.add(M, X + q * .47, y, .06, .12, wh + .2, .14, stone, 'z-'); T.add(M, X + q * .76, y, .06, .44, wh + .06, .07, s, 'z-'); if (!lite) for (let b = 0; b < 9; b++) T.add(M, X + q * .76, y - wh / 2 + (b + .5) * wh / 9, .1, .36, .03, .03, s, 'z-x+x-'); }
        T.add(M, X, y + wh / 2 + .1, .07, 1.06, .16, .18, stone, 'z-');
        if (f === 0 || (k + x + f) % 3 === 0) { T.add(M, X, y - wh / 2 - .1, .38, 1.6, .1, .76, stone, 'z-'); T.add(M, X, y - wh / 2 + .5, .74, 1.56, .035, .035, iron); for (let b = 0; b <= (lite ? 8 : 14); b++) T.add(M, X - .77 + b * 1.54 / (lite ? 8 : 14), y - wh / 2 + .22, .74, .02, .54, .02, iron, 'y+y-'); if ((k + x) % 2) for (let b = 0; b < 5; b++) T.add(M, X - .6 + b * .3, y - wh / 2 + .04, .64, .24, .2, .16, col(b % 2 ? '#4d6b3a' : '#5f7a42')); if ((k + x) % 2) for (let b = 0; b < 9; b++) T.add(M, X - .64 + b * .16, y - wh / 2 + .16 + (b % 3) * .03, .7, .08, .08, .08, col(['#c23b34', '#d9654f', '#e0a0a0'][b % 3])); }
        else T.add(M, X, y - wh / 2 - .08, .1, 1.1, .12, .24, stone, 'z-');
      }
    }
  }
  // 鐘の塔
  const B = new THREE.Matrix4().makeTranslation(-9.4, 0, -21), bc = col('#d3b48c'); W.add(B, 0, 9, 0, 4, 18, 4, bc, 'y-'); for (const y of [5.5, 11, 18]) T.add(B, 0, y, 0, 4.4, .3, 4.4, stone); for (let s = 0; s < 4; s++) { const M = B.clone().multiply(new THREE.Matrix4().makeRotationY(s * Math.PI / 2)); GL.add(M, 0, 14.6, 2.01, 1.5, 3.4, .02, dark, 'z-'); for (const q of [-.85, .85]) T.add(M, q, 14.6, 2.06, .24, 3.6, .2, stone); T.add(M, 0, 16.5, 2.06, 2, .26, .24, stone); RF.quad(M, [-2.2, 18.1, 2.2], [2.2, 18.1, 2.2], [0, 22.4, 0], [0, 22.4, 0], col('#fff'), [[0, 0], [2, 0], [1, 2], [1, 2]]); }
  // 街灯
  for (const [x, z] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) { const M = new THREE.Matrix4().makeTranslation(x, 0, z); T.add(M, 0, 1.6, 0, .09, 3.2, .09, iron); T.add(M, 0, .15, 0, .3, .3, .3, iron); T.add(M, 0, 3.55, 0, .3, .06, .3, iron); GL.add(M, 0, 3.36, 0, .2, .34, .2, warm); }
  scene.add(W.mesh(new THREE.MeshStandardMaterial({ map: tex.wall, roughness: .95 })), T.mesh(new THREE.MeshStandardMaterial({ roughness: .85, side: THREE.DoubleSide })), RF.mesh(new THREE.MeshStandardMaterial({ map: tex.roof, roughness: .9, side: THREE.DoubleSide })), GL.mesh(new THREE.MeshStandardMaterial({ roughness: .25, metalness: .1 })));

  // 広場の外の街：高く登った時だけ見える
  const town = new THREE.Group(), C = lite ? 110 : 220, hb = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ map: tex.wall, roughness: .95 }), C), rg = new THREE.BufferGeometry();
  rg.setAttribute('position', new THREE.Float32BufferAttribute([-.53, 0, .53, .53, 0, .53, .53, 1, 0, -.53, 1, 0, .53, 0, -.53, -.53, 0, -.53, -.53, 1, 0, .53, 1, 0], 3)); rg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1.5, 0, 1.5, 1, 0, 1, 0, 0, 1.5, 0, 1.5, 1, 0, 1], 2)); rg.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]); rg.computeVertexNormals();
  const hr = new THREE.InstancedMesh(rg, new THREE.MeshStandardMaterial({ map: tex.roof, roughness: .9, side: THREE.DoubleSide }), C), O = new THREE.Object3D();
  for (let i = 0; i < C; i++) { let x, z; const a = i * 2.39996, r = 25 + 52 * Math.sqrt(i / C); x = Math.round(Math.sin(a) * r / 7) * 7; z = Math.round(Math.cos(a) * r / 7) * 7; if (Math.max(Math.abs(x), Math.abs(z)) < 21) { x *= 1.7; z *= 1.7; } const h = 5 + rnd() * 5, wx = 5.2 + rnd() * 1.6; O.rotation.set(0, i % 2 ? Math.PI / 2 : 0, 0); O.position.set(x, h / 2, z); O.scale.set(wx, h, 5.6); O.updateMatrix(); hb.setMatrixAt(i, O.matrix); hb.setColorAt(i, tint[i % 7]); O.position.y = h; O.scale.set(wx, 1.5, 5.6); O.updateMatrix(); hr.setMatrixAt(i, O.matrix); }
  const land = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: '#a98f70', roughness: 1 })); land.rotation.x = -Math.PI / 2; land.position.y = -.06; hb.frustumCulled = hr.frustumCulled = false; town.add(hb, hr, land); town.visible = false; scene.add(town);
  // 高さに合わせて、空と日ざしの範囲を動かす
  const lift = y => { const k = Math.max(0, y - 6); sky.position.y = k; sun.position.y = 9.5 + k; sun.target.position.y = 2 + k; };

  // 旗かざり
  const v = [], vc = [], cols = ['#b8503c', '#e9dcc0', '#3f7f7a', '#c99a3c', '#8a4a58'].map(col);
  for (const [a, b] of [[[-15, 8, -9], [15, 7.6, -12]], [[-15, 7.6, 4], [-2, 8.2, -15]], [[15, 8.2, 2], [4, 7.8, -15]], [[-15, 7.8, 9], [15, 8.2, 12]]]) {
    const A = new THREE.Vector3(...a), Z = new THREE.Vector3(...b), n = 34, at = t => new THREE.Vector3().lerpVectors(A, Z, t).setY(A.y + (Z.y - A.y) * t - Math.sin(t * Math.PI) * 1.3);
    for (let i = 0; i < n; i++) { const q = at(i / n), r = at((i + .62) / n), m = at((i + .31) / n); m.y -= .5; m.x += .08 * Math.sin(i * 2); m.z += .1 * Math.sin(i * 1.3); v.push(...q, ...r, ...m); const k = cols[i % 5]; for (let j = 0; j < 3; j++) vc.push(k.r, k.g, k.b); const e = at((i + 1) / n), up = new THREE.Vector3(0, .02, 0); v.push(...q, ...e, ...e.clone().add(up)); for (let j = 0; j < 3; j++) vc.push(.2, .16, .13); }
  }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); fg.setAttribute('color', new THREE.Float32BufferAttribute(vc, 3)); fg.computeVertexNormals(); scene.add(new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .9 })));

  // 紙ふぶき
  const o = new THREE.Object3D(), P = lite ? 70 : 220, conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(.05, .032), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .7 }), P), bits = [];
  for (let i = 0; i < P; i++) { conf.setColorAt(i, cols[i % 5]); bits.push({ x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0, k: rnd() * 6 }); }
  conf.frustumCulled = false; conf.visible = false; scene.add(conf); let life = 0;
  const burst = (x, y, z, up = 3) => { life = 7; conf.visible = true; bits.forEach((b, i) => { const a = i * 2.4, r = .4 + (i % 9) * .26; Object.assign(b, { x, y, z, vx: Math.sin(a) * r, vz: Math.cos(a) * r, vy: up * (.45 + (i % 6) * .14) }); }); };
  const confetti = (t, dt) => {
    if (life <= 0) return; life -= dt; conf.visible = life > 0;
    bits.forEach((b, i) => { b.vy = Math.max(-.8, b.vy - 4 * dt); b.vx *= 1 - dt * .8; b.vz *= 1 - dt * .8; b.x += (b.vx + Math.sin(t * 3 + b.k) * .25) * dt; b.y = Math.max(.02, b.y + b.vy * dt); b.z += b.vz * dt; o.position.set(b.x, b.y, b.z); o.rotation.set(t * 5 + b.k, t * 3 + b.k, 0); o.updateMatrix(); conf.setMatrixAt(i, o.matrix); });
    conf.instanceMatrix.needsUpdate = true;
  };
  // 素焼きのつぼ：綱でつるし、花をかざる
  const pots = new THREE.Group(), clay = new THREE.MeshStandardMaterial({ color: '#b5623a', roughness: .85 }), prof = [[0, -.15], [.07, -.145], [.13, -.09], [.155, -.01], [.14, .07], [.085, .115], [.075, .14], [.1, .165], [.09, .165]].map(p => new THREE.Vector2(...p));
  const jar = new THREE.Group(), body = new THREE.Mesh(new THREE.LatheGeometry(prof, 24), clay); jar.add(body); clay.side = THREE.DoubleSide; const dotG = new THREE.SphereGeometry(.024, 8, 6), petal = ['#f2a52c', '#f7e3b0', '#d8452f'].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .8 }));
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, d = new THREE.Mesh(dotG, petal[i % 3]); d.position.set(Math.sin(a) * .155, .035 + Math.cos(a * 3) * .02, Math.cos(a) * .155); jar.add(d); }
  const ropeM = new THREE.MeshStandardMaterial({ color: '#a98a58', roughness: 1 }), rope = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-15.4, .6, -6), new THREE.Vector3(0, -.26, 0), new THREE.Vector3(15.4, .6, 6)), 40, .012, 5), ropeM);
  const garland = []; for (let i = 0; i < 40; i++) { const t = .3 + i / 100, m = new THREE.Mesh(dotG, petal[i % 3]); rope.geometry.parameters.path.getPoint(t, m.position); m.scale.setScalar(1.7); garland.push(m); pots.add(m); }
  jar.traverse(m => { m.castShadow = true; }); pots.add(jar, rope); pots.visible = false; scene.add(pots);
  const pot = y => { pots.visible = y > 0; pots.position.y = y; jar.visible = true; }, breakPot = () => { jar.visible = false; chipT = 0; chips.visible = true; };
  // かけら：外へ飛んで、落ちながら消える（人には当たらない）
  const chips = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.045), clay, 16); chips.frustumCulled = false; chips.visible = false; scene.add(chips); let chipT = 9;
  const flyChips = dt => { if (chipT > 1.4) { chips.visible = false; return; } chipT += dt; for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .12 + chipT * (1.7 + (i % 4) * .4); o.position.set(Math.sin(a) * r, pots.position.y + chipT * (1.2 + (i % 3) * .5) - 3.4 * chipT * chipT, Math.cos(a) * r); o.rotation.set(chipT * 9 + i, chipT * 7, i); o.scale.setScalar(Math.max(.01, 1.4 - chipT)); o.updateMatrix(); chips.setMatrixAt(i, o.matrix); } o.scale.setScalar(1); chips.instanceMatrix.needsUpdate = true; };
  // 水の滴
  const DN = lite ? 120 : 220, dropM = new THREE.InstancedMesh(new THREE.SphereGeometry(.017, 6, 4), new THREE.MeshStandardMaterial({ color: '#bfe2f2', roughness: .08, metalness: .1, emissive: '#3f7f9c', emissiveIntensity: .35, transparent: true, opacity: .8 }), DN); dropM.frustumCulled = false; dropM.visible = false; scene.add(dropM);
  const drops = f => { dropM.visible = !!f; if (!f) return; o.rotation.set(0, 0, 0); for (let i = 0; i < DN; i++) { const s = f(i, DN, o.position); o.scale.setScalar(s ? s * (.6 + (i % 5) * .22) : 0); o.updateMatrix(); dropM.setMatrixAt(i, o.matrix); } o.scale.setScalar(1); dropM.instanceMatrix.needsUpdate = true; };
  return { town: v => { town.visible = v; }, lift, pot, breakPot, drops, burst, confetti: (t, dt) => { flyChips(dt); confetti(t, dt); }, sun, rnd };
}

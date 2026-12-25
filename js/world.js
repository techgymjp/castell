// 夕方の石畳の広場。動かないものは最初に1回だけ作る。
import * as THREE from '../vendor/three.js';

function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(4242); // 配置用の決まった並び（遊びには影響しない）

export function buildWorld(scene, { lite }) {
  scene.background = new THREE.Color('#f7cfa2');
  scene.fog = new THREE.Fog('#f3c9a0', 18, 58);
  scene.add(new THREE.HemisphereLight('#ffe9cf', '#a97b5c', 2.1));
  const sun = new THREE.DirectionalLight('#fff0d0', 2.3); sun.position.set(-6, 11, 7); scene.add(sun);
  if (!lite) {
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.002; sun.shadow.normalBias = .03;
    Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 9, bottom: -8, near: 1, far: 32 });
  }
  // 空
  const sky = new THREE.SphereGeometry(70, 16, 12), col = [], p = sky.attributes.position, top = new THREE.Color('#5fa6c9'), low = new THREE.Color('#ffd6a0'), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { c.copy(low).lerp(top, Math.min(1, Math.max(0, p.getY(i) / 42))); col.push(c.r, c.g, c.b); }
  sky.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  scene.add(new THREE.Mesh(sky, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })));

  // 石畳
  const stone = canvas(512, 512, g => {
    g.fillStyle = '#a98867'; g.fillRect(0, 0, 512, 512);
    const n = 12, s = 512 / n;
    for (let y = 0; y < n; y++) for (let x = -1; x < n; x++) {
      const k = Math.sin(x * 12.9 + y * 78.2 + (x === -1 ? 12.9 * n : 0)) * .5 + .5;
      g.fillStyle = `hsl(${30 + k * 6} ${30 + k * 10}% ${60 + k * 12}%)`;
      g.beginPath(); g.roundRect(x * s + (y % 2) * s / 2 + 2, y * s + 2, s - 4, s - 4, 9); g.fill();
    }
  });
  stone.wrapS = stone.wrapT = THREE.RepeatWrapping; stone.repeat.set(16, 16); stone.anisotropy = lite ? 2 : 8;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshLambertMaterial({ map: stone }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = !lite; scene.add(ground);
  // 塔の足元の濃い影
  const blob = canvas(128, 128, g => { const r = g.createRadialGradient(64, 64, 8, 64, 64, 63); r.addColorStop(0, 'rgba(70,35,30,.62)'); r.addColorStop(.6, 'rgba(70,35,30,.34)'); r.addColorStop(1, 'rgba(70,35,30,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 8.4), new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false }));
  shade.rotation.x = -Math.PI / 2; shade.position.y = .012; scene.add(shade);

  // 建物
  const wall = canvas(512, 512, g => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 512);
    g.fillStyle = '#dccbb5'; g.fillRect(0, 384, 512, 6); g.fillRect(0, 506, 512, 6);
    for (let f = 0; f < 3; f++) for (let x = 0; x < 3; x++) {
      const X = 48 + x * 160, Y = 26 + f * 124;
      g.fillStyle = '#8f7b68'; g.fillRect(X - 6, Y - 6, 72, 92);
      g.fillStyle = f === 1 && x === 1 ? '#ffd98a' : '#4a5560'; g.fillRect(X, Y, 60, 80);
      g.fillStyle = '#efe2cc'; g.fillRect(X + 28, Y, 4, 80); g.fillRect(X, Y + 36, 60, 4);
      g.fillStyle = '#7d9a88'; g.fillRect(X - 26, Y - 4, 22, 88); g.fillRect(X + 64, Y - 4, 22, 88);
      g.fillStyle = '#5d4a40'; g.fillRect(X - 20, Y + 84, 100, 6);
      if (f > 0) { g.fillStyle = '#d9694a'; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(X - 12 + k * 17, Y + 79, 7, 0, 7); g.fill(); } }
    }
    for (let x = 0; x < 3; x++) { g.fillStyle = '#6a4a3a'; g.beginPath(); g.roundRect(34 + x * 160, 404, 92, 120, [46, 46, 0, 0]); g.fill(); }
  });
  const tints = ['#f2cf98', '#e9b38a', '#f5e2bd', '#dfa384', '#e8c9a8', '#f0d9b5'], houses = [], D = 17;
  for (let side = 0; side < 4; side++) for (let i = 0; i < 5; i++) houses.push({ side, x: -D + 3.4 + i * 6.8, h: 7.2 + rnd() * 3.6 });
  const hw = new THREE.InstancedMesh(new THREE.BoxGeometry(6.8, 1, 4), new THREE.MeshLambertMaterial({ map: wall }), houses.length);
  const hr = new THREE.InstancedMesh(new THREE.CylinderGeometry(.6, 3.1, 1.3, 4, 1).rotateY(Math.PI / 4), new THREE.MeshLambertMaterial({ color: '#c4694a' }), houses.length);
  const o = new THREE.Object3D();
  houses.forEach((b, i) => {
    o.rotation.set(0, b.side * Math.PI / 2, 0); o.position.set(b.x, b.h / 2, -D - 2).applyAxisAngle(THREE.Object3D.DEFAULT_UP, b.side * Math.PI / 2); o.scale.set(1, b.h, 1); o.updateMatrix(); hw.setMatrixAt(i, o.matrix); hw.setColorAt(i, new THREE.Color(tints[(i * 5 + b.side) % tints.length]));
    o.position.y = b.h + .6; o.scale.set(1.62, 1, 1.02); o.updateMatrix(); hr.setMatrixAt(i, o.matrix);
  });
  hw.frustumCulled = hr.frustumCulled = false; scene.add(hw, hr);
  // 鐘の塔
  const lam = c => new THREE.MeshLambertMaterial({ color: c });
  const bell = new THREE.Mesh(new THREE.BoxGeometry(4, 19, 4), lam('#e5c394')); bell.position.set(-8, 9.5, -22);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(3.3, 5, 4), lam('#b85c42')); spire.position.set(-8, 21.5, -22); spire.rotation.y = Math.PI / 4;
  const arch = new THREE.Mesh(new THREE.BoxGeometry(1.7, 3, 4.1), lam('#6b4a42')); arch.position.set(-8, 16, -22); scene.add(bell, spire, arch);

  // 旗かざり
  const flags = [], cols = C(['#d9694a', '#f6ead2', '#4f9c94', '#e3b04b', '#a8636f']);
  const v = [], vc = [];
  for (const [a, b] of [[[-17, 8.2, -10], [17, 7.8, -13]], [[-17, 7.6, 4], [-2, 8.4, -17]], [[17, 8.4, 2], [4, 8, -17]], [[-17, 8, 10], [17, 8.4, 13]]]) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), n = 26;
    const at = t => new THREE.Vector3().lerpVectors(A, B, t).setY(A.y + (B.y - A.y) * t - Math.sin(t * Math.PI) * 1.5);
    for (let i = 0; i < n; i++) { const q = at(i / n), r = at((i + .72) / n), m = at((i + .36) / n); m.y -= .75; v.push(...q, ...r, ...m); const k = cols[i % 5]; for (let j = 0; j < 3; j++) vc.push(k.r, k.g, k.b); }
  }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); fg.setAttribute('color', new THREE.Float32BufferAttribute(vc, 3));
  scene.add(new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  function C(a) { return a.map(x => new THREE.Color(x)); }

  // まわりの見物客（軽い形）
  const N = lite ? 90 : 230, gb = new THREE.CapsuleGeometry(.24, .75, 2, lite ? 6 : 9), gh = new THREE.SphereGeometry(.2, lite ? 7 : 10, lite ? 5 : 8);
  const bodies = new THREE.InstancedMesh(gb, lam('#fff'), N), heads = new THREE.InstancedMesh(gh, lam('#fff'), N), hair = new THREE.InstancedMesh(new THREE.SphereGeometry(.222, lite ? 7 : 10, 4, 0, Math.PI * 2, 0, 1.45), lam('#fff'), N), folk = [];
  const hairs = C(['#4a2f22', '#8b8178', '#2b2020', '#7a4322', '#d9694a', '#4f9c94']), shirts = C(['#4f9c94', '#d9694a', '#e3b04b', '#7b8fc4', '#a8636f', '#8aa866', '#f6ead2', '#c98a5a']), skins = C(['#f0b98f', '#d99a6c', '#f4c9a4', '#b87a50', '#9a6240']);
  for (let i = 0; i < N; i++) {
    let a = rnd() * Math.PI * 2; const r = (lite ? 2.75 : 3.35) + Math.pow(rnd(), .8) * 8;
    if (r < 8 && Math.abs(a - .4) < .6) a += 1.2 + rnd() * 3.6; // カメラの通り道をあける
    folk.push({ x: Math.sin(a) * r, z: Math.cos(a) * r, s: .95 + rnd() * .14, k: rnd() * 6.28 });
    bodies.setColorAt(i, shirts[i % 8]); heads.setColorAt(i, skins[i % 5]); hair.setColorAt(i, hairs[(i * 5 + (i >> 2)) % 6]);
  }
  bodies.frustumCulled = heads.frustumCulled = hair.frustumCulled = false; hair.instanceMatrix = heads.instanceMatrix; scene.add(bodies, heads, hair);
  let last = -1;
  const crowd = (t, joy) => {
    if (joy < .01 && last === 0) return; last = joy < .01 ? 0 : 1;
    const E1 = bodies.instanceMatrix.array, E2 = heads.instanceMatrix.array;
    folk.forEach((f, i) => {
      const y = last ? Math.abs(Math.sin(t * 7 + f.k)) * .28 * joy : 0, j = i * 16;
      E1[j] = E1[j + 5] = E1[j + 10] = E2[j] = E2[j + 5] = E2[j + 10] = f.s; E1[j + 15] = E2[j + 15] = 1;
      E1[j + 12] = E2[j + 12] = f.x; E1[j + 14] = E2[j + 14] = f.z; E1[j + 13] = .62 * f.s + y; E2[j + 13] = 1.4 * f.s + y;
    });
    bodies.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = true;
  };
  crowd(0, 0);

  // 紙ふぶき
  const P = lite ? 60 : 160, conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(.11, .07), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), P), bits = [];
  for (let i = 0; i < P; i++) { conf.setColorAt(i, cols[i % 5]); bits.push({ x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0, k: rnd() * 6 }); }
  conf.frustumCulled = false; conf.visible = false; scene.add(conf); let life = 0;
  const burst = (x, y, z, up = 3) => { life = 6; conf.visible = true; bits.forEach((b, i) => { const a = i * 2.4, r = .6 + (i % 7) * .35; Object.assign(b, { x, y, z, vx: Math.sin(a) * r, vz: Math.cos(a) * r, vy: up * (.5 + (i % 5) * .16) }); }); };
  const confetti = (t, dt) => {
    if (life <= 0) return; life -= dt; conf.visible = life > 0;
    bits.forEach((b, i) => { b.vy = Math.max(-1.1, b.vy - 4 * dt); b.vx *= 1 - dt * .8; b.vz *= 1 - dt * .8; b.x += (b.vx + Math.sin(t * 3 + b.k) * .3) * dt; b.y = Math.max(.02, b.y + b.vy * dt); b.z += b.vz * dt; o.position.set(b.x, b.y, b.z); o.rotation.set(t * 4 + b.k, t * 3 + b.k, 0); o.scale.setScalar(1); o.updateMatrix(); conf.setMatrixAt(i, o.matrix); });
    conf.instanceMatrix.needsUpdate = true;
  };
  return { crowd, burst, confetti };
}

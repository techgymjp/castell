// 人の体。実際の人体に近い形を骨で動かし、大勢をまとめて描く。
// 形と肌の絵は tools/people で作った assets/ のもの（元は CC0 の人体データ）。
import * as THREE from '../vendor/three.js';

export const EXPR = { calm: 0, smile: 1, strain: 2, hard: 3, panic: 4, laugh: 5, blink: 6, wow: 7 };
export const SHOULDER = 1.12; // 足の裏から肩の上まで。全員同じ
const REG = { skin: 0, hair: 1, shirt: 2, pants: 3, sash: 4, shoe: 5, eye: 6, teeth: 7, cap: 8, helmet: 9, strap: 10 };
const NB = 19, W = NB * 3 + 11 + 2; // 骨19本 + 色11 + 表情・印
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

export async function loadPeople(base = 'assets/') {
  const img = n => new Promise((ok, ng) => new THREE.TextureLoader().load(base + n, t => ok(t), undefined, ng));
  const [meta, bin, color, mask, cloth] = await Promise.all([fetch(base + 'people.json').then(r => r.json()), fetch(base + 'people.bin').then(r => r.arrayBuffer()), img('face_color.webp'), img('face_mask.webp'), img('cloth.webp')]);
  color.colorSpace = THREE.SRGBColorSpace; color.anisotropy = mask.anisotropy = 4; cloth.wrapS = cloth.wrapT = THREE.RepeatWrapping; cloth.anisotropy = 4;
  const variants = meta.variants.map(v => {
    const d = v.data, get = (k, T) => new T(bin, d[k][0], d[k][1]), at = new THREE.InterleavedBuffer(get('pos', Int16Array), 4);
    const attrs = { position: new THREE.InterleavedBufferAttribute(at, 3, 0, true), mid: new THREE.InterleavedBufferAttribute(at, 1, 3, false), normal: new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(get('nrm', Int8Array), 4), 3, 0, true), uv: new THREE.BufferAttribute(get('uv', Int16Array), 2, true), bi: new THREE.BufferAttribute(get('bi', Uint8Array), 4), bw: new THREE.BufferAttribute(get('bw', Uint8Array), 4, true), rp: new THREE.BufferAttribute(get('rp', Uint8Array), 4) };
    const src = get('expr', Int8Array), n = d.exprN, e = new Float32Array(n * 14 * 4);
    for (let i = 0; i < 7; i++) for (let j = 0; j < n; j++) for (let a = 0; a < 3; a++) { e[((i * 2) * n + j) * 4 + a] = src[(i * n + j) * 8 + a] / 127 * .04; e[((i * 2 + 1) * n + j) * 4 + a] = src[(i * n + j) * 8 + 4 + a] / 127 * 2; }
    const expr = new THREE.DataTexture(e, n, 14, THREE.RGBAFormat, THREE.FloatType); expr.needsUpdate = true;
    return { attrs, lods: d.lods.map(l => new THREE.BufferAttribute(new Uint16Array(bin, l[0], l[1]), 1)), expr, male: v.male, rest: restOf(v) };
  });
  return { variants, color, mask, cloth };
}

// ---- 骨 ----
const FRAME = (x, y, z, o, out = new THREE.Matrix4()) => out.makeBasis(x, y, z).setPosition(o);
function limbFrame(a, b, pole, out) { _ly.subVectors(b, a).normalize(); _lx.crossVectors(_ly, pole).normalize(); _lz.crossVectors(_lx, _ly); return FRAME(_lx, _ly, _lz, a, out); }
const _lx = V(), _ly = V(), _lz = V();
function restOf(v) {
  const J = Object.fromEntries(Object.entries(v.joints).map(([k, p]) => [k, V(...p)])), S = ['l', 'r'];
  const hip = J['l-upper-leg'].clone().add(J['r-upper-leg']).multiplyScalar(.5), T = p => new THREE.Matrix4().makeTranslation(p.x, p.y, p.z);
  const sp = ['spine-1', 'spine-2', 'spine-3', 'spine-4'].map(k => J[k]).sort((a, b) => a.y - b.y), spine = sp[1], chest = sp[2], F = Array(NB);
  F[0] = T(hip); F[1] = T(spine); F[2] = T(chest); F[3] = T(J.neck); F[4] = T(J.head);
  const back = V(0, 0, -1), fwd = V(0, 0, 1), r = { hip, spine, chest, neck: J.neck, head: J.head, clav: [], sh: [], th: [], L: {} };
  S.forEach((s, i) => {
    const g = k => J[`${s}-${k}`]; F[5 + i] = T(g('clavicle')); F[7 + i] = limbFrame(g('shoulder'), g('elbow'), back); F[9 + i] = limbFrame(g('elbow'), g('hand'), back); F[11 + i] = limbFrame(g('hand'), g('finger-3-1'), back);
    F[13 + i] = limbFrame(g('upper-leg'), g('knee'), fwd); F[15 + i] = limbFrame(g('knee'), g('ankle'), fwd); F[17 + i] = T(g('ankle'));
    r.clav[i] = g('clavicle'); r.sh[i] = g('shoulder'); r.th[i] = g('upper-leg');
    if (!i) r.L = { up: g('shoulder').distanceTo(g('elbow')), fo: g('elbow').distanceTo(g('hand')), palm: g('hand').distanceTo(g('finger-3-1')) * .8, th: g('upper-leg').distanceTo(g('knee')), sh: g('knee').distanceTo(g('ankle')), ankle: g('ankle').y };
  });
  r.inv = F.map(m => m.clone().invert()); return r;
}

export const makePose = () => ({
  hip: V(0, .7, 0), leanX: 0, leanZ: 0, twist: 0,
  feet: [V(.09, 0, 0), V(-.09, 0, 0)], knee: [0, 0], kneeOut: .2, toe: .18, footPitch: 0,
  hands: [V(.24, .62, .06), V(-.24, .62, .06)], elbowOut: .5, elbowUp: -.5, elbowZ: -.6, wrist: 0,
  headX: 0, headY: 0, headZ: 0, expr: 0, exA: 0, exB: 0, exK: 1, stress: 0,
});

// ---- 絵の作り方 ----
const VERT_HEAD = `
in float mid; in vec4 bi; in vec4 bw; in vec4 rp; in float pid;
uniform highp sampler2D ptex; uniform highp sampler2D etex; uniform float uTime; uniform float uHop;
flat out int vRow; flat out int vReg; out vec2 vP; out float vFace; out vec3 vRest; out vec3 vRN; out vec3 vTx; out vec3 vTy; out float vOcc;
mat4 pbone(int b,int r){ vec4 a=texelFetch(ptex,ivec2(b*3,r),0),c=texelFetch(ptex,ivec2(b*3+1,r),0),d=texelFetch(ptex,ivec2(b*3+2,r),0); return transpose(mat4(a,c,d,vec4(0.,0.,0.,1.))); }
`;
const VERT_BODY = `
int row=int(pid+.5); vec3 P=position*2.; vec3 Nn=normal; vec4 ex=texelFetch(ptex,ivec2(${W - 2},row),0), fl=texelFetch(ptex,ivec2(${W - 1},row),0);
if(mid>.5){ int m=int(mid+.5),a=int(ex.x+.5),b=int(ex.y+.5);
  if(a>0){ P+=texelFetch(etex,ivec2(m,(a-1)*2),0).xyz*(1.-ex.z); Nn+=texelFetch(etex,ivec2(m,(a-1)*2+1),0).xyz*(1.-ex.z); }
  if(b>0){ P+=texelFetch(etex,ivec2(m,(b-1)*2),0).xyz*ex.z; Nn+=texelFetch(etex,ivec2(m,(b-1)*2+1),0).xyz*ex.z; } }
mat4 sk=pbone(int(bi.x),row)*bw.x+pbone(int(bi.y),row)*bw.y; if(bw.z>.01) sk+=pbone(int(bi.z),row)*bw.z; if(bw.w>.01) sk+=pbone(int(bi.w),row)*bw.w;
int part=int(rp.y+.5); bool off= part>0 && ((int(fl.x+.5)>>part)&1)==0;
vec3 skP=off?vec3(0.,-9.,0.):(sk*vec4(P,1.)).xyz; skP.y+=uHop*abs(sin(uTime*6.5+fl.w))*.13;
vec3 objectNormal=normalize(mat3(sk)*Nn);
#ifndef DEPTH_ONLY
vRow=row; vReg=int(rp.x+.5); vFace=uv.y<0.?0.:1.; vP=vec2(uv.x,uv.y<0.?uv.y+1.:uv.y); vRest=P; vRN=Nn; vOcc=rp.z/255.; bool sx=abs(Nn.x)>abs(Nn.z);
vTx=normalize(normalMatrix*(mat3(sk)*(sx?vec3(0.,0.,1.):vec3(1.,0.,0.)))); vTy=normalize(normalMatrix*(mat3(sk)*vec3(0.,1.,0.)));
#endif
`;
const FRAG_HEAD = `
uniform highp sampler2D ptex; uniform sampler2D faceC; uniform sampler2D faceM; uniform sampler2D clothT;
flat in int vRow; flat in int vReg; in vec2 vP; in float vFace; in vec3 vRest; in vec3 vRN; in vec3 vTx; in vec3 vTy; in float vOcc;
vec4 pal(int r){ return texelFetch(ptex,ivec2(${NB * 3}+r,vRow),0); }
float pRough; vec3 pBump; float pGlow;
float band(float x,float w){ float f=fwidth(x)*.75; float t=abs(fract(x)-.5); return mix(smoothstep(w+f,w-f,.5-t),w*2.,clamp(f*2.5-.4,0.,1.)); }
`;
const FRAG_COLOR = `
{ vec4 c4=pal(vReg); vec3 c=c4.rgb; vec4 st=texelFetch(ptex,ivec2(${W - 1},vRow),0); float stress=texelFetch(ptex,ivec2(${W - 2},vRow),0).w;
  bool sx=abs(vRN.x)>abs(vRN.z); vec2 q=vec2(sx?vRest.z:vRest.x,vRest.y); pRough=.86; pBump=vec3(0.); pGlow=0.;
  if(vReg==0){ pRough=.56-.16*stress; pGlow=1.; vec3 hc=pal(1).rgb;
    float n=texture(clothT,q*3.1).b-.5; c*=1.+n*.14;
    if(vFace>.02){ vec3 pc=texture(faceC,vP).rgb*1.62; vec4 m=texture(faceM,vP); vec3 f=c4.rgb*pc; f=mix(f,hc*.55,m.r*.9); f=mix(f,hc*.8,m.g*st.y); f=mix(f,hc*.75,m.b*st.z); f*=mix(vec3(1.),vec3(1.12,.80,.74),stress*.55*(1.-m.b)); c=mix(c,f,smoothstep(.3,.9,vFace)); pRough=mix(pRough,.8,max(m.g*st.y,m.b)); }
  } else if(vReg==1||vReg==8){ float a=atan(vRest.x,vRest.z-.03); vec2 h=vReg==1?vec2(a*2.6,vRest.y*1.7):q*3.; vec3 t=texture(clothT,h).rgb; if(vReg==1){ c*=.55+t.b*.95; pRough=.5; pBump=vec3((t.b-.5)*.9,0.,1.); } else { float dots=smoothstep(.17,.13,length(fract(q*26.)-.5)); c=mix(c,vec3(.93,.88,.78),dots*c4.a); pBump=vec3((t.rg-.5)*.5,1.); }
  } else if(vReg==2){ vec3 lt=mix(vec3(.93,.90,.83),c,.12); if(abs(vRest.x)>.155){ vec3 r=vec3(abs(vRest.x)-.141,vRest.y-1.066,vRest.z-.02); q=vec2(atan(r.x*.75+r.y*.66,r.z)*.055,r.x*.66-r.y*.75); } if(c4.a>2.5){ float v1=band(q.x*15.,.25),h1=band(q.y*15.,.25); c=mix(lt,c,(v1+h1)*.5); } else if(c4.a>1.5){ c=mix(c,lt,band(q.x*24.,.12)); } else if(c4.a>.5){ c=mix(lt,c,band(q.x*13.,.13)); }
    vec3 t=texture(clothT,q*2.1).rgb; c*=.9+t.b*.2; pBump=vec3((t.rg-.5)*.85,1.); if(abs(vRest.x)<.006&&vRest.z>0.&&vRest.y<1.08) c*=.72;
  } else if(vReg==3){ vec3 t=texture(clothT,q*1.9).rgb; float tw=texture(clothT,q.yx*9.).b; c*=.78+t.b*.3+tw*.14; pBump=vec3((t.rg-.5)*.8,1.); pRough=.93;
  } else if(vReg==4){ vec3 t=texture(clothT,vec2(q.y*1.2,q.x*2.4)).rgb; c*=.8+t.b*.4; pBump=vec3((t.gr-.5)*.9,1.); pRough=.78;
  } else if(vReg==5){ c=vRest.y<.018?vec3(.62,.55,.45):c*(.9+texture(clothT,q*5.).b*.2); pRough=.75;
  } else if(vReg==6){ vec2 d=(vP-.5)*2.; float r=length(d); vec3 iris=c*(.65+.7*fract(sin(floor(atan(d.y,d.x)*18.))*43.7)); c=vec3(.80,.76,.72)*(1.-.35*smoothstep(.45,1.,r)); c=mix(c,iris,smoothstep(.47,.43,r)); c*=1.-.6*smoothstep(.06,.0,abs(r-.44)); c=mix(c,vec3(.01),smoothstep(.2,.17,r)); c*=.62+.38*smoothstep(.45,-.1,d.y); pRough=.12;
  } else if(vReg==7){ c*=.62; pRough=.3; } else if(vReg==9){ pRough=.28; if(abs(vRest.x)<.013) c=vec3(.92); } else if(vReg==10) pRough=.7;
  diffuseColor.rgb=c*(1.-.93*vOcc); }
`;

export class People {
  constructor(scene, kit, { max, shadow = false, lods = [2.6, 5.2, 9.5], fine = 0 }) {
    this.kit = kit; this.max = max; this.n = 0; this.cuts = lods; this.fine = fine; this.dt = 0; this.eye = V(); this.uniforms = { uTime: { value: 0 }, uHop: { value: 0 } };
    this.data = new Float32Array(W * max * 4); this.tex = new THREE.DataTexture(this.data, W, max, THREE.RGBAFormat, THREE.FloatType); this.tex.needsUpdate = true;
    this.batch = kit.variants.map(v => {
      const uni = { ptex: { value: this.tex }, etex: { value: v.expr }, faceC: { value: kit.color }, faceM: { value: kit.mask }, clothT: { value: kit.cloth }, ...this.uniforms };
      const mat = new THREE.MeshStandardMaterial({ roughness: 1 }), dep = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
      mat.onBeforeCompile = s => {
        Object.assign(s.uniforms, uni);
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT_HEAD).replace('#include <beginnormal_vertex>', VERT_BODY).replace('#include <begin_vertex>', 'vec3 transformed=skP;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG_HEAD).replace('#include <map_fragment>', FRAG_COLOR).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=pRough;')
          .replace('#include <normal_fragment_maps>', 'if(pBump.z>0.) normal=normalize(normal+(vTx*pBump.x+vTy*pBump.y)*.9);')
          .replace('#include <emissivemap_fragment>', 'if(pGlow>0.) totalEmissiveRadiance+=diffuseColor.rgb*vec3(.10,.035,.02);');
      };
      dep.onBeforeCompile = s => { Object.assign(s.uniforms, uni); s.vertexShader = '#define DEPTH_ONLY\n' + s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT_HEAD).replace('#include <beginnormal_vertex>', '').replace('#include <begin_vertex>', VERT_BODY + 'vec3 transformed=skP;'); };
      return v.lods.map(idx => {
        const g = new THREE.InstancedBufferGeometry(); for (const k in v.attrs) g.setAttribute(k, v.attrs[k]); g.setIndex(idx);
        const pid = new THREE.InstancedBufferAttribute(new Float32Array(max), 1).setUsage(THREE.DynamicDrawUsage); g.setAttribute('pid', pid); g.instanceCount = 0;
        const m = new THREE.Mesh(g, mat); m.customDepthMaterial = dep; m.frustumCulled = false; m.castShadow = shadow; m.receiveShadow = shadow; m.visible = false; scene.add(m); return { m, g, pid, n: 0 };
      });
    });
  }
  begin(dt, camera) { this.n = 0; this.dt = dt; if (camera) this.eye.copy(camera.position); for (const b of this.batch) for (const l of b) l.n = 0; }
  flush() {
    this.tex.needsUpdate = true;
    for (const b of this.batch) for (const l of b) { l.g.instanceCount = l.n; l.m.visible = l.n > 0; if (l.n) { l.pid.clearUpdateRanges(); l.pid.addUpdateRange(0, l.n); l.pid.needsUpdate = true; } }
  }
  bone(row, b, M, F, rest) {
    _w.multiplyMatrices(M, F).multiply(rest.inv[b]); const e = _w.elements, d = this.data, o = (row * W + b * 3) * 4;
    for (let r = 0; r < 3; r++) { d[o + r * 4] = e[r]; d[o + r * 4 + 1] = e[4 + r]; d[o + r * 4 + 2] = e[8 + r]; d[o + r * 4 + 3] = e[12 + r]; }
  }
  // p: 姿勢 / w: 見た目 / M: 立っている場所。体の正面は +z、左手が +x
  draw(M, p, w, lodBias = 0) {
    if (this.n >= this.max) return; const row = this.n++, v = this.kit.variants[w.body], R = v.rest, L = R.L, d = this.data;
    const e = M.elements, dist = Math.hypot(e[12] - this.eye.x, e[13] + .8 - this.eye.y, e[14] - this.eye.z), lod = Math.min(3, Math.max(this.fine, (dist < this.cuts[0] ? 0 : dist < this.cuts[1] ? 1 : dist < this.cuts[2] ? 2 : 3) + lodBias)), l = this.batch[w.body][lod]; l.pid.array[l.n++] = row;
    // 背すじ
    _up.set(p.leanX, .47, p.leanZ).normalize(); _q1.setFromUnitVectors(Y, _up); if (p.twist) _q1.multiply(_q2.setFromAxisAngle(Y, p.twist)); _q0.identity().slerp(_q1, .35); _q2.identity().slerp(_q1, .7);
    const set = (b, q, o) => { _f.makeRotationFromQuaternion(q).setPosition(o); this.bone(row, b, M, _f, R); };
    set(0, _q0, p.hip); _sp.subVectors(R.spine, R.hip).applyQuaternion(_q0).add(p.hip); set(1, _q2, _sp);
    _ch.subVectors(R.chest, R.spine).applyQuaternion(_q2).add(_sp); set(2, _q1, _ch); _nk.subVectors(R.neck, R.chest).applyQuaternion(_q1).add(_ch);
    _e.set(p.headX, p.headY, p.headZ, 'YXZ'); _qh.setFromEuler(_e); _qn.identity().slerp(_qh, .45).premultiply(_q1); _qh.premultiply(_q1); set(3, _qn, _nk); _hd.subVectors(R.head, R.neck).applyQuaternion(_qn).add(_nk); set(4, _qh, _hd);
    for (let i = 0; i < 2; i++) {
      const s = i ? -1 : 1;
      // 肩・腕
      _c.subVectors(R.clav[i], R.chest).applyQuaternion(_q1).add(_ch); const rise = Math.min(1, Math.max(-.15, (p.hands[i].y - _c.y + .02) / .34)); _qc.setFromAxisAngle(Z, s * rise * .5).premultiply(_q1); set(5 + i, _qc, _c);
      _a.subVectors(R.sh[i], R.clav[i]).applyQuaternion(_qc).add(_c); _b.copy(p.hands[i]); _pole.set(s * p.elbowOut, p.elbowUp, p.elbowZ); bend(_j, _a, _b, L.up, L.fo + L.palm, _pole);
      limbFrame(_a, _j, _pole, _f); this.bone(row, 7 + i, M, _f, R); limbFrame(_j, _b, _pole, _f); this.bone(row, 9 + i, M, _f, R);
      _wr.lerpVectors(_j, _b, L.fo / (L.fo + L.palm)); if (p.wrist) { _h.set(0, -p.wrist, 0).add(_ly.subVectors(_b, _j).normalize()).add(_wr); } else _h.copy(_b); limbFrame(_wr, _h, _pole, _f); this.bone(row, 11 + i, M, _f, R);
      // 脚
      _a.subVectors(R.th[i], R.hip).applyQuaternion(_q0).add(p.hip); _b.copy(p.feet[i]); _b.y += L.ankle; _pole.set(s * p.kneeOut + p.knee[i], 0, 1); bend(_j, _a, _b, L.th, L.sh, _pole);
      limbFrame(_a, _j, _pole, _f); this.bone(row, 13 + i, M, _f, R); limbFrame(_j, _b, _pole, _f); this.bone(row, 15 + i, M, _f, R);
      _e.set(p.footPitch, s * p.toe, 0, 'YXZ'); _qc.setFromEuler(_e); set(17 + i, _qc, _b);
    }
    // 色と表情
    const o = (row * W + NB * 3) * 4; for (let r = 0; r < 11; r++) { const c = w.colors[r]; d[o + r * 4] = c.r; d[o + r * 4 + 1] = c.g; d[o + r * 4 + 2] = c.b; d[o + r * 4 + 3] = c.a ?? 0; }
    if (p.expr !== p.exB) { p.exA = p.exK > .5 ? p.exB : p.exA; p.exB = p.expr; p.exK = 0; } p.exK = Math.min(1, p.exK + this.dt * (p.expr === EXPR.blink ? 16 : 7)); const k = p.exK * p.exK * (3 - 2 * p.exK), x = o + 44;
    d[x] = p.exA; d[x + 1] = p.exB; d[x + 2] = k; d[x + 3] = p.stress; d[x + 4] = w.parts; d[x + 5] = w.beard; d[x + 6] = w.scalp; d[x + 7] = w.seed;
  }
}
const Y = V(0, 1, 0), Z = V(0, 0, 1), _w = new THREE.Matrix4(), _f = new THREE.Matrix4(), _q0 = new THREE.Quaternion(), _q1 = _q0.clone(), _q2 = _q0.clone(), _qh = _q0.clone(), _qn = _q0.clone(), _qc = _q0.clone(), _e = new THREE.Euler();
const _up = V(), _sp = V(), _ch = V(), _nk = V(), _hd = V(), _c = V(), _a = V(), _b = V(), _j = V(), _wr = V(), _h = V(), _pole = V(), _dd = V(), _px = V();
// 2本の骨を a から b へ曲げてつなぐ。届かない時は b を手前に寄せる
function bend(out, a, b, l1, l2, pole) {
  _dd.subVectors(b, a); let d = _dd.length() || 1e-4; const max = (l1 + l2) * .995, min = Math.abs(l1 - l2) + .02; if (d > max || d < min) { const t = d > max ? max : min; b.copy(a).addScaledVector(_dd, t / d); d = t; _dd.subVectors(b, a); }
  _dd.multiplyScalar(1 / d); const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)); _px.copy(pole).addScaledVector(_dd, -pole.dot(_dd)); if (_px.lengthSq() < 1e-6) _px.set(0, 0, 1); _px.normalize(); pole.copy(_px);
  return out.copy(a).addScaledVector(_dd, k).addScaledVector(_px, h);
}

// 服は一人ずつばらばら。そろいの単色シャツ（実在のチームや体操服に見えるもの）にしない
const C = a => a.map(c => new THREE.Color(c));
const SHIRT = C(['#9db4c0', '#b5654a', '#c9b58a', '#5f7894', '#8b4a4f', '#77886a', '#c8a27c', '#4f6b7a', '#b98f8a', '#d8cdb6']), PANTS = C(['#4a4038', '#3a4558', '#6d5c48', '#54484a', '#3f3f42', '#7a6a55']);
const SKIN = [C(['#d9a380', '#cf9672', '#e0b08c']), C(['#d49c7c', '#c68d6a']), C(['#8a5a3e', '#6f4530', '#9c6a4a']), C(['#e0ae8c', '#d29b77']), C(['#b98260', '#c99470'])];
const HAIR = [C(['#2c1d15', '#3f2a1c', '#5b3d26']), C(['#8d8780', '#5c554e', '#b0aaa2']), C(['#17110f']), C(['#2a1a14', '#4b2d1c', '#6b4426']), C(['#6f655d', '#3a2a22'])];
const SASH = C(['#3a2338', '#262a40', '#4c1f26', '#1f3331']), SHOE = C(['#d9d0c0', '#8a6b4c', '#4a372c']), CAP = C(['#b5533c', '#3f6f78', '#c79a3f', '#7a3f52']), EYE = C(['#3b2416', '#5a3a20', '#4e6358', '#54708a']);
const rgba = (c, a) => Object.assign(c.clone(), { a });
export function makeLook(i, extra = {}) {
  const pick = (a, k) => a[(i * k + (i >> 2) + (i >> 4)) % a.length], body = extra.body ?? [0, 3, 1, 2, 4, 0, 3, 2][(i * 3 + (i >> 3)) % 8], male = body < 3;
  const cap = !extra.helmet && (extra.cap || i % 3 === 1 && body < 3), sty = [1, 1, 3, 2, 2][body], bald = body === 1 && i % 2 === 0 || body === 0 && i % 7 === 3;
  const col = Array(11); col[REG.skin] = rgba(extra.skin ?? pick(SKIN[body], 5), 0); col[REG.hair] = rgba(pick(HAIR[body], 3), 0); col[REG.shirt] = rgba(extra.shirt ?? pick(SHIRT, 7), extra.pattern ?? [0, 1, 0, 3, 2, 0, 1][i % 7]); col[REG.pants] = rgba(extra.pants ?? pick(PANTS, 5), 0); col[REG.sash] = rgba(extra.sash ?? pick(SASH, 3), 0); col[REG.shoe] = rgba(pick(SHOE, 2), 0); col[REG.eye] = rgba(body === 2 ? EYE[0] : pick(EYE, 3), 0); col[REG.teeth] = rgba(new THREE.Color('#d8cfc0'), 0); col[REG.cap] = rgba(extra.cap ?? pick(CAP, 3), extra.cap ? 0 : i % 2); col[REG.helmet] = rgba(new THREE.Color('#e8a11c'), 0); col[REG.strap] = rgba(new THREE.Color('#2b2624'), 0);
  let parts = 0; if (extra.helmet) parts |= 1 << 5; else if (cap) parts |= 1 << 4; if (!bald && !extra.helmet && !(cap && body !== 3 && body !== 4)) parts |= 1 << sty; if ((cap || extra.helmet) && !male && !extra.helmet) parts |= 1 << 2;
  return { body, colors: col, parts, beard: male ? (extra.beard ?? [.12, .85, .3, .0, .6][i % 5]) : 0, scalp: bald ? .45 : 1, seed: i * 1.7 % 6.28 };
}

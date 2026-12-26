// build.py の結果を間引いて assets/people.bin にまとめる。  node simplify.mjs <tmp> <assets>
import fs from 'fs';
const { MeshoptSimplifier: S } = await import(process.env.MESHOPT || "meshoptimizer");
await S.ready; const [dir, out] = process.argv.slice(2), meta = JSON.parse(fs.readFileSync(dir + '/meta.json'));
const F = (n, T) => { const b = fs.readFileSync(n); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const LOD = [7600, 3400, 1300, 460]; const chunks = []; let at = 0;
const put = a => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), o = at; chunks.push(b); at += b.length; const pad = (4 - at % 4) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); at += pad; } return [o, a.length]; };
const P_HELM = 5;
meta.variants.forEach((v, k) => {
  const t = `${dir}/v${k}`, pos = F(t + '.pos', Float32Array), nrm = F(t + '.nrm', Float32Array), uv = F(t + '.uv', Float32Array), bi = F(t + '.bi', Uint8Array), bw = F(t + '.bw', Float32Array), rp = F(t + '.rp', Uint8Array), det = F(t + '.det', Float32Array), ex = F(t + '.ex', Float32Array), idx = F(t + '.idx', Uint32Array), n = v.verts;
  // 部品ごとに、必要な細かさへ間引く
  const groups = new Map(); for (let i = 0; i < idx.length; i += 3) { const a = idx[i], key = rp[a * 3] * 100 + rp[a * 3 + 1] * 10000 + (rp[a * 3] === 0 ? Math.round(det[a] * 10) : 0); if (!groups.has(key)) groups.set(key, []); groups.get(key).push(idx[i], idx[i + 1], idx[i + 2]); }
  const attr = new Float32Array(n * 6); for (let i = 0; i < n; i++) { attr.set(nrm.subarray(i * 3, i * 3 + 3), i * 6); attr[i * 6 + 3] = uv[i * 2]; attr[i * 6 + 4] = uv[i * 2 + 1]; let e = 0; for (let q = 0; q < 7; q++) e += Math.hypot(ex[(q * n + i) * 6], ex[(q * n + i) * 6 + 1], ex[(q * n + i) * 6 + 2]); attr[i * 6 + 5] = e * 12; }
  // 重みづけした面積 = 残す三角形の割り当て
  const info = [...groups].map(([key, g]) => { let A = 0; for (let i = 0; i < g.length; i += 3) { const [a, b, c] = [g[i] * 3, g[i + 1] * 3, g[i + 2] * 3], u = [0, 1, 2].map(q => pos[b + q] - pos[a + q]), w = [0, 1, 2].map(q => pos[c + q] - pos[a + q]); A += Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2; } const d = det[g[0]], reg = rp[g[0] * 3], part = rp[g[0] * 3 + 1]; return { key, g: new Uint32Array(g), w: Math.sqrt(A) * d * (reg === 0 && d === 1 ? 4.2 : reg === 0 ? 1.5 : 1), reg, part }; });
  const sum = info.filter(x => x.part !== P_HELM).reduce((a, x) => a + x.w, 0);
  const lods = LOD.map((target, L) => { const res = [];
    for (const x of info) { if (L >= 2 && (x.reg === 7 || x.reg === 10)) continue; if (L === 3 && (x.part === P_HELM || x.reg === 6 && 0)) continue;
      const want = Math.max(8, Math.round(target * x.w / sum)) * 3;
      let r = x.g; if (want < x.g.length) [r] = S.simplifyWithAttributes(x.g, pos, 3, attr, 6, [.35, .35, .35, .25, .25, 1.2], null, want, 1, L >= 2 ? ['Permissive'] : []);
      if (r.length > want * 1.6) [r] = S.simplifySloppy(x.g, pos, 3, null, want, 1); res.push(...r); }
    return res; });
  const map = new Int32Array(n).fill(-1), keep = []; for (const L of lods) for (const i of L) if (map[i] < 0) { map[i] = keep.length; keep.push(i); }
  const c = keep.length, q = (x, m = 32767) => Math.max(-m, Math.min(m, Math.round(x * m)));
  const P = new Int16Array(c * 4), N = new Int8Array(c * 4), U = new Int16Array(c * 2), BI = new Uint8Array(c * 4), BW = new Uint8Array(c * 4), RP = new Uint8Array(c * 4), eid = [];
  keep.forEach((i, j) => {
    let m = 0; for (let e = 0; e < 7; e++) for (let a = 0; a < 3; a++) m = Math.max(m, Math.abs(ex[(e * n + i) * 6 + a])); const id = m > 2e-4 ? eid.push(i) : 0;
    P.set([q(pos[i * 3] / 2), q(pos[i * 3 + 1] / 2), q(pos[i * 3 + 2] / 2), id], j * 4); N.set([q(nrm[i * 3], 127), q(nrm[i * 3 + 1], 127), q(nrm[i * 3 + 2], 127), 0], j * 4); U.set([q(uv[i * 2]), q(uv[i * 2 + 1])], j * 2);
    let s = 0; const w = [0, 1, 2, 3].map(a => { const x = Math.round(bw[i * 4 + a] * 255); s += x; return x; }); w[0] += 255 - s; BW.set(w, j * 4); BI.set(bi.subarray(i * 4, i * 4 + 4), j * 4); RP.set([rp[i * 3], rp[i * 3 + 1], rp[i * 3 + 2], 0], j * 4);
  });
  // 表情：動く頂点だけ。位置は ±0.04、法線は ±2 に収める
  const E = new Int8Array((eid.length + 1) * 7 * 8); for (let e = 0; e < 7; e++) eid.forEach((i, j) => { const o = (e * (eid.length + 1) + j + 1) * 8, s = (e * n + i) * 6; for (let a = 0; a < 3; a++) { E[o + a] = q(ex[s + a] / .04, 127); E[o + 4 + a] = q(ex[s + 3 + a] / 2, 127); } });
  v.data = { count: c, pos: put(P), nrm: put(N), uv: put(U), bi: put(BI), bw: put(BW), rp: put(RP), expr: put(E), exprN: eid.length + 1, lods: lods.map(L => put(new Uint16Array(L.map(i => map[i])))) };
  console.log(k, 'verts', c, 'tris', lods.map(L => L.length / 3), 'expr', eid.length); delete v.verts; delete v.tris;
});
fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(out + '/people.bin', Buffer.concat(chunks)); fs.writeFileSync(out + '/people.json', JSON.stringify(meta)); console.log('bytes', at);

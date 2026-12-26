"""大人5人分の体・服・靴・髪・帽子・表情を作り、tmp に書き出す。間引きは simplify.mjs。
使い方: python3 build.py <mpfb2 データの場所> <書き出し先>"""
import sys, json
import numpy as np
from scipy.spatial import cKDTree
from PIL import Image
from mh import MH

m = MH(sys.argv[1]); OUT = sys.argv[2]; rng = np.random.default_rng(7)
BONES = ['pelvis', 'spine', 'chest', 'neck', 'head', 'clavL', 'clavR', 'upL', 'upR', 'foL', 'foR', 'haL', 'haR', 'thL', 'thR', 'shL', 'shR', 'ftL', 'ftR']
SKIN, HAIR, SHIRT, PANTS, SASH, SHOE, EYE, TEETH, CAP, HELM, STRAP = range(11)
P_ALL, P_SHORT, P_BUN, P_CURLY, P_CAP, P_HELM = range(6)

def bone_of(n):
    s = 1 if n.endswith('_l') else 0; b = lambda i: i if s else i + 1
    if n in ('Root', 'pelvis'): return 0
    if n == 'spine_01': return 1
    if n.startswith('spine'): return 2
    if n.startswith('neck'): return 3
    if n == 'head': return 4
    for k, i in (('clavicle', 5), ('upperarm', 7), ('lowerarm', 9), ('thigh', 13), ('calf', 15), ('foot', 17), ('ball', 17)):
        if n.startswith(k): return b(i)
    return b(11)
N = len(m.V); W = np.zeros((N, 19)); FW = {}
for n, l in m.weights().items():
    for i, x in l: W[i, bone_of(n)] += x
    if n[:4] in ('inde', 'midd', 'ring', 'pink'): FW[n] = np.array([(i, x) for i, x in l])

faces = lambda g: m.F[m.G == g]
BODY, TIGHTS = faces('body'), faces('helper-tights')
smooth01 = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

def normals(v, f):
    t = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]) if f.shape[1] == 4 else f
    n = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); o = np.zeros_like(v)
    for k in range(3): np.add.at(o, t[:, k], n)
    return o / np.maximum(np.linalg.norm(o, axis=1, keepdims=True), 1e-9)
def edges(f):
    k = f.shape[1]; e = np.concatenate([f[:, [i, (i + 1) % k]] for i in range(k)]); return e
def smooth(v, f, it, lam=.5, keep=None):
    e = np.unique(np.sort(edges(f), 1), axis=0); d = np.zeros(len(v)); np.add.at(d, e[:, 0], 1); np.add.at(d, e[:, 1], 1); v = v.copy()
    for _ in range(it):
        a = np.zeros_like(v); np.add.at(a, e[:, 0], v[e[:, 1]]); np.add.at(a, e[:, 1], v[e[:, 0]]); a /= np.maximum(d, 1)[:, None]
        k = lam if keep is None else lam * (1 - keep)[:, None]; v = v + (a - v) * np.where(d[:, None] > 0, k, 0)
    return v
def subdivide(v, w, f):
    e = np.sort(edges(f), 1); u, inv = np.unique(e, axis=0, return_inverse=True); inv = inv.ravel(); n, q = len(v), len(f)
    mid = lambda a: np.concatenate([a, (a[u[:, 0]] + a[u[:, 1]]) / 2, a[f].mean(1)]); E = [n + inv[i * q:(i + 1) * q] for i in range(4)]; c = n + len(u) + np.arange(q)
    return mid(v), mid(w), np.concatenate([np.stack([f[:, i], E[i], c, E[(i - 1) % 4]], 1) for i in range(4)])
def pick(v, w, f):
    u, inv = np.unique(f, return_inverse=True); return v[u], w[u], inv.reshape(f.shape), u
def rim(v, w, f, depth):
    """布のふちを内側へ折り、厚みを見せる"""
    e = edges(f); k = np.sort(e, 1); u, inv, c = np.unique(k, axis=0, return_inverse=True, return_counts=True); b = e[c[inv.ravel()] == 1]
    ids = np.unique(b); n = normals(v, f); mp = -np.ones(len(v), int); mp[ids] = len(v) + np.arange(len(ids))
    return np.concatenate([v, v[ids] - n[ids] * depth]), np.concatenate([w, w[ids]]), np.concatenate([f, np.stack([b[:, 1], b[:, 0], mp[b[:, 0]], mp[b[:, 1]]], 1)])
def noise3(p, seed, freq):
    r = np.random.default_rng(seed); s = np.zeros(len(p))
    for _ in range(10):
        d = r.normal(size=3); d /= np.linalg.norm(d); s += np.sin(p @ (d * freq * r.uniform(.6, 1.5)) + r.uniform(0, 6.3))
    return s / 3.2

# ---- 顔の絵の座標：全員共通（左右対称に折り返す） ----
v0 = m.body(1, .2, {'caucasian': 1}, .2, 0); J0 = lambda n: m.joint(v0, n)
eye0 = v0[np.unique(faces('helper-l-eye'))].mean(0); AX = np.array([0, eye0[1], .35])
def head_uv(v):
    # u: 正面0→うしろ1 / v: 下0→上1
    p = v - AX; phi = np.abs(np.arctan2(p[:, 0], p[:, 2])) / np.pi; return np.stack([phi ** .8, np.clip((p[:, 1] + 2.0) / 3.4, 0, 1)], 1)
UV0 = head_uv(v0)
delta = lambda n: np.linalg.norm(m.target(n), axis=1)
lip = np.clip((delta('mouth/mouth-upperlip-volume-incr') + delta('mouth/mouth-lowerlip-volume-incr')) / .035, 0, 1)
earM = np.maximum(delta('ears/l-ear-scale-incr'), delta('ears/r-ear-scale-incr')); earM = earM > earM.max() * .3
def hairline(v):
    """髪の生えぎわ。正なら髪の中（単位は約10cm）"""
    p = v - AX; a = np.abs(np.degrees(np.arctan2(p[:, 0], p[:, 2])))
    return p[:, 1] - np.interp(a, [0, 25, 45, 58, 70, 88, 100, 125, 180], [.72, .69, .46, .26, .06, -.22, .02, -.42, -.72])

VAR = [
    dict(male=1, old=.12, race={'caucasian': 1.}, mus=.35, wt=0., ex='caucasian', hair=[(P_SHORT, .13)]),
    dict(male=1, old=.8, race={'caucasian': .8, 'asian': .2}, mus=0., wt=.55, ex='caucasian', hair=[(P_SHORT, .09)]),
    dict(male=1, old=.15, race={'african': .75, 'caucasian': .25}, mus=.5, wt=-.1, ex='african', hair=[(P_CURLY, .2)]),
    dict(male=0, old=.12, race={'caucasian': .6, 'asian': .4}, mus=.2, wt=0., ex='caucasian', hair=[(P_BUN, .13)]),
    dict(male=0, old=.65, race={'caucasian': .6, 'african': .4}, mus=.1, wt=.4, ex='caucasian', hair=[(P_BUN, .15)]),
]
EXPR = {  # 1..7（0は平静）
    'smile': {'mouth-corner-puller': .9, 'eye-*-slit': .25, 'eyebrows-*-up': .2},
    'strain': {'eyebrows-*-down': .8, 'mouth-compression': .7, 'eye-*-slit': .5, 'nose-compression': .3},
    'hard': {'eyebrows-*-down': 1.1, 'eye-*-closure': .85, 'mouth-retraction': .7, 'mouth-parling': 1., 'mouth-upward-retraction': .6, 'nose-compression': .8, 'neck-platysma': .8},
    'panic': {'eyebrows-*-inner-up': 1.2, 'eye-*-opened-up': 1.2, 'mouth-open': .55, 'mouth-depression-retraction': .8, 'neck-platysma': .7},
    'laugh': {'mouth-corner-puller': 1.1, 'mouth-open': .5, 'mouth-upward-retraction': .4, 'eye-*-slit': .7, 'eye-*-closure': .3, 'eyebrows-*-up': .3},
    'blink': {'eye-*-closure': 1.},
    'wow': {'mouth-open': .6, 'mouth-protusion': .4, 'eyebrows-*-up': 1.1, 'eye-*-opened-up': 1.},
}
def expr_delta(e, race):
    d = np.zeros_like(m.V)
    for k, w in EXPR[e].items():
        for n in ([k.replace('*', s) for s in ('left', 'right')] if '*' in k else [k]): d += m.target(f'expression/units/{race}/{n}') * w
    return d

def curl(v):
    """指を軽く曲げ、肩をつかむ手にする"""
    v = v.copy()
    for s in 'lr':
        v0s = v; J = lambda n: m.joint(v0s, f'{s}-{n}')
        a, b, c = J('hand'), J('finger-2-1'), J('finger-5-1'); pn = np.cross(b - a, c - a); pn /= np.linalg.norm(pn)
        if pn[1] < 0: pn = -pn  # 手の甲側
        for fi, nm in ((2, 'index'), (3, 'middle'), (4, 'ring'), (5, 'pinky')):
            js = [J(f'finger-{fi}-{k}') for k in (1, 2, 3, 4)]; ax = np.cross(js[1] - js[0], pn); ax /= np.linalg.norm(ax)
            M = [np.eye(3), np.zeros(3)]
            for k, deg in ((1, 9), (2, 14), (3, 9)):
                t = -np.radians(deg); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); R = np.eye(3) + np.sin(t) * K + (1 - np.cos(t)) * K @ K
                T = [M[0] @ R, M[0] @ (js[k - 1] - R @ js[k - 1]) + M[1]]
                iw = FW[f'{nm}_0{k}_{s}']; i = iw[:, 0].astype(int); src = v0s[i]; acc.setdefault(s, np.zeros_like(v)); acc[s][i] += iw[:, 1:2] * ((src @ T[0].T + T[1]) - src); M = T
    return v + sum(acc.values())

def mouth_inside():
    """口の内側ほど暗くする（唇より奥にある頂点）"""
    c = m.joint(v0, 'mouth'); l = v0[lip > .5]; y, z = l[:, 1].mean(), l[:, 2].max(); o = np.zeros(len(v0)); u = np.unique(BODY); p = v0[u]
    k = (np.abs(p[:, 0]) < .3) & (np.abs(p[:, 1] - y) < .19) & (p[:, 2] < z - .1) & (lip[u] < .2); n = normals(v0, BODY)[u]
    tree = cKDTree(p); front = np.array([((np.hypot(p[:, 0] - q[0], p[:, 1] - q[1]) < .09) & (p[:, 2] > q[2] + .1)).any() for q in p[k]]); i = np.where(k)[0][front]; o[u[i]] = np.clip((z - .08 - p[i, 2]) / .15, 0, 1); return o
OCC = mouth_inside()
meta = []
for vi, cfg in enumerate(VAR):
    acc = {}; gn = 'male' if cfg['male'] else 'female'
    v = m.body(cfg['male'], cfg['old'], cfg['race'], cfg['mus'], cfg['wt'], [] if cfg['male'] else [('macrodetails/height/female-young-averagemuscle-averageweight-maxheight', .55)])
    v = curl(v)
    J = {k: m.joint(v, k) for k in ('pelvis', 'neck', 'head', 'spine-1', 'spine-2', 'spine-3', 'spine-4', 'l-clavicle', 'l-shoulder', 'l-elbow', 'l-hand', 'l-upper-leg', 'l-knee', 'l-ankle', 'r-clavicle', 'r-shoulder', 'r-elbow', 'r-hand', 'r-upper-leg', 'r-knee', 'r-ankle', 'l-finger-3-1', 'r-finger-3-1')}
    eye = v[np.unique(faces('helper-l-eye'))].mean(0); ground = v[np.unique(BODY)][:, 1].min() - .16
    parts = []  # (pos, nrm, uv, W, region, part, src)
    def add(p, w, f, region, part=P_ALL, uv=None, nrm=None, src=None, det=1., occ=None):
        n = normals(p, f) if nrm is None else nrm; t = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]) if f.shape[1] == 4 else f
        parts.append(dict(p=p, n=n, uv=np.zeros((len(p), 2)) - 1 if uv is None else uv, w=w, t=t, r=region, k=part, src=-np.ones(len(p), int) if src is None else src, det=det, occ=np.zeros(len(p)) if occ is None else occ))
    # 肌：頭・首・前腕の先と手だけ（服の下は作らない）
    q = v[BODY].mean(1); hd = W[BODY][:, :, 4].mean(1); nk = W[BODY][:, :, 3].mean(1)
    cut = J['neck'][1] - .62 + .35 * np.clip(q[:, 2] - J['neck'][2], -1, 1) * -1
    head = ((hd + nk) > .3) | ((q[:, 1] > cut) & (np.abs(q[:, 0]) < 1.25) & (W[BODY][:, :, 7:9].sum((1, 2)) < .1))
    arm = np.zeros(len(q), bool)
    for s in 'lr':
        e, h = J[f'{s}-elbow'], J[f'{s}-hand']; d = h - e; t = (q - e) @ d / (d @ d); arm |= (t > .32) & (W[BODY][:, :, [9, 11] if s == 'l' else [10, 12]].sum(2).mean(1) > .5)
    nb = normals(v, BODY)
    for sel, det in ((head, 1.), (arm, .35)):
        p, w, f, u = pick(v, W, BODY[sel]); uv = UV0[u].copy(); uv[:, 1] = uv[:, 1] * .98 + .01; bad = (m.V[u][:, 1] < 5.4) | earM[u]; uv[bad, 1] -= 1  # 負＝顔の絵を使わない
        add(p, w, f, SKIN, uv=uv if det == 1 else None, nrm=nb[u], src=u, det=det, occ=OCC[u])
    for s in 'lr':
        p, w, f, u = pick(v, W, faces(f'helper-{s}-eye')); c = p.mean(0); r = (p - c); rad = np.linalg.norm(r, axis=1).mean(); add(p, w, f, EYE, uv=np.stack([r[:, 0] / rad * .5 + .5, r[:, 1] / rad * .5 + .5], 1), src=u, det=.8)
    for g in ('helper-upper-teeth', 'helper-lower-teeth'): p, w, f, u = pick(v, W, faces(g)); add(p, w, f, TEETH, src=u, det=.3)

    # 服
    tv = smooth(v, TIGHTS, 5); tn = normals(tv, TIGHTS); tq = tv[TIGHTS].mean(1); waist = J['pelvis'][1] + .95
    A = W[TIGHTS]; armw = A[:, :, 7:13].sum(2).mean(1)
    sl = np.zeros(len(tq))
    for s, ii in (('l', [9, 11]), ('r', [10, 12])):
        e, h = J[f'{s}-elbow'], J[f'{s}-hand']; d = h - e; t = (tq - e) @ d / (d @ d); sl = np.maximum(sl, np.where(A[:, :, ii].sum(2).mean(1) > .5, t, 0))
    shirt = ((tq[:, 1] > waist - .35) | (armw > .5)) & (sl < .4) & (tq[:, 1] < J['neck'][1] - .12 + .25 * (tq[:, 2] < J['neck'][2]))
    pants = (tq[:, 1] < waist + .3) & (armw < .5) & (tq[:, 1] > J['l-ankle'][1] + .25)
    for sel, reg in ((shirt, SHIRT), (pants, PANTS)):
        p, w, f, u = pick(tv, W, TIGHTS[sel]); n = tn[u]; arms = w[:, 7:11].sum(1); y = p[:, 1]
        if reg == SHIRT: off = .17 + .1 * arms + .12 * smooth01(waist + 1.6, waist + .4, y) * (1 - arms)
        else: off = .15 + .22 * smooth01(J['l-knee'][1] + 1.2, J['l-ankle'][1] + .4, y)
        p = p + n * off[:, None]; p, w, f = subdivide(p, w, f); p = smooth(p, f, 2, .4)
        n = normals(p, f); arms = w[:, 7:11].sum(1); y = p[:, 1]
        # しわ：ひじ・ひざ・帯のまわりに寄る
        if reg == SHIRT:
            fold = np.sin(y * 5.2 + noise3(p, 3, 1.6) * 2.4) * .045 * (1 - arms) * smooth01(waist + 3.4, waist + .3, y) + noise3(p, 5, 3.2) * .03 * (1 - arms)
            for s in 'lr':
                e = J[f'{s}-elbow']; d = J[f'{s}-shoulder'] - e; L = np.linalg.norm(d); t = (p - e) @ d / L; fold += arms * (np.sign(p[:, 0]) == np.sign(e[0])) * np.sin(t * 8 + noise3(p, 11, 1.5) * 2) * .05 * np.exp(-(t / 1.1) ** 2) + 0
        else:
            k = J['l-knee'][1]; a = J['l-ankle'][1]; fold = np.sin(y * 7 + noise3(p, 6, 1.4) * 2.2) * (.05 * np.exp(-((y - k) / .7) ** 2) + .07 * smooth01(a + 1.8, a + .3, y) + .04 * smooth01(J['l-upper-leg'][1] - 1.2, J['l-upper-leg'][1] + .2, y)) + noise3(p, 8, 3.) * .025
        p = p + n * fold[:, None]; p, w, f = rim(p, w, f, .16)
        add(p, w, f, reg, det=.55)
    # えり
    c = J['neck'] + [0, -.12, .02]; an = np.linspace(0, 2 * np.pi, 25)[:-1]; rows = []
    nr = v[np.unique(BODY)]; nr = nr[np.abs(nr[:, 1] - c[1]) < .12]; nr = nr[np.hypot(nr[:, 0], nr[:, 2] - c[2]) < 1.1]; rx, rz = np.percentile(np.abs(nr[:, 0]), 90) + .2, np.percentile(np.abs(nr[:, 2] - c[2]), 92) + .2
    for dy, k in ((-.2, 1.28), (.12, 1.07), (.16, 1.0), (-.05, .96)): rows.append(np.stack([np.sin(an) * rx * k, np.full(24, dy) - .22 * np.cos(an), np.cos(an) * rz * k], 1) + c)
    p = np.concatenate(rows); f = np.array([[r * 24 + i, r * 24 + (i + 1) % 24, (r + 1) * 24 + (i + 1) % 24, (r + 1) * 24 + i] for r in range(3) for i in range(24)]); w = np.zeros((len(p), 19)); w[:, 2] = .7; w[:, 3] = .3; add(p, w, f, SHIRT, det=.3)
    # 帯：腰に何重にも巻いた布
    seg = 36; an = np.linspace(0, 2 * np.pi, seg + 1)[:-1]; ys = np.linspace(waist - .62, waist + .62, 11); tt = np.unique(TIGHTS); tb = tv[tt][W[tt][:, 7:13].sum(1) < .2]; rows = []; cz = tb[np.abs(tb[:, 1] - waist) < .3][:, 2].mean()
    for j, yy in enumerate(ys):
        b = tb[np.abs(tb[:, 1] - yy) < .22]; a = np.arctan2(b[:, 0], b[:, 2] - cz); r = np.hypot(b[:, 0], b[:, 2] - cz); R = np.array([(r * (np.cos(a - x) > .96)).max() for x in an])
        for _ in range(3): R = (np.roll(R, 1) + R * 2 + np.roll(R, -1)) / 4
        lay = .43 + .055 * np.sin(j * 2.2 + 2.2 * np.sin(an * 2 + 1)) - .1 * (abs(j - 5) == 5); rows.append(np.stack([np.sin(an) * (R + lay), yy + .07 * np.sin(an * 2 + .6), np.cos(an) * (R + lay) + cz], 1))
    p = np.concatenate(rows); f = np.array([[r * seg + i, r * seg + (i + 1) % seg, (r + 1) * seg + (i + 1) % seg, (r + 1) * seg + i] for r in range(10) for i in range(seg)]); w = np.zeros((len(p), 19)); g = smooth01(waist - .2, waist + .6, p[:, 1]); w[:, 0] = 1 - g; w[:, 1] = g; p, w, f = rim(p, w, f, .2); add(p, w, f, SASH, det=.5)
    # 靴
    for s, bi in (('l', 17), ('r', 18)):
        an_y = J[f'{s}-ankle'][1]; sel = (W[TIGHTS][:, :, bi].mean(1) > .3) & (v[TIGHTS].mean(1)[:, 1] < an_y + .22)
        p, w, f, u = pick(v, W, TIGHTS[sel]); p = smooth(p, f, 7, .5); n = normals(p, f); p = p + n * .2; low = p[:, 1] < ground + .38; p[:, 1] = np.where(low, ground + (p[:, 1] - ground).clip(0) * .25, p[:, 1])
        ed = smooth01(ground + .5, ground + .2, p[:, 1]); p += n * [1, 0, 1] * (ed * .06)[:, None]; w = np.zeros_like(w); w[:, bi] = 1; p, w, f = rim(p, w, f, .16); add(p, w, f, SHOE, det=.4)

    # 髪・手ぬぐい（頭の表面から少し浮かせて作る）
    hy = hairline(m.V * 0 + v0); sk = ~earM; fs = BODY[head]; 
    top = v[np.unique(fs)][:, 1].max(); hc = np.array([0, eye[1] + .35, J['head'][2] + .1])
    for part, th in cfg['hair'] + [(P_CAP, .13 if cfg['male'] else .2)]:
        cap = part == P_CAP; p0 = v0 - AX
        h = p0[:, 1] - np.interp(p0[:, 2] - .0, [-1.4, 1.3], [-.32, .52]) if cap else hy
        sel = (h[fs] > 0).any(1) & sk[fs].all(1) & (m.V[fs].mean(1)[:, 1] > 5.6)
        p, w, f, u = pick(v, W, fs[sel]); p = p + np.array([0, 1., 0]) * np.clip(-h[u], 0, .3)[:, None] * (1 if cap else .8); hh = np.clip(h[u], 0, None); n = nb[u]
        if part in (P_BUN,) or cap: n = normals(smooth(p, f, 6), f)
        p = p + n * (th * smooth01(-.05, .28 if not cap else .06, hh))[:, None]; hh = hh[:, None]; p, x, f = subdivide(p, np.concatenate([w, hh], 1), f); w, hh = x[:, :19], x[:, 19]; n = normals(p, f); k = smooth01(.05, .4, hh)
        if part == P_SHORT: p += n * ((noise3(p, 21, 7) * .035 + np.abs(noise3(p, 22, 14)) * .02) * k)[:, None] + np.array([0, .06, .03]) * (k * smooth01(0, .8, p[:, 1] - eye[1] - .7))[:, None]
        if part == P_CURLY: p += n * ((np.abs(noise3(p, 23, 17)) * .07 + noise3(p, 24, 6) * .03) * k)[:, None]
        if part == P_BUN: p += n * (np.sin(np.arctan2(p[:, 0], p[:, 1] - eye[1]) * 26 + noise3(p, 9, 3)) * .012 * k)[:, None]
        if cap: p += n * (np.sin(p[:, 0] * 6 + p[:, 2] * 3 + noise3(p, 31, 2) * 2) * .018)[:, None]; p, w, f = rim(p, w, f, .07)
        add(p, w, f, CAP if cap else HAIR, part, det=.35)
        def blob(c, r, reg, pt, sq=0, tw=0):
            a, b = np.meshgrid(np.linspace(0, 2 * np.pi, 17), np.linspace(0, np.pi, 11)); d = np.stack([np.sin(b) * np.cos(a), np.cos(b), np.sin(b) * np.sin(a)], -1).reshape(-1, 3); q = d * r * (1 + tw * np.sin(a * 3 + b * 5).reshape(-1, 1)) + c
            f = np.array([[j * 17 + i, j * 17 + i + 1, (j + 1) * 17 + i + 1, (j + 1) * 17 + i] for j in range(10) for i in range(16)]); w = np.zeros((len(q), 19)); w[:, 4] = 1; add(q, w, f, reg, pt, det=.25)
        bk = p[:, 2].min()
        if part == P_BUN: blob(np.array([0, eye[1] + .45, bk - .12]), np.array([.36, .34, .3]), HAIR, part, tw=.07)
        if cap: blob(np.array([0, eye[1] - .12, bk + .06]), np.array([.14, .1, .1]), CAP, part, tw=.1); blob(np.array([.12, eye[1] - .42, bk + .1]), np.array([.1, .3, .04]), CAP, part, tw=.1); blob(np.array([-.1, eye[1] - .38, bk + .08]), np.array([.09, .26, .04]), CAP, part, tw=.1)
    # ヘルメット（登山用の形。あごひも付き）
    if vi in (0, 3):
        hp = v[np.unique(fs)]; hp = hp[hp[:, 1] > eye[1] + .2]; hx, hz0, hz1 = np.abs(hp[:, 0]).max(), hp[:, 2].min(), hp[:, 2].max(); C = np.array([0, eye[1] + .42, (hz0 + hz1) / 2 - .02]); R = np.array([hx + .2, top - C[1] + .24, (hz1 - hz0) / 2 + .24])
        nu, nv = 48, 14; P = []
        for j in range(nv + 1):
            for i in range(nu):
                a = 2 * np.pi * i / nu; b = np.pi * .5 * j / nv * 1.13; q = np.array([np.sin(a) * np.sin(b), np.cos(b), np.cos(a) * np.sin(b)]); ridge = .035 * (np.abs(q[0]) < .2) * smooth01(1., .5, b) + .03 * ((np.abs(q[0]) > .42) & (np.abs(q[0]) < .6)) * (b < 1.35)
                x = C + q * R * (1 + ridge); 
                if j == nv: x = x + np.array([q[0] * .06, 0, q[2] * .1 + .06 * (q[2] > .5)])
                P.append(x)
        P = np.array(P); f = np.array([[j * nu + i, (j + 1) * nu + i, (j + 1) * nu + (i + 1) % nu, j * nu + (i + 1) % nu] for j in range(nv) for i in range(nu)]); w = np.zeros((len(P), 19)); w[:, 4] = 1; P, w, f = rim(P, w, f, .1); add(P, w, f, HELM, P_HELM, det=.8)
        tree = cKDTree(v[np.unique(fs)]); sv = v[np.unique(fs)]; chin = sv[(np.abs(sv[:, 0]) < .1) & (sv[:, 2] > eye[2] - .35)]; chinY = m.joint(v, 'mouth')[1] - .62; mz = m.joint(v, 'mouth')[2]
        for s in (1, -1):
            for zz in (.42, -.3):
                pts = np.array([[s * .82, eye[1] + .35, C[2] + zz], [s * .78, eye[1] - .3, C[2] + .1 + zz * .5], [s * .66, eye[1] - .75, C[2] + .22 + zz * .1], [s * .38, chinY - .0, mz - .02], [0, chinY - .1, mz + .12]]); t = np.linspace(0, 4, 21); pl = np.stack([np.interp(t, range(5), pts[:, k]) for k in range(3)], 1); pl = smooth(pl, np.stack([np.arange(20), np.arange(1, 21), np.arange(1, 21), np.arange(20)], 1), 0)
                dd, ii = tree.query(pl); nn = nb[np.unique(fs)[ii]]; pl = sv[ii] * .0 + pl; o = np.einsum('ij,ij->i', pl - sv[ii], nn); pl = pl + nn * np.clip(.06 - o, 0, .5)[:, None]
                tg = np.gradient(pl, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); sd = np.cross(tg, nn); q = np.concatenate([pl - sd * .07, pl + nn * .03, pl + sd * .07]); f = np.array([[r * 21 + i, r * 21 + i + 1, (r + 1) * 21 + i + 1, (r + 1) * 21 + i] for r in range(2) for i in range(20)]); w = np.zeros((63, 19)); w[:, 4] = 1; f = np.concatenate([f, f[:, ::-1]]); add(q, w, f, STRAP, P_HELM, nrm=np.concatenate([nn, nn, nn]), det=.3)

    # まとめて書き出す（肩の上面＝1.12 になる大きさにそろえる）
    sc = 1.12 / (J['l-shoulder'][1] + .72 - ground); O = np.array([0, ground, 0]); base = 0; ps, idx = [], []
    for q in parts: idx.append(q['t'] + base); base += len(q['p'])
    cat = lambda k: np.concatenate([q[k] for q in parts]); P = (cat('p') - O) * sc; NR = cat('n'); src = cat('src')
    reg = np.concatenate([np.full(len(q['p']), q['r']) for q in parts]); prt = np.concatenate([np.full(len(q['p']), q['k']) for q in parts]); det = np.concatenate([np.full(len(q['p']), q['det']) for q in parts])
    WW = cat('w'); order = np.argsort(-WW, 1)[:, :4]; ww = np.take_along_axis(WW, order, 1); ww /= ww.sum(1, keepdims=True)
    EX = np.zeros((7, len(P), 6), np.float32); ok = src >= 0; hmask = ok & np.isin(reg, [SKIN, TEETH]) & (P[:, 1] > .9)
    for i, e in enumerate(EXPR):
        d = expr_delta(e, cfg['ex']); nn = normals(v + d, BODY) - nb; EX[i, hmask, :3] = d[src[hmask]] * sc; sk_ = hmask & (reg == SKIN); EX[i, sk_, 3:] = nn[src[sk_]]
    T = np.concatenate(idx); tag = f'{OUT}/v{vi}'
    P.astype('f4').tofile(tag + '.pos'); NR.astype('f4').tofile(tag + '.nrm'); cat('uv').astype('f4').tofile(tag + '.uv'); order.astype('u1').tofile(tag + '.bi'); ww.astype('f4').tofile(tag + '.bw'); np.stack([reg, prt, (cat('occ') * 255).astype(int)], 1).astype('u1').tofile(tag + '.rp'); det.astype('f4').tofile(tag + '.det'); EX.astype('f4').tofile(tag + '.ex'); T.astype('u4').tofile(tag + '.idx')
    G = lambda k: ((J[k] - O) * sc).round(5).tolist()
    meta.append(dict(verts=len(P), tris=len(T), male=cfg['male'], helmet=vi in (0, 3), hair=cfg['hair'][0][0], stature=float((top - ground) * sc), joints={k: G(k) for k in J}, eye=((eye - O) * sc).round(5).tolist()))
    print(vi, len(P), len(T), 'stature', round((top - ground) * sc, 3), 'scale', round(sc, 4))
json.dump(dict(bones=BONES, variants=meta), open(f'{OUT}/meta.json', 'w'))

# ---- 顔の絵（色むら・唇・まゆ・ひげ・髪の生えぎわ）----
S = 512; X = np.zeros((S, S, 3)); D = np.full((S, S), -1.); L = np.zeros((S, S))
hf = BODY[(W[BODY][:, :, 3:5].sum(2).mean(1) > .5) & ~earM[BODY].any(1)]; tr = np.concatenate([hf[:, [0, 1, 2]], hf[:, [0, 2, 3]]]); tr = tr[(v0[tr][:, :, 0] > -1e-4).all(1)]
rad = np.hypot(v0[:, 0], v0[:, 2] - AX[2])
for t in tr:
    a, b, c = UV0[t] * S; x0, y0 = np.floor(np.minimum(np.minimum(a, b), c)).astype(int) - 1; x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int) + 1
    if x1 - x0 > 120: continue
    x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, S - 1), min(y1, S - 1); gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5)
    den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
    if abs(den) < 1e-9: continue
    l1 = ((b[1] - c[1]) * (gx - c[0]) + (c[0] - b[0]) * (gy - c[1])) / den; l2 = ((c[1] - a[1]) * (gx - c[0]) + (a[0] - c[0]) * (gy - c[1])) / den; l3 = 1 - l1 - l2; ins = (l1 > -.03) & (l2 > -.03) & (l3 > -.03)
    r = l1 * rad[t[0]] + l2 * rad[t[1]] + l3 * rad[t[2]]; sub = D[y0:y1 + 1, x0:x1 + 1]; w_ = ins & (r > sub); sub[w_] = r[w_]
    X[y0:y1 + 1, x0:x1 + 1][w_] = (l1[..., None] * v0[t[0]] + l2[..., None] * v0[t[1]] + l3[..., None] * v0[t[2]])[w_]; L[y0:y1 + 1, x0:x1 + 1][w_] = (l1 * lip[t[0]] + l2 * lip[t[1]] + l3 * lip[t[2]])[w_]
from scipy.ndimage import distance_transform_edt, gaussian_filter
hole = D < 0; ii = distance_transform_edt(hole, return_distances=False, return_indices=True); X = X[ii[0], ii[1]]; L = gaussian_filter(L[ii[0], ii[1]], .7)
gy, gx = np.mgrid[0:S, 0:S]; r2 = np.random.default_rng(3)
def fbm(sx, sy, o=4):
    s = 0
    for k in range(o): s = s + gaussian_filter(r2.normal(size=(S, S)), (sy / 2 ** k, sx / 2 ** k), mode='wrap') * np.sqrt(sx * sy) / 2 ** k / 2 ** k * 1.5
    return s
P = X - eye0; ax_ = np.abs(X[..., 0]); mo = J0('mouth'); lipY = v0[lip > .5][:, 1].mean(); lipZ = v0[lip > .5][:, 2].max()
lashes = np.concatenate([v0[np.unique(faces(f'helper-l-eyelashes-{k}'))] for k in (1, 2)]); dl = cKDTree(lashes).query(X.reshape(-1, 3))[0].reshape(S, S); ey = v0[np.unique(faces('helper-l-eye'))]; de = np.linalg.norm(X - eye0, axis=2)
mott = fbm(26, 26); fine = r2.normal(size=(S, S)); fine = gaussian_filter(fine, .7) * 1.4
front = smooth01(85, 70, np.abs(np.degrees(np.arctan2(X[..., 0], X[..., 2] - AX[2])))); cheek = np.exp(-(((ax_ - .52) / .24) ** 2 + ((X[..., 1] - eye0[1] + .42) / .2) ** 2)); nose = np.exp(-((ax_ / .17) ** 2 + ((X[..., 1] - eye0[1] + .42) / .13) ** 2)) * (X[..., 2] > lipZ + .02)
sock = np.exp(-(((ax_ - .31) / .22) ** 2 + ((P[..., 1] + .13) / .09) ** 2))
col = np.ones((S, S, 3)) * (1 + mott[..., None] * .05 + fine[..., None] * .035)
def tint(mask, c): col[:] = col * (1 - mask[..., None]) + col * np.array(c) * mask[..., None]
cheek *= front; sock *= front; tint(np.clip(cheek * .55 + nose * .6, 0, 1), [1.02, .84, .80]); tint(sock * .5, [.84, .76, .78]); tint(np.clip(L * 1.25, 0, 1) * .85, [.86, .56, .55])
tint(np.clip(np.exp(-(dl / .045) ** 2), 0, 1) * .8, [.22, .15, .13]); tint(np.exp(-((np.abs(X[..., 1] - lipY) / .018) ** 2)) * (ax_ < .27) * (X[..., 2] > lipZ - .3) * .7, [.4, .2, .2])
strand = fbm(1.1, 5, 2); strand = np.clip(strand * .55 + .55, 0, 1)
t = (ax_ - .1) / .5; bc = .135 + .095 * np.sin(np.clip(t, 0, 1) * np.pi * .8) - .02 * t; th = .052 * (1 - .55 * np.clip(t, 0, 1)); brow = front * np.exp(-((P[..., 1] - bc) / th) ** 4) * smooth01(0, .12, t) * smooth01(1.05, .8, t) * np.clip(.45 + strand * .8, 0, 1)
stip = np.clip(fbm(.8, 1.5, 1) * .6 + .55, 0, 1)
mst = np.exp(-(((X[..., 1] - lipY - .19) / .1) ** 4)) * smooth01(.42, .3, ax_) * (X[..., 2] > lipZ - .45); an = np.abs(np.degrees(np.arctan2(X[..., 0], X[..., 2] - AX[2])))
jaw = smooth01(lipY + np.interp(an, [0, 20, 40, 60, 80, 95], [-.12, -.12, .05, .3, .75, .9]) + .0, lipY + np.interp(an, [0, 20, 40, 60, 80, 95], [-.24, -.24, -.12, .1, .55, .7]), X[..., 1]) * smooth01(98, 84, an) * smooth01(lipY - 1.05, lipY - .8, X[..., 1])
beard = np.clip(np.maximum(mst, jaw) - L * 1.5, 0, 1) * (.35 + .65 * stip)
hl = hairline(X.reshape(-1, 3)).reshape(S, S); hairm = smooth01(-.05, .1, hl + (stip - .5) * .16)
col = np.clip(col * .8, 0, 1)
PAD = lambda a: np.pad(a, ((5, 5), (0, 0), (0, 0)), 'edge')
def out(a, n): Image.fromarray((np.flipud(a).clip(0, 1) * 255).astype('u1')).resize((512, 512)).save(f'{OUT}/{n}.webp', quality=88, method=6)
out(PAD(col), 'face_color')
out(PAD(np.stack([brow, beard, hairm], -1)), 'face_mask')
# ---- 布のしわと織り目（くり返せる凹凸の絵）----
S = 256
def tile(fx, fy): return gaussian_filter(r2.normal(size=(S, S)), (fy, fx), mode='wrap')
h = tile(5, 16); h = h / h.std() * .5 + tile(14, 9) / tile(14, 9).std() * .5; h = np.tanh(h) ; hh = h * 1.6
gxn = np.roll(hh, -1, 1) - np.roll(hh, 1, 1); gyn = np.roll(hh, -1, 0) - np.roll(hh, 1, 0); st = tile(.7, 9); st = st / st.std() * .22 + .5
Image.fromarray((np.stack([gxn * .9 + .5, gyn * .9 + .5, st], -1).clip(0, 1) * 255).astype('u1')).save(f'{OUT}/cloth.webp', quality=88, method=6)

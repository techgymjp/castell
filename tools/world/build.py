"""石畳・壁・瓦・空の絵を作る。使い方: python3 build.py <assets の場所>"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
OUT = sys.argv[1]; r = np.random.default_rng(12)
def fbm(S, s0, o=5, seed=0, sy=1.):
    g = np.random.default_rng(seed); h = np.zeros((S, S))
    for k in range(o):
        s = s0 / 2 ** k; n = gaussian_filter(g.normal(size=(S, S)), (s * sy, s), mode='wrap'); h += n / n.std() / 1.8 ** k
    return h / h.std()
def normal(h, k):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; dy = (np.roll(h, 1, 0) - np.roll(h, -1, 0)) * k; n = np.stack([-dx, -dy, np.ones_like(h)], -1); return n / np.linalg.norm(n, axis=-1, keepdims=True) * .5 + .5
def save(a, n, q=82): Image.fromarray((a.clip(0, 1) * 255).astype('u1')).save(f'{OUT}/{n}.webp', quality=q, method=6)
# 石畳：角の丸い石。上下左右につながる
S = 1024; n = 13; pts = []
for y in range(n):
    for x in range(n): pts.append([(x + (y % 2) * .5 * 0 + .5 * (y % 2) + r.normal() * .09) % n, (y + .5 + r.normal() * .07) % n])
pts = np.array(pts) / n * S; k = len(pts); allp = np.concatenate([pts + [dx * S, dy * S] for dx in (-1, 0, 1) for dy in (-1, 0, 1)]); gy, gx = np.mgrid[0:S, 0:S]; wx, wy = fbm(S, 16, 3, 5) * 3, fbm(S, 16, 3, 6) * 3
q = np.stack([gx + wx, gy + wy], -1).reshape(-1, 2); t = cKDTree(allp); d, i = t.query(q, k=2, p=2.6); e = ((d[:, 1] - d[:, 0]) / 2).reshape(S, S); idx = (i[:, 0] % k).reshape(S, S)
gap = np.clip((e - 2.5) / 9, 0, 1); dome = np.sqrt(np.clip(1 - (1 - np.clip(e / 24, 0, 1)) ** 2, 0, 1)); f = fbm(S, 7, 4, 8); g2 = fbm(S, 40, 4, 9); fine = r.normal(size=(S, S))
h = gap * (dome * 1.0 + .3 + (r.random(k)[idx] - .5) * .25) + f * .035 * gap + gaussian_filter(fine, .8) * .02
tone = (r.random(k) * .34 + .74)[idx]; hue = r.random((k, 3))[idx] * [.1, .06, .1] + [.95, .97, .95]; base = np.array([.60, .535, .455])
c = base * hue * tone[..., None] * (1 + f[..., None] * .05 + g2[..., None] * .045 + gaussian_filter(fine, .6)[..., None] * .05); dirt = np.array([.25, .205, .16]) * (1 + f[..., None] * .12); a = np.clip(gap * 1.15, 0, 1)[..., None]; c = c * a + dirt * (1 - a); c *= (.72 + .28 * np.clip(dome * 1.25, 0, 1))[..., None]
save(c, 'stone_color', 80); save(normal(h, 3.2), 'stone_normal', 84)
# 壁：塗り壁のむらと汚れ
S = 512; a, b, d = fbm(S, 50, 6, 21), fbm(S, 10, 5, 22), fbm(S, 9, 4, 23, 7.); w = 1 + a * .045 + b * .03 + np.minimum(d + .4, 0) * .05 + r.normal(size=(S, S)) * .012; crack = np.exp(-(np.abs(fbm(S, 60, 5, 31)) / .012) ** 2) * (fbm(S, 70, 2, 32) > .7); w -= crack * .2
save(np.stack([w * .86, w * .85 - a * .006, w * .835 - a * .014], -1), 'wall', 80)
# 瓦：半円の瓦が並ぶ
S = 512; u = (gx[:S, :S] / S * 12) % 1; row = gy[:S, :S] / S * 8; v = row % 1; bump = np.sqrt(np.clip(1 - ((u - .5) * 2) ** 2, 0, 1)); id_ = (np.floor(gx[:S, :S] / S * 12) + 12 * np.floor(row)).astype(int); tn = (r.random(96) * .42 + .72)[id_]; sh = (.38 + .62 * bump) * (.62 + .38 * np.clip(v * 4, 0, 1)); c = np.array([.66, .36, .24]) * (tn * sh * (1 + fbm(S, 12, 4, 41) * .09))[..., None]; save(c, 'roof', 80)
# 空：夕方。横は一周、縦は地平線から真上
H, Wd = 256, 1024; g = np.random.default_rng(77); lat = np.linspace(1, 0, H)[:, None]; cl = np.zeros((H, Wd))
for s in (60, 28, 13, 6, 3): m = gaussian_filter(g.normal(size=(H, Wd)), (s * .28, s * 1.2), mode=('nearest', 'wrap')); cl += m / m.std() * s ** .75
cl /= cl.std(); hz, mid, top = np.array([1.0, .80, .58]), np.array([.72, .78, .82]), np.array([.30, .47, .68]); t1 = np.clip(lat / .28, 0, 1)[..., None]; t2 = np.clip((lat - .2) / .8, 0, 1)[..., None] ** .8; sky = (hz * (1 - t1) + mid * t1) * (1 - t2) + top * t2; sky = np.broadcast_to(sky, (H, Wd, 3)).copy()
m = np.clip((cl - .25) / 1.5, 0, 1) * np.clip(lat / .1, 0, 1) * np.clip((1 - lat) / .35, 0, 1); lit = np.clip(.75 + (cl - np.roll(cl, 5, 0)) * .55, .45, 1.1)[..., None]; cc = np.array([1.0, .90, .80]) * lit; sky = sky * (1 - m[..., None] * .85) + cc * m[..., None] * .85; save(sky, 'sky', 84)

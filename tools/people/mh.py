"""MakeHuman 系の人体データ（CC0）を読む。anny パッケージに同梱の mpfb2 データを使う。"""
import gzip, json, os
import numpy as np

class MH:
    def __init__(s, root):
        s.root = root; V, T, F, FT, G = [], [], [], [], []; g = None
        for l in open(f'{root}/3dobjs/base.obj'):
            p = l.split()
            if not p: continue
            if p[0] == 'v': V.append([float(x) for x in p[1:4]])
            elif p[0] == 'vt': T.append([float(x) for x in p[1:3]])
            elif p[0] == 'g': g = p[1]
            elif p[0] == 'f':
                a = [q.split('/') for q in p[1:]]; F.append([int(q[0]) - 1 for q in a]); FT.append([int(q[1]) - 1 for q in a]); G.append(g)
        s.V, s.T, s.F, s.FT, s.G = np.array(V), np.array(T), np.array(F), np.array(FT), np.array(G)
        s.cache = {}
    def target(s, name):
        if name not in s.cache:
            d = np.zeros_like(s.V); p = f'{s.root}/targets/{name}.target.gz'
            for l in gzip.open(p, 'rt'):
                q = l.split()
                if len(q) == 4 and q[0] != '#': d[int(q[0])] = [float(x) for x in q[1:]]
            s.cache[name] = d
        return s.cache[name]
    def body(s, male, old, race, muscle, weight, extra=()):
        """大人だけを作る（年齢は young と old の間に限る）。muscle, weight は -1〜1"""
        v = s.V.copy()
        def tri(x, lo, mid, hi): return [(lo, max(0, -x)), (mid, 1 - abs(x)), (hi, max(0, x))]
        for gn, gw in (('male', male), ('female', 1 - male)):
            for an, aw in (('young', 1 - old), ('old', old)):
                if gw * aw == 0: continue
                for r, rw in race.items(): v += s.target(f'macrodetails/{r}-{gn}-{an}') * gw * aw * rw
                for mn, mw in tri(muscle, 'minmuscle', 'averagemuscle', 'maxmuscle'):
                    for wn, ww in tri(weight, 'minweight', 'averageweight', 'maxweight'):
                        if mw * ww: v += s.target(f'macrodetails/universal-{gn}-{an}-{mn}-{wn}') * gw * aw * mw * ww
        for n, w in extra: v += s.target(n) * w
        return v
    def joint(s, v, name): return v[np.unique(s.F[s.G == 'joint-' + name])].mean(0)
    def weights(s, rig='game_engine'):
        j = json.load(open(f'{s.root}/rigs/standard/weights.{rig}.json')); return j.get('weights', j)

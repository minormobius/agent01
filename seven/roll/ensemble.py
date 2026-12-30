# Reads sheets.jsonl files made by ensemble.sh: python3 ensemble.py DIR... > summary table by number of layers
import json, sys, glob, os, math, collections
import numpy as np
rows = []
for d in sys.argv[1:]:
    for f in ([d] if d.endswith('.jsonl') else glob.glob(os.path.join(d, 'sheets.jsonl'))):
        for l in open(f):
            r = json.loads(l); r['src'] = f; rows.append(r)
by = collections.defaultdict(list)
for r in rows: by[r['n']].append(r)
q = lambda v, p: float(np.quantile(v, p))
print(f"{'layers':>6} {'sheets':>6} {'corners':>7} | gap: 10% median 90%   best | {'spacing':>7} {'out':>5} {'P2':>6} {'Rg':>5} {'rim r':>5} {'turn':>5} | corners per unit volume, inner / densest | same-side share")
for n in sorted(by):
    R = by[n]; g = [r['gap'] for r in R if r['gap'] < 8] or [9]; med = lambda k: float(np.median([r[k] for r in R])); V = R[0]['V']
    sh = np.mean([r['shell'] for r in R], axis=0); vol = np.array([4 / 3 * math.pi * (((i + 1) / 2) ** 3 - (i / 2) ** 3) for i in range(len(sh))]); rho = sh / vol; side = np.sum([r['side'] for r in R], axis=0)
    print(f"{n:6d} {len(R):6d} {V:7d} | {q(g,.1):9.4f} {q(g,.5):6.4f} {q(g,.9):6.4f} {max(g):6.4f} | {med('spacing'):7.3f} {med('out'):5.2f} {med('P2'):6.3f} {med('rg'):5.2f} {np.median([r['ringR'][n] for r in R]):5.2f} {med('turn_med'):5.2f} | {rho[:4].mean():5.2f} {rho.max():5.2f} | {(side[0]+side[2])/side.sum():.3f}")
print('\nclose pairs (closer than d, parts that share no corner) per corner of the sheet, median over sheets, and the local exponent')
D = [.02, .03, .05, .08, .12, .18, .26, .34]
for n in sorted(by):
    N = np.array([[sum(r['near'][:int(round(d * 100))]) / r['V'] for d in D] for r in by[n]]); m = N.mean(0); ex = [math.log(m[i + 1] / m[i]) / math.log(D[i + 1] / D[i]) if m[i] > 0 else float('nan') for i in range(len(D) - 1)]
    print(f'{n:3d}', ' '.join(f'{d}:{v:.4f}' for d, v in zip(D, m)), '| exponents', ' '.join(f'{e:.2f}' for e in ex))
print('\nfold at an edge (rms, degrees) by ring of its inner end, and mean spacing by ring')
for n in sorted(by): print(f'{n:3d}', ' '.join(f'{v:5.1f}' for v in np.mean([r["foldrms"] for r in by[n]], axis=0)), ' | ', ' '.join(f'{v:.2f}' for v in np.mean([r["gapR"] for r in by[n]], axis=0)[1:]))
print('\nalignment of facing sheets (P2) by their distance, tenths of a unit')
for n in sorted(by): P = np.array([r['p2'] for r in by[n]]); W = np.array([r['p2n'] for r in by[n]]); print(f'{n:3d}', ' '.join(f'{v:.3f}' for v in (P * W).sum(0) / np.maximum(1, W.sum(0))))
print('\nfold patterns round a corner (which of the seven folds are up: classes up to turning and turning over), share of corners; random signs in brackets')
rnd = collections.Counter()
def cls(b):
    best = 128
    for g in range(28):
        w = 0
        for k in range(7):
            j = (7 - k + g // 4) % 7 if g & 1 else (k + g // 4) % 7
            on = b >> j & 1
            if g & 2: on ^= 1
            if on: w |= 1 << k
        best = min(best, w)
    return best
for b in range(128): rnd[cls(b)] += 1 / 128
for n in sorted(by):
    c = collections.Counter()
    for r in by[n]:
        for k, v in r['words'].items(): c[int(k)] += v
    t = sum(c.values()); print(f'{n:3d}', ' '.join(f'{k:07b}:{c[k]/t:.3f}({rnd[k]:.3f})' for k in sorted(rnd, key=lambda k: -c[k])))

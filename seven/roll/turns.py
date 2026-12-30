# Bend in turns: python3 -I turns.py STATE.bin OUTDIR ROLL OUTWARD [--rounds 30] [--workers 4] [--seconds 10] [--plain 1] [--more 1] [--seed 0]     (numpy)
# STATE.bin comes from `outward ... --raw 1`, with .state and .load beside it. What counts is misfit + spring energy. Each round every worker picks a corner by what it adds to the misfit,
# cuts the last two layers around it (three, half of the time, when it lies deep), lets `roll --resume --face` plant them again by the motion the rest has, with everything a few steps away
# held still, and bends the whole on for some seconds, those that come near for longer (--more). Every
# --plain rounds one worker only bends on, for comparison. The least misfit goes on to the next round.
import os, struct, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np

def disk(n):                                   # numbered as disk.hpp: corners, triangles, ring, and for each layer its rim corners, apexes and private corners
    b = list(range(1, 8)); V = 8; T = [(0, b[i], b[(i + 1) % 7]) for i in range(7)]; ring = [0] + [1] * 7; deg = [7] + [2] * 7; lev = {}
    def tri(a, c, d):
        T.append((a, c, d))
        for v in (a, c, d): deg[v] += 1
    for r in range(2, n + 1):
        m = len(b); ap = list(range(V, V + m)); V += m; ring += [r] * m; deg += [0] * m; ex = [[] for _ in b]; nb = []
        for i in range(m): tri(b[i], ap[i], b[(i + 1) % m])
        for i in range(m):
            v = b[i]; need = 7 - deg[v]; ex[i] = list(range(V, V + need - 1)); V += need - 1; ring += [r] * (need - 1); deg += [0] * (need - 1); ch = [ap[i - 1]] + ex[i] + [ap[i]]
            for k in range(len(ch) - 1): tri(v, ch[k], ch[k + 1])
            nb += ch[:-1]
        lev[r] = (b, ap, ex); b = nb
    return V, np.array(T), np.array(ring), lev

def main():
    src, out, roll, outward = sys.argv[1:5]; o = dict(zip(sys.argv[5::2], sys.argv[6::2])); g = lambda k, d: type(d)(o.get('--' + k, d)); workers, sec = g('workers', 4), g('seconds', 10); rng = np.random.default_rng(g('seed', 0)); os.makedirs(out, exist_ok=True)
    n = int(np.fromfile(src, np.int32, 1)[0]); V, T, ring, lev = disk(n); E = {}; order = []                     # edges in the order of disk.hpp
    for t in T:
        for i in range(3):
            a, b = sorted((int(t[i]), int(t[(i + 1) % 3])))
            order.append((a, b))
    order = np.array(sorted(set(order))); nb = [set() for _ in range(V)]
    for a, b in order: nb[a].add(int(b)); nb[b].add(int(a))
    env = dict(os.environ, OMP_NUM_THREADS='1'); V0 = int((ring < n).sum())
    def ball(cs, k):
        d = {int(c): 0 for c in cs}; q = list(d)
        for v in q:
            if d[v] < k:
                for w in nb[v]:
                    if w not in d: d[w] = d[v] + 1; q.append(w)
        return d
    def misfit(p): return float(np.fromfile(p + '.load').sum())
    def bend(a, b, warm): subprocess.run([outward, a, b, '--seconds', str(sec), '--raw', '1', '--warm', warm, '--stall', '1e-6'], env=env, stdout=subprocess.DEVNULL, timeout=sec * 3 + 60)
    def attempt(best, k, tag, seed, t):
        r = np.random.default_rng(seed); d = f'{out}/{tag}'; os.makedirs(d, exist_ok=True)
        if k == 0 and t % g('plain', 1) == 0: bend(best, d + '/b.bin', best + '.state'); return 'bent on', d + '/b.bin'
        l = np.fromfile(best + '.load'); l[ring < 2] = 0; c = int(r.choice(V, p=l / l.sum())); deep = ring[c] < n - 1; wide = 2 if deep else int(r.integers(1, 3)); low = n if r.random() < .5 and not deep else n - 1
        if ring[c] < n - 2 and r.random() < .5: low, wide = n - 2, 1
        wide = max(wide, low - ring[c]); near = ball([c], wide); gone = {v for v in near if ring[v] >= low and ring[v] > ring[c] or ring[v] == n}
        for q in range(max(low, 3), n + 1):                                        # a fan goes as a whole, and with a corner all that stands on it
            b, ap, ex = lev[q]; m = len(b)
            for j in range(m):
                if b[j] in gone or b[(j + 1) % m] in gone: gone.add(ap[j])
            for j in range(m):
                if b[j] in gone or ap[j] in gone or ap[j - 1] in gone or set(ex[j]) & gone: gone |= set(ex[j])
        if not gone: return 'nothing to cut', None
        y = np.fromfile(best + '.state'); x = y[:3 * V].reshape(-1, 3).copy(); u = y[3 * V:6 * V].reshape(-1, 3).copy(); on = np.ones(V, np.int8); gi = np.array(sorted(gone)); on[gi] = 0; u[gi] = 0; x[gi] = x[0]; tv = on.astype(float); L0 = np.linalg.norm(x[order[:, 0]] - x[order[:, 1]], axis=1); L0[~(on[order].all(1))] = .05
        with open(d + '/s.bin', 'wb') as f: f.write(struct.pack('3i', n, V, len(order)) + struct.pack('2d', 3e-6, .3) + x.tobytes() + tv.tobytes() + on.tobytes() + np.ones(len(order)).tobytes() + L0.tobytes())
        u[:V0].tofile(d + '/m'); fr = np.zeros(V, np.int8); fr[list(ball(gone, 2))] = 1; fr.tofile(d + '/free')
        for f in (f'{d}/loose_{n}.bin',):
            if os.path.exists(f): os.remove(f)
        a = [roll, '--to', str(n), '--resume', d + '/s.bin', '--motion', d + '/m', '--free', d + '/free', '--deep', '1', '--face', '4', '--faceforce', '1e-3', '--bend', '3e-4', '--tol', '.06', '--done', '.05', '--loose', '1', '--seed', str(seed), '--threads', '1', '--dt', '.02', '--mu', '3e-6', '--margin', '.7', '--skin', '.15', '--every', '1000', '--out', d]
        what = f'corner {c} of ring {ring[c]}, {len(gone)} corners anew'
        try: subprocess.run(a, env=env, stdout=open(d + '/log', 'w'), timeout=12)
        except subprocess.TimeoutExpired: return what + ', not closed', None
        if not os.path.exists(f'{d}/loose_{n}.bin'): return what + ', not closed', None
        bend(f'{d}/loose_{n}.bin', d + '/b.bin', best + '.state')
        for z in range(g('more', 1)):                                             # one that comes near gets more time
            m = misfit(d + '/b.bin')
            if m > (4 if z == 0 else 2) * misfit(best) + .5 or m < 1e-9: break
            bend(d + '/b.bin', d + '/c.bin', d + '/b.bin.state'); what += '+'
            for e in ('', '.state', '.load'): os.replace(d + '/c.bin' + e, d + '/b.bin' + e)
        return what, d + '/b.bin'
    best = src; now = misfit(src); print(f'start: misfit + springs {now:.4g}', flush=True)
    for t in range(g('rounds', 30)):
        with ThreadPoolExecutor(workers) as ex: res = list(ex.map(lambda k: attempt(best, k, f'w{k}', 7919 * (t + 1) * workers + k + g('seed', 0) * 1000003, t), range(workers)))
        val = [(misfit(p), k) if p and os.path.exists(p + '.load') else (9e9, k) for k, (w, p) in enumerate(res)]; m, k = min(val)
        print(f'round {t + 1}: ' + ' | '.join(f'{w}: {v[0]:.4g}' if v[0] < 9e8 else w for (w, p), v in zip(res, val)), flush=True)
        if m < now:
            for e in ('', '.state', '.load'): open(f'{out}/best.bin{e}', 'wb').write(open(res[k][1] + e, 'rb').read())
            best, now = f'{out}/best.bin', m
        if now < 1e-9: break
    print(f'end: misfit + springs {now:.4g}, {best}', flush=True)
main()

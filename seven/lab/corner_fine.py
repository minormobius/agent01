"""Rounds 7 and later of the corner box proof: as corner_guard.py, with corner_fine.cpp in place of corner_guard.cpp, which lets the bound try harder on tiny boxes (OUTWARD.md, "A box proof for the corner").

  python seven/lab/corner_fine.py <S> <margin> <round> <part> <parts> <minutes> <rule file> <out dir under the data directory> <last round of corner_pool.py>

The bound, the rule and the file format are those of corner_pool.py. Two things differ. A ray much narrower than the widest is no longer cut.
And the slivers the old cutting left are first widened: every side shorter than 1/32 of the longest (rounded up to a power of two) is moved
out to that grid, and boxes inside others are dropped. That can only make the list cover more; it is checked here for every piece.
"""
import glob, hashlib, math, os, random, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
S, margin, rnd, part, parts, minutes, rule, out, old = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), float(sys.argv[6]), sys.argv[7], sys.argv[8], int(sys.argv[9])
data = os.environ.get('SEVEN_DATA', '.'); top = os.path.join(data, out); here = os.path.join(top, 'r%02d' % rnd); os.makedirs(here, exist_ok=True)
GXX = ['g++', '-O3', '-march=native', '-fno-math-errno', '-fno-trapping-math', '-ffinite-math-only', '-fno-signed-zeros', '-fopenmp', '-w']   # never -ffast-math
exe = os.path.join(data, 'corner_guard_%d' % os.getpid()); env = dict(os.environ, RULE=rule, OMP_NUM_THREADS='1')
sha = lambda b: hashlib.sha256(b).hexdigest()[:16]; code = lambda f: sha(open(os.path.join(HERE, f), 'rb').read())
def stop(why):
    for x in ('', 'b', 'g', '.in'):
        if os.path.exists(exe + x): os.remove(exe + x)
    sys.exit(why)

def lines(r):   # what round r left. Every part must have reported: nothing may be lost without a word
    fs = sorted(glob.glob(os.path.join(top, 'r%02d' % r, 'part-*.txt'))); got = []; heard = {}
    for f in fs:
        n = os.path.basename(f)[5:-4].split('-of-'); heard.setdefault(int(n[1]), set()).add(int(n[0])); t = open(f).read().splitlines()
        if not t or not t[-1].startswith('END in ') or int(t[-1].split()[-1]) != len(t) - 1: stop('damaged: ' + f)
        got += [x[2:] if x.startswith('O ') else x for x in t[:-1]]
    if len(heard) != 1 or list(heard.values())[0] != set(range(list(heard)[0])): stop('round %d: not every part reported: %s' % (r, {k: len(v) for k, v in heard.items()}))
    return got

def widen(L):
    by = {}
    for l in L:
        w = l.split(); x = [float(v) for v in w[2:]]; s = 2.0 ** math.ceil(math.log2(max(x[2 * j + 1] - x[2 * j] for j in range(7)) / 32)); y = []
        for a, b in zip(x[::2], x[1::2]): y += [max(-1.0, math.floor(a / s) * s), min(1.0, math.ceil(b / s) * s)] if b - a < s else [a, b]
        by.setdefault(w[0], []).append((x, tuple(y)))
    inside = lambda p, q: all(q[k] <= p[k] and p[k + 1] <= q[k + 1] for k in range(0, 14, 2)); new = []
    for u, P in by.items():
        keep = []
        for y in sorted({y for _, y in P}, key=lambda y: (-math.prod(y[k + 1] - y[k] for k in range(0, 14, 2)), y)):
            if not any(inside(y, z) for z in keep): keep.append(y)
        for x, _ in P:
            if not any(inside(x, z) for z in keep): stop('a piece of %s is not covered' % u)
        new += ['%s 60 %s' % (u, ' '.join('%.17g' % v for v in z)) for z in keep]
    return new

L = lines(rnd - 1); n = len(L)
if rnd == old + 1: L = widen(L)
L.sort(); random.Random(rnd).shuffle(L); mine = L[part::parts]
print('round %d: %d pieces were left, %d boxes in the list (%s), %d here; bound %s cuts %s rule %s' % (rnd, n, len(L), sha('\n'.join(L).encode()), len(mine), code('corner_box.cpp'), code('corner_fine.cpp'), sha(open(rule, 'rb').read())), flush=True)
name = os.path.join(here, 'part-%03d-of-%03d.txt' % (part, parts))
if not L: print('PROVED: nothing is left'); stop(0)
for src, what in (('corner_geom', 'angle'), ('corner_cost', 'cost')):   # the two stress tests, on this machine
    subprocess.run(GXX + ['-o', exe + 'g', os.path.join(HERE, src + '.cpp'), '-lquadmath'], check=True); t = subprocess.run([exe + 'g', '20', str(rnd * 1000 + part + 1)], env=env, capture_output=True, text=True); print(t.stdout.strip().split('\n')[-1], flush=True)
    if t.returncode: stop('the %s bounds fail on this machine' % what)
subprocess.run(GXX + ['-o', exe + 'b', os.path.join(HERE, 'corner_box.cpp')], check=True)
for light, a, b in ((dict(NFINE='80', WMIN='.005'), part % 4, 4), ({}, part, 160)):   # soundness of the bound, as in corner_pool.py
    chk = subprocess.run([exe + 'b', 'check', S, margin, os.path.join(HERE, 'sheets/corner_check.txt'), str(a), str(b)], env=dict(env, **light), capture_output=True, text=True)
    print('SOUND' if chk.returncode == 0 else 'UNSOUND', chk.stdout.strip().split('\n')[-1], flush=True)
    if chk.returncode: stop('soundness check failed')
subprocess.run(GXX + ['-o', exe, os.path.join(HERE, 'corner_fine.cpp')], check=True)
open(exe + '.in', 'w').write(''.join(l + '\n' for l in mine))
p = subprocess.run([exe, S, margin, str(minutes * 60), exe + '.in', name, '200'], env=env)
stop(p.returncode)

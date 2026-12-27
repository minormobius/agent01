"""The corner inequality as one shared list of boxes (OUTWARD.md, "A box proof for the corner").

  python seven/lab/corner_pool.py <S> <margin> <round> <part> <parts> <minutes> <rule file> <out dir under the data directory> <seed>

corner_prove.py ties a grid box to one part, and a single heavy box can hold a part for hours. Here the boxes still to be proved are one list, shuffled anew every round and dealt out to all parts.
The list of round 1 is the whole grid. With <seed> the name of an out dir of corner_prove.py, the boxes that run has done are left out and the pieces it had left come in their place; "none": everything from the start.
The list of round r is what all parts of round r-1 left. A part that did not report counts as having done nothing: its share is worked out again. When the list is empty, everything is PROVED.
"""
import glob, hashlib, os, random, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
S, margin, rnd, part, parts, minutes, rule, out, seed = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), float(sys.argv[6]), sys.argv[7], sys.argv[8], sys.argv[9]
data = os.environ.get('SEVEN_DATA', '.'); top = os.path.join(data, out); os.makedirs(os.path.join(top, 'r%02d' % rnd), exist_ok=True)
name = lambda r, k: os.path.join(top, 'r%02d' % r, 'part-%03d-of-%03d.txt' % (k, parts))
exe = os.path.join(data, 'corner_pool_%d' % os.getpid())
GXX = ['g++', '-O3', '-march=native', '-fno-math-errno', '-fno-trapping-math', '-ffinite-math-only', '-fno-signed-zeros', '-fopenmp', '-w']   # never -ffast-math
env = dict(os.environ, RULE=rule, OMP_NUM_THREADS='1')
sha = lambda b: hashlib.sha256(b).hexdigest()[:16]
def stop(why):
    for f in (exe, exe + 'g', exe + '.in'):
        if os.path.exists(f): os.remove(f)
    sys.exit(why)
subprocess.run(GXX + ['-o', exe, os.path.join(HERE, 'corner_box.cpp')], check=True)

def first():
    grid = subprocess.run([exe, 'grid', S, margin, '0'], env=env, capture_output=True, text=True, check=True).stdout.splitlines()
    if seed == 'none': return grid
    done, opened, left = set(), set(), {}
    files = glob.glob(os.path.join(data, seed, '*.state'))
    if not files: stop('no .state files in ' + seed)
    for f in files:
        for l in open(f):
            w = l.split(None, 2)
            if w[0] == 'D': done.add(w[1])
            elif w[0] == 'L': left.setdefault(w[1], []).append(w[1] + ' ' + w[2].strip())
            else: opened.add(w[1].strip())   # "O": it had open boxes, so take the grid box again
    got = []
    for l in grid:
        u = l.split(None, 1)[0]
        if u in done: continue
        got += left[u] if u in left and u not in opened else [l]
    return got

def todo(r):   # the list of round r, in the order it is dealt out
    if r == 1: L = first()
    else:
        prev, L, missing = None, [], []
        for k in range(parts):
            try: t = open(name(r - 1, k)).read().splitlines()
            except OSError: t = []
            if t and t[-1].startswith('END in '):
                if len(t) - 1 != int(t[-1].split()[-1]): stop('damaged: ' + name(r - 1, k))
                L += [x[2:] if x.startswith('O ') else x for x in t[:-1]]
            else:
                prev = todo(r - 1) if prev is None else prev; L += prev[k::parts]; missing.append(k)
        if missing: print('round %d: no report from parts %s, their boxes are taken again' % (r - 1, missing))
    L.sort(); random.Random(r).shuffle(L); return L

L = todo(rnd); mine = L[part::parts]
print('round %d: %d boxes in the list (%s), %d here; code %s rule %s' % (rnd, len(L), sha('\n'.join(L).encode()), len(mine), sha(open(os.path.join(HERE, 'corner_box.cpp'), 'rb').read()), sha(open(rule, 'rb').read())), flush=True)
if not L: print('PROVED: nothing is left'); stop(0)
for src, what in (('corner_geom', 'angle'), ('corner_cost', 'cost')):   # the two stress tests, on this machine
    subprocess.run(GXX + ['-o', exe + 'g', os.path.join(HERE, src + '.cpp'), '-lquadmath'], check=True); t = subprocess.run([exe + 'g', '20', str(rnd * 1000 + part + 1)], env=env, capture_output=True, text=True); print(t.stdout.strip(), flush=True)
    if t.returncode: stop('the %s bounds fail on this machine' % what)
for light, a, b in ((dict(NFINE='80', WMIN='.005'), part % 4, 4), ({}, part, 160)):   # soundness: a quarter of the corners with less refining (four neighbouring parts take all), then a few just as the prover runs. The values belong to sheets/corner_box.rule
    chk = subprocess.run([exe, 'check', S, margin, os.path.join(HERE, 'sheets/corner_check.txt'), str(a), str(b)], env=dict(env, **light), capture_output=True, text=True)
    print('SOUND' if chk.returncode == 0 else 'UNSOUND', chk.stdout.strip().split('\n')[-1], flush=True)
    if chk.returncode: stop('soundness check failed')
open(exe + '.in', 'w').write('\n'.join(mine) + '\n')
p = subprocess.run([exe, 'work', S, margin, str(minutes * 60), exe + '.in', name(rnd, part), '160'], env=env)
stop(p.returncode)

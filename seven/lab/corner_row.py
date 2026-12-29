"""One row of the lone pleat's certificate (forever/three_rows.md) as a shared list of boxes.

  python seven/lab/corner_row.py <V | W | E | N> <margin> <round> <part> <parts> <minutes> <out dir under the data directory>

As corner_pool.py: the list of round 1 is the whole grid, shuffled anew every round and dealt out to all parts; the list of round r is what the parts of round r-1 left.
A part that did not report counts as having done nothing. When the list is empty, the row is PROVED (numerically: padding stands in for directed rounding).
Row N is the ordinary corner: the last pieces of corner12 (round 7 of corner_fine.py) with the same rule and corner_row.cpp's finer tables. Its constant stands outside the weights ("K" in the rule file).
Rule and test corners: sheets/row_<X>.rule and row_<X>.check. The exponent is 1/4, which covers every one below it.
"""
import glob, hashlib, os, random, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
row, margin, rnd, part, parts, minutes, out = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), float(sys.argv[6]), sys.argv[7]
data = os.environ.get('SEVEN_DATA', '.'); top = os.path.join(data, out, row); os.makedirs(os.path.join(top, 'r%02d' % rnd), exist_ok=True); rule = os.path.join(HERE, 'sheets/row_%s.rule' % row)
name = lambda r, k, n=parts: os.path.join(top, 'r%02d' % r, 'part-%03d-of-%03d.txt' % (k, n)); exe = os.path.join(data, 'corner_row_%s_%d' % (row, os.getpid()))
GXX = ['g++', '-O3', '-march=native', '-fno-math-errno', '-fno-trapping-math', '-ffinite-math-only', '-fno-signed-zeros', '-fopenmp', '-w']   # never -ffast-math
env = dict(os.environ, RULE=rule, OMP_NUM_THREADS='1'); sha = lambda b: hashlib.sha256(b).hexdigest()[:16]; code = lambda f: sha(open(os.path.join(HERE, f), 'rb').read())
def stop(why):
    for f in (exe, exe + 'g', exe + '.in'):
        if os.path.exists(f): os.remove(f)
    sys.exit(why)
subprocess.run(GXX + ['-DRAYS=%d' % (5 if row == 'V' else 7), '-o', exe, os.path.join(HERE, 'corner_row.cpp')], check=True)

def todo(r):   # the list of round r, in the order it is dealt out
    if r == 1 and row == 'N':
        L = []; fs = sorted(glob.glob(os.path.join(data, 'corner12/r07/part-*-of-048.txt')))
        if len(fs) != 48: stop('round 7 of corner12: %d of 48 parts' % len(fs))
        for f in fs:
            t = open(f).read().splitlines()
            if not t[-1].startswith('END in ') or int(t[-1].split()[-1]) != len(t) - 1: stop('damaged: ' + f)
            L += [x[2:] if x.startswith('O ') else x for x in t[:-1]]
    elif r == 1: L = subprocess.run([exe, 'grid', '.25', margin, '0'], env=env, capture_output=True, text=True, check=True).stdout.splitlines()
    else:
        prev, L, missing = None, [], []; fs = glob.glob(os.path.join(top, 'r%02d' % (r - 1), 'part-*-of-*.txt')); ns = {int(f[-7:-4]) for f in fs}
        if len(ns) != 1: stop('round %d: nothing there, or two different numbers of parts' % (r - 1))
        n = ns.pop()   # the number of parts may change from round to round
        for k in range(n):
            try: t = open(name(r - 1, k, n)).read().splitlines()
            except OSError: t = []
            if t and t[-1].startswith('END in '):
                if len(t) - 1 != int(t[-1].split()[-1]): stop('damaged: ' + name(r - 1, k))
                L += [x[2:] if x.startswith('O ') else x for x in t[:-1]]
            else: prev = todo(r - 1) if prev is None else prev; L += prev[k::n]; missing.append(k)
        if missing: print('round %d: no report from parts %s, their boxes are taken again' % (r - 1, missing))
    L.sort(); random.Random(r).shuffle(L); return L

for c in ('g++ --version | head -1', 'ldd --version | head -1', "grep -m1 'model name' /proc/cpuinfo"): print(subprocess.run(c, shell=True, capture_output=True, text=True).stdout.strip(), flush=True)   # what the bounds were computed with, for audits
print(' '.join(GXX[1:]), flush=True)
L = todo(rnd); mine = L[part::parts]
print('row %s round %d: %d boxes in the list (%s), %d here; code %s rule %s' % (row, rnd, len(L), sha('\n'.join(L).encode()), len(mine), code('corner_row.cpp'), sha(open(rule, 'rb').read())), flush=True)
if not L: print('PROVED: nothing is left'); stop(0)
subprocess.run(GXX + ['-o', exe + 'g', os.path.join(HERE, 'corner_geom.cpp'), '-lquadmath'], check=True); t = subprocess.run([exe + 'g', '20', str(rnd * 1000 + part + 1)], env=env, capture_output=True, text=True); print(t.stdout.strip().split('\n')[-1], flush=True)   # the angle bounds, shared with corner_box.cpp, on this machine
if t.returncode: stop('the angle bounds fail on this machine')
chk = subprocess.run([exe, 'check', '.25', margin, os.path.join(HERE, 'sheets/corner_check.txt' if row == 'N' else 'sheets/row_%s.check' % row), str(part % 20), '20'], env=dict(env, NFINE='80', WMIN='.005'), capture_output=True, text=True); print('SOUND' if chk.returncode == 0 else 'UNSOUND', chk.stdout.strip().split('\n')[-1], flush=True)   # no bound above the value of a real corner (with less refining, or it takes an hour; that only makes bounds lower)
if chk.returncode: stop('soundness check failed')
open(exe + '.in', 'w').write(''.join(l + '\n' for l in mine))
p = subprocess.run([exe, 'work', '.25', margin, str(minutes * 60), exe + '.in', name(rnd, part), '200'], env=env); stop(p.returncode)

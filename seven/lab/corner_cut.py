"""Help corner_box over boxes with two rays near the vertical, where it keeps cutting the wrong ray.

  python seven/lab/corner_cut.py <S> <margin> <minutes> <rule file> <out file> <grid box, first digits> <left file> [<left file> ..]

Takes the pieces of one grid box that a round of corner_pool.py left, cuts every ray that reaches the vertical and is wider than 1e-6
at 1 - 2^-k, and hands the pieces to corner_box.cpp as it stands. Only the list of boxes changes, never the bound.
The pieces must cover what they came from: neighbours share an end, as the same number. That is checked here before the run.
"""
import itertools, os, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
S, margin, minutes, rule, out, key, files = *sys.argv[1:7], sys.argv[7:]

def cuts(a, b):
    if a < 0 and b <= 0: return [-x for x in reversed(cuts(-b, -a))]
    if not (b > 1 - 1e-6 and b - a > 1e-6): return [a, b]
    return [a] + [x for x in (1 - 2.0 ** -k for k in range(3, 48)) if a < x < b] + [b]

took, give = 0, []
for f in files:
    L = open(f).read().splitlines()
    if not L or L[-1].split()[:2] != ['END', 'in'] or int(L[-1].split()[-1]) != len(L) - 1: sys.exit('damaged: ' + f)
    for l in L[:-1]:
        w = l.split(); w = w[1:] if w[0] == 'O' else w
        if not w[0].startswith(key): continue
        x = [float(v) for v in w[2:]]; assert len(x) == 14; took += 1
        C = [cuts(x[2 * i], x[2 * i + 1]) for i in range(7)]
        for i, c in enumerate(C): assert c[0] == x[2 * i] and c[-1] == x[2 * i + 1] and all(p < q for p, q in zip(c, c[1:]))
        for q in itertools.product(*[list(zip(c, c[1:])) for c in C]):
            give.append(' '.join([w[0], '60'] + ['%.17g' % v for p in q for v in p]))
print('grid box %s: %d pieces left, %d after the cuts' % (key, took, len(give)), flush=True)
if not give: sys.exit('nothing to do')
with tempfile.TemporaryDirectory() as d:
    exe = d + '/box'; n = os.cpu_count() or 1
    subprocess.run(['g++', '-O3', '-march=native', '-fno-math-errno', '-fno-trapping-math', '-ffinite-math-only', '-fno-signed-zeros', '-fopenmp', '-w', '-o', exe, HERE + '/corner_box.cpp'], check=True)
    ps = []
    for k in range(n):
        open('%s/in%d' % (d, k), 'w').write('\n'.join(give[k::n]) + '\n')
        ps.append(subprocess.Popen([exe, 'work', S, margin, str(float(minutes) * 60), '%s/in%d' % (d, k), '%s/out%d' % (d, k), '160'], env=dict(os.environ, RULE=rule, OMP_NUM_THREADS='1'), stdout=subprocess.PIPE, text=True))
    said = [p.communicate()[0].strip().splitlines()[-1] for p in ps]; left = []
    for k, p in enumerate(ps):
        L = open('%s/out%d' % (d, k)).read().splitlines()
        if p.returncode or L[-1].split()[:2] != ['END', 'in'] or int(L[-1].split()[2]) != len(give[k::n]) or int(L[-1].split()[-1]) != len(L) - 1: sys.exit('a run failed: ' + said[k])
        left += L[:-1]
print('\n'.join(said)); open(out, 'w').write('\n'.join(left + ['END in %d left %d' % (len(give), len(left))]) + '\n')
print('PROVED: nothing of this grid box is left' if not left else 'left: %d' % len(left))

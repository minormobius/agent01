"""Compile fold_box.cpp and prove part of a payment rule's inequality at one corner, for every power in [S1, S2] (forever/slow/README.md, section 6).

  python seven/lab/fold_prove.py <S1> <S2> <margin> <part> <parts> <minutes> <rule: a name in sheets/> <out dir under the data directory>

The heights are cut to a fixed grid of 132,665 boxes; part k of n takes the boxes whose hash lies in [k/n, (k+1)/n). A .state file keeps what is done, and the same command goes on from there.
Every run first repeats two tests on its own machine: the cost of a ray against long double (fold_cost.cpp), and bounds against real corners (sheets/<rule>.check, a different share for each part).
The last line says PROVED or INCOMPLETE. All parts PROVED together: the inequality holds at every corner, up to rounding (padded, not directed)."""
import hashlib, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); S1, S2, margin = sys.argv[1:4]; part, parts = int(sys.argv[4]), int(sys.argv[5]); minutes, name, out = float(sys.argv[6]), sys.argv[7], sys.argv[8]
data = os.path.join(os.environ.get('SEVEN_DATA', '.'), out); os.makedirs(data, exist_ok=True); log = os.path.join(data, 'part-%03d-of-%03d.txt' % (part, parts)); exe = os.path.join(data, 'fold_%d' % os.getpid())
rule, check = (os.path.join(HERE, 'sheets', name + e) for e in ('.rule', '.check')); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]
GXX = ['g++', '-O3', '-march=native', '-fno-math-errno', '-fno-trapping-math', '-ffinite-math-only', '-fno-signed-zeros', '-fopenmp', '-w']   # never -ffast-math: it may undo the factoring that keeps the angles right near a pole
env = dict(os.environ, RULE=rule, S1=S1, S2=S2, STATE=log[:-3] + 'state', OMP_NUM_THREADS='1', GRP='16', NMAX='300', GVS='9,7,5,3.5,2.5,1.6,1'); mark = '%s %s %s %s %s' % (sha(os.path.join(HERE, 'fold_box.cpp')), sha(rule), S1, S2, margin); src = log[:-3] + 'src'
if (os.path.exists(env['STATE']) or os.path.exists(log)) and (not os.path.exists(src) or open(src).read() != mark): sys.exit('the .state file belongs to other code or another rule: use a new out dir')
if os.path.exists(log) and ' PROVED' in open(log).read().split('END')[-1][:12]: print('already proved:', log); sys.exit()
try:
    for f in ('fold_cost', 'fold_box'): subprocess.run(GXX + ['-o', exe + f, os.path.join(HERE, f + '.cpp')], check=True)
    t = subprocess.run([exe + 'fold_cost', '20', str(part + 1)], env=env, capture_output=True, text=True); print(t.stdout.strip(), flush=True)
    if t.returncode or 'PASS' not in t.stdout: sys.exit('the cost bounds fail on this machine')
    t = subprocess.run([exe + 'fold_box', 'check', S2, margin, check, str(part), str(max(parts, 24))], env=env, capture_output=True, text=True); print(t.stdout.strip().split('\n')[-1], flush=True)
    if t.returncode: sys.exit('soundness check failed')
    open(src, 'w').write(mark)
    with open(log, 'a') as f:
        f.write('source and rule %s\n' % mark); f.flush(); p = subprocess.Popen([exe + 'fold_box', 'prove', S2, margin, str(minutes * 60), repr(part / parts), repr((part + 1) / parts), '160'], env=env, stdout=subprocess.PIPE, text=True)
        for l in p.stdout: f.write(l); f.flush(); print(l, end='', flush=True)
    sys.exit(p.wait())
finally:
    for f in ('fold_cost', 'fold_box'):
        if os.path.exists(exe + f): os.remove(exe + f)

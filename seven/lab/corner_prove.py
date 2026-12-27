"""Compile corner_box.cpp and prove part of the corner inequality (OUTWARD.md, "A corner is seven heights").

  python seven/lab/corner_prove.py <S> <margin> <part> <parts> <minutes> <rule file> <out dir under the data directory> [threads]

The heights are cut to a fixed grid; part k of n takes the grid boxes whose hash lies in [k/n, (k+1)/n). Work that is not finished in the time is kept in a .state file beside the
log, and the same command goes on from there. The last line of the
output says PROVED or INCOMPLETE. All parts PROVED together: the inequality holds for every corner, up to rounding (padded, not directed).
"""
import os, subprocess, sys, hashlib
HERE = os.path.dirname(os.path.abspath(__file__))
S, margin, part, parts, minutes, rule, out = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5]), sys.argv[6], sys.argv[7]
data = os.environ.get('SEVEN_DATA', '.'); os.makedirs(os.path.join(data, out), exist_ok=True)
log = os.path.join(data, out, 'part-%03d-of-%03d.txt' % (part, parts))
exe = os.path.join(data, 'corner_box_%d' % os.getpid())
GXX = ['g++', '-O3', '-march=native', '-fno-math-errno', '-fno-trapping-math', '-ffinite-math-only', '-fno-signed-zeros', '-fopenmp', '-w']   # never -ffast-math: it may undo the factoring that keeps the angles right near a pole
subprocess.run(GXX + ['-o', exe, os.path.join(HERE, 'corner_box.cpp')], check=True)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]
env = dict(os.environ, RULE=rule, STATE=log[:-3] + 'state', OMP_NUM_THREADS=sys.argv[8] if len(sys.argv) > 8 else '1')
mark = '%s %s' % (sha(os.path.join(HERE, 'corner_box.cpp')), sha(rule)); src = log[:-3] + 'src'   # a .state file is only good for the code and the rule that wrote it
if (os.path.exists(env['STATE']) or os.path.exists(log)) and (not os.path.exists(src) or open(src).read() != mark): os.remove(exe); sys.exit('the .state file belongs to other code or another rule: use a new out dir')
if os.path.exists(log) and ' PROVED' in open(log).read().split('END')[-1][:12]: os.remove(exe); print('already proved:', log); sys.exit()
open(src, 'w').write(mark)
for src_, what in (('corner_geom', 'angle'), ('corner_cost', 'cost')):   # the two stress tests, on this machine
    subprocess.run(GXX + ['-o', exe + 'g', os.path.join(HERE, src_ + '.cpp'), '-lquadmath'], check=True); t = subprocess.run([exe + 'g', '20', str(part + 1)], env=env, capture_output=True, text=True); os.remove(exe + 'g'); print(t.stdout.strip(), flush=True)
    if t.returncode: os.remove(exe); sys.exit('the %s bounds fail on this machine' % what)
chk = subprocess.run([exe, 'check', S, margin, os.path.join(HERE, 'sheets/corner_check.txt')], env=dict(env, NFINE='80', WMIN='.005'), capture_output=True, text=True)   # soundness on this machine first; the values belong to sheets/corner_box.rule
print(chk.stdout.strip().split('\n')[-1], flush=True)
if chk.returncode: os.remove(exe); sys.exit('soundness check failed')
with open(log, 'a') as f:
    f.write('source %s rule %s\n' % (sha(os.path.join(HERE, 'corner_box.cpp')), sha(rule))); f.flush()
    p = subprocess.Popen([exe, 'prove', S, margin, str(minutes * 60), repr(part / parts), repr((part + 1) / parts), '160'], env=env, stdout=subprocess.PIPE, text=True)
    for l in p.stdout: f.write(l); f.flush(); print(l, end='', flush=True)
os.remove(exe); sys.exit(p.wait())

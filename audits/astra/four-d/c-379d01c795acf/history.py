"""Independent report accounting and exact collapsed-axis tests. No solver imports."""
import csv
import json
import random
import re
import subprocess
import sys
from fractions import Fraction as F
from pathlib import Path


def source(sha, name):
    return subprocess.check_output(['git', 'rev-parse', '--verify', sha+':'+name], text=True).strip()


def history(data):
    with Path(__file__).with_name('workers.tsv').open() as f:
        workers = list(csv.DictReader(f, delimiter='\t'))
    assert len({j['job'] for j in workers}) == len(workers) == 72
    seen = {}
    visits = discards = 0
    for rnd in range(1,7):
        run = data/'runs'/f'out-{16+rnd}'
        rec = json.loads((run/'run.json').read_text())
        sha = rec['code']
        assert rec['result'] == 'success'
        jobs = [j for j in workers if rec['log'].endswith('/'+j['run'])]
        assert len(jobs) == 12
        assert {(j['status'],j['image'],j['imageVersion'],j['explicitROUNDS']) for j in jobs} == {
            ('success','ubuntu-26.04','20261214.36.1','false')}
        drivers = ['corner_pool.py'] if rnd <= 2 else ['corner_guard.cpp','corner_guard.py']
        paths = ['.github/compute/seven-run.mjs','.github/workflows/seven-compute.yml']
        for name in paths + ['seven/lab/'+f for f in drivers+['corner_box.cpp','sheets/corner_box.rule']]:
            blob = source(sha,name)
            assert seen.setdefault(name,blob) == blob
        parts = {}
        for report in sorted(run.glob('pool-*/*.log')):
            log = report.read_text()
            argv = log.splitlines()[0].split()
            assert argv[2:6] == ['seven/lab/'+drivers[-1],'0.25','0.001',str(rnd)]
            i = int(argv[6])
            assert i not in parts and argv[7]=='48'
            assert 'e6fbd2f4229dd2c1' in log and 'rule b038cac2cce5e51a' in log
            if rnd > 2:
                assert 'cuts 70bcccfb6b41be1c' in log
            (m,) = re.findall(r'WORK in (\d+) finished \d+ left (\d+) open (\d+) visits (\d+)',log)
            roots,left,parked,n = map(int,m)
            f = data/'tmp/corner12'/f'r{rnd:02d}'/f'part-{i:03d}-of-048.txt'
            *rows,end = f.read_text().splitlines()
            assert end == f'END in {roots} left {left}' and left == len(rows)
            assert parked == sum(s.startswith('O ') for s in rows)
            # n + roots = two per drop, one per depth stop or saved node.
            drops,r = divmod(n + roots - left - parked,2)
            assert r == 0 and 0 <= drops <= n-parked
            parts[i] = n,drops
        assert set(parts)==set(range(48))
        n,drops = map(sum,zip(*parts.values()))
        visits += n
        discards += drops
        print('round', rnd, sha, 'visits',n,'discards',drops)
        if rnd in (3,4,6):
            print('cumulative',visits,discards)
    for name,blob in sorted(seen.items()):
        print(name,blob)
    assert visits == 484829560


def ranges(row):
    label,depth,*xs = row.removeprefix('O ').split()
    return label,int(depth),list(zip(map(float,xs[::2]),map(float,xs[1::2])))


def upper(a,b):
    # J²=3/4−3x²/4−(y−x/2)². A separation bound suffices on some
    # rectangles. Otherwise take the constrained minimum of the convex
    # quadratic by projecting each endpoint onto the opposite interval.
    if all(u<=0<=v for u,v in (a,b)):
        return F(3,4)
    def edge(x,interval):
        x = F(x)
        u,v = map(F,interval)
        delta = max(0,u-x/2,x/2-v)
        return F(3,4)*(1-x*x) - delta**2
    return max([edge(x,b) for x in a]+[edge(y,a) for y in b])


def collapsed(data):
    folder = data/'tmp/corner12'
    roots = sorted(line.removeprefix('O ') for f in (folder/'r01').glob('part*txt')
                   for line in f.read_text().splitlines()[:-1])
    random.Random(2).shuffle(roots)
    total = outside = 0
    for i,f in enumerate(sorted((folder/'r02').glob('part*txt'))):
        choices = list(map(ranges,roots[i::48]))
        for k,line in enumerate(f.read_text().splitlines()[:-1]):
            tag,d,q = ranges(line)
            assert len(q)==7 and all(a<=b for a,b in q)
            for j,(x,y) in enumerate(q):
                if x!=y:
                    continue
                total += 1
                parent, = [p for t,h,p in choices if tag==t and h<=d and
                           all(lo<=a and (l==j or b<=hi)
                               for l,((lo,hi),(a,b)) in enumerate(zip(p,q)))]
                bad = x>parent[j][1]
                outside += bad
                bounds = [min(upper(z,q[j-1]),upper(z,q[(j+1)%7]))
                          for z in [q[j],parent[j]]]
                assert bounds[0]<-F('2e-14') and (not bad or bounds[1]<-F('7e-13'))
                print('part,offset,axis,escaped,max J²,restored max J²',i,k,j,bad,
                      *(f'{float(z):.8g}' for z in bounds))
    assert (total,outside)==(5,4)


if __name__=='__main__':
    history(Path(sys.argv[1]))
    collapsed(Path(sys.argv[1]))

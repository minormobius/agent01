"""Build the new tests on Astra's earlier independent column graph."""
from pathlib import Path
import sys,runpy
from pysat.card import ITotalizer
from pysat.solvers import Solver
base=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(base/'c-dd6aede499b92'))
from collar import Chart
repeat=sys.argv[1]=='repeat'
old=Chart.rule
def canon(q):
    d,i=q
    if d==1:return (d,i%18)
    if d in limits:
        lo,n=limits[d]
        return d,lo+(i-lo)%n
    return q
def rule(self,on,off):
    if repeat:
        if any(v[0]>7 for v in on):return
        on=[canon(v) for v in on]
        off=[canon(v) for v in off if v[0]<=7]
    old(self,on,off)
def link(self,v):
    d,i=v
    if d!=1:return orig(self,v)
    return [(1,i-1)]+self.kids(v)+[(1,i+1)]+([(0,i+1)] if i%2 else [])+[(0,i-i%2)]
orig=Chart.link
Chart.link=link
Chart.rule=rule
Chart.solve=lambda *args:None
test=Chart(7,51,8)
limits={}
for d in range(2,9):
    w=[j for k,j in test.id if k==d]
    limits[d]=(min(w),len(w))
sys.argv=['blocks.py','36']
c=runpy.run_path(str(base/'c-268e4d1c4c349'/'blocks.py'))['c']
c.fixed.update({(0,i):True for i in range(30)})
def extra(o,flags):
    ring=c.link(o)
    for i in range(7):
        seq=ring[i:]+ring[:i]
        pins=seq[1:4]
        if min(q[0] for q in pins)<2: continue
        def fan(v):return set(c.link(v))-set(ring)-{o}
        outside=set.union(*(fan(v) for v in pins))
        assert len(outside)==10
        for end,adj in [(seq[0],seq[-1]),(seq[4],seq[5])]:
            # Walk from O along the far lateral edge and omit its second face.
            around=c.link(end)
            j=around.index(adj)
            far,=[w for w in (around[j-1],around[(j+1)%7]) if w!=o]
            flank=outside | (fan(end)-{far})
            assert len(flank)==12
            c.rule(pins,flank)
        if flags:
            for v in seq[5:]: c.rule(pins,outside|{v})
for v in c.id:
    if v[0]<=(7 if repeat else 6):extra(v,repeat and v[0]<=5)
if repeat:
    for i in range(3,21):extra((1,i),True)
    for v in c.id:
        if v[0]==8:c.rows.append([-c.id[v]])
K=53 if repeat else 36
order=[n for v,n in c.id.items() if not repeat or v[0]<=7]
print('variables',len(order),'clauses before outer check',len(c.rows),flush=True)
if not repeat:
    cut=len(c.rows)
    for v in c.id:
        if v[0]==7:extra(v,False)
def models(rows):
    with Solver(name='cadical300',bootstrap_with=rows) as sat, ITotalizer(lits=order,ubound=K,top_id=len(c.id)) as T:
        sat.append_formula(T.cnf.clauses)
        sat.add_clause([-T.rhs[K]])
        count=0
        while sat.solve():
            yes=set(sat.get_model())
            active=[v for v,n in c.id.items() if n in yes]
            assert len(active)==K
            print(K,sorted(active),flush=True)
            count+=1
            sat.add_clause([-c.id[v] for v in active])
        return count
if not repeat:assert models(c.rows[:cut])==7
n=models(c.rows)
print('final count',n)
assert n==(2 if repeat else 0)

"""Column graph from the shared/private substitution. Requires python-sat."""
from bisect import bisect_right
from itertools import accumulate
from pysat.solvers import Solver
from pysat.card import ITotalizer

def ring(ii):return [(2,j) for j in ii]

class Chart:
    def __init__(self,lo,hi,D=6,short=False):
        # Code 1 for shared and 0 for private. Each 1 emits 10, each 0 emits 100.
        E,W=('011','101') if short else ('110111101','110110110')
        self.fixed={(1,i):(W if i%2 else E)[(i-i%2)%len(E)]=='1' for i in range(30)}
        self.start={}
        self.col={}
        self.rows=[]
        shared=[j%2 for j in range(30)]
        for d in range(1,D+1):
            ends=self.start[d]=list(accumulate((3-u for u in shared),initial=0))
            shared=[0]*ends[-1]
            for x in ends[:-1]:shared[x]=1
            for j in range(ends[-1]):
                ancestor=bisect_right(ends,j-1)-1
                self.col[d+1,j]=j if d==1 else self.col.get((d,ancestor),-1)
        points=sorted([v for v,k in self.col.items() if lo<=k<=hi and v[0]<=D],
                      key=lambda v:(self.col[v],v))
        self.id={v:j for j,v in enumerate(points,1)}
    def kids(self,v):
        d,i=v
        a,b=self.start[d][i:i+2]
        return [(d+1,j) for j in range(a,b+1)]
    def link(self,v):
        d,i=v
        a=self.start[d-1]
        j=bisect_right(a,i)-1
        arc=[(d,i-1)]+self.kids(v)+[(d,i+1),(d-1,j)]
        if i==a[j]:arc.append((d-1,j-1))
        assert len(arc)==len(set(arc))==7
        return arc
    def rule(self,live,options):
        row=set()
        for group,sign in ((live,-1),(options,1)):
            for v in group:
                if v in self.id:row.add(sign*self.id[v])
                elif self.fixed.get(v,sign>0)==(sign>0):return # arbitrary exterior
        if all(-i not in row for i in row): self.rows.append(sorted(row))
    def stars(self,face=False):
        for v in self.id:
            arc=self.link(v)
            for j in range(7):
                self.rule([v],(arc+arc)[j:j+5])
                if face:self.rule([v],[arc[(j+k)%7] for k in [0,1,3,5]])
            if len(self.kids(v))==4:
                self.rule([v],[q for q in arc if q[0]!=v[0]])
    def solve(self,k,possible=None):
        # IDs already run by column. Leave all exterior cells free.
        print(len(self.id),'sites',len(self.rows),'clauses, budget',k)
        with Solver(name='cadical300',bootstrap_with=self.rows) as S, \
                ITotalizer(lits=list(self.id.values()),ubound=k) as T:
            S.append_formula(T.cnf.clauses)
            S.add_clause([-T.rhs[k]])
            if possible is not None:
                assert len(possible)==k
                assert S.solve(assumptions=[self.id[v] for v in possible])
                S.add_clause([-self.id[v] for v in possible])
            if S.solve():
                model=set(S.get_model())
                raise AssertionError([q for q,i in self.id.items() if i in model])
            print('UNSAT' if possible is None else 'unique at or below budget '+str(possible))

if __name__=='__main__':
    for lo,hi,windows,unique in [
        (5,19,[(10,13)],[8,9,10]),
        (8,17,[(10,13)],[13,14,15]),
        (18,30,[(20,23),(25,28)],[18,19,20,28,29,30]),
        (31,40,[(35,38)],[33,34,35]),
        (41,52,[(43,50)],[45,46,47,48])]:
        t=Chart(lo,hi,short=lo==5)
        t.stars()
        for a,b in windows:t.rule([],ring(range(a,b+1)))
        t.solve(len(unique),ring(unique))

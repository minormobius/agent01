"""Test the charge construction on four complete ring patterns in finite disks."""
from collections import Counter
from pathlib import Path
import sys

if not __debug__:
    raise RuntimeError("Run with assertions enabled")
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'p3'))
from disk import disk


def test():
    n,t,r = disk(10)
    neighbors = [set() for _ in range(n)]
    for i,j,k in t:
        for a,b in ((i,j),(j,k),(k,i)):
            neighbors[a].add(b)
            neighbors[b].add(a)
    parent = [{j for j in row if r[j]<r[i]} for i,row in enumerate(neighbors)]
    for height in range(5,9):
        layer = {i for i in range(n) if r[i]==height}
        ring = [min(layer)]
        while True:
            prev = {ring[-2]} if len(ring)>1 else set()
            w = min((neighbors[ring[-1]]&layer)-prev)
            if w == ring[0]:
                break
            ring.append(w)
        assert len(ring)==len(set(ring))==len(layer)
        kind = {i:"PQRS"[2*(len(parent[i])-1)+int(any(len(parent[j])==2 for j in parent[i]))]
                for i in ring}
        table = dict(P=(1,2,2), Q=(2,2,2), R=(1,2,4), S=(2,2,3))
        total, cost = {}, {}
        for i in ring:
            sites = set.union(*(neighbors[j] for j in neighbors[i]))-neighbors[i]-{i}
            assert len(sites)==21
            levels = Counter(r[j]-height for j in sites)
            assert tuple(levels[j] for j in (-2,-1,0))==table[kind[i]]
            for j in sites & layer:
                cost[i,j]=5
            total[i]=10*(levels[-2]+levels[-1])

        def send(i,j,amount):
            cost[i,j]-=amount
            cost[j,i]+=amount

        for k,i in enumerate(ring):
            if kind[i]=='P':
                continue
            targets=[j for j in (ring[k-2],ring[(k+2)%len(ring)]) if kind[j]=='P']
            assert len(targets)==(1 if kind[i]=='S' else 2)
            for j in targets:
                send(i,j,1 if kind[i]=='Q' else 5)
        shared = [i for i in ring if kind[i] in 'RS']
        cuts = [i for i,v in enumerate(shared) if kind[v]=='R']
        runs = Counter()
        assert cuts
        for left,right in zip(cuts,cuts[1:]+[cuts[0]+len(shared)]):
            part = (shared*2)[left:right+1]
            assert len(part) in (4,6)
            runs[len(part)-2]+=1
            for seq in (part,part[::-1]):
                for k in range(1,len(seq)//2):
                    send(seq[k],seq[k-1],len(seq)-2*k)
        for (i,j),amount in cost.items():
            assert 0<=amount<=10 and amount+cost[j,i]==10
            total[i]+=amount
        assert max(total.values())==48
        print('ring',height,'vertices',len(layer),'runs of 2 and 4',runs[2],runs[4],
              'highest charge in fifths',max(total.values()))


if __name__=='__main__':
    test()

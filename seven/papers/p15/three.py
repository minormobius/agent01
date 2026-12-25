"""Exhaust all height types for ordinary charge to the higher end at distance three."""
from collections import Counter
from itertools import chain

def expand(w):
    return ''.join('AAB' if c=='A' else 'AB' for c in w)

def patterns():
    rows=set()
    for word in ('AA','AB','BA'):
        for _ in range(3):
            word=expand(word)
        rows.update(word[j:j+7] for j in range(len(word)-6))
    return sorted(rows)

def develop(word):
    # Only the seven base sites at heights -3 and their descendants are needed.
    graph=[]
    def site():
        graph.append(set())
        return len(graph)-1
    def join(a,b):
        graph[a].add(b)
        graph[b].add(a)
    line=[site() for c in word]
    root=list(range(7))
    height=[]
    for level in range(-3,4):
        for a,b in zip(line,line[1:]):
            join(a,b)
        height.extend([level]*len(line))
        if level==0:
            slot=word; offset=line[0]; centers=[i for i,j in zip(line,root) if j==3]
        if level==3:
            break
        children,indices=[],[]
        for k,parent in enumerate(line):
            for kind in expand(word[k]):
                c=site()
                join(c,parent)
                if kind=='B' and k+1<len(line):
                    join(c,line[k+1])
                children.append(c)
                indices.append(root[k])
        line,root,word=children,indices,expand(word)
    for i in centers:
        seen={i}
        front={i}
        for count in (7,21,56):
            assert all(len(graph[j])==7 for j in front)
            front=set(chain.from_iterable(graph[j] for j in front))-seen
            assert len(front)==count
            seen.update(front)
        row=Counter(height[j] for j in front)
        yield slot,i-offset,sum((2 if j<0 else 1 if j==0 else 0)*k for j,k in row.items()),tuple(sorted(j-i for j in front if height[j]==0))

from qnum import Q,alpha
from pathlib import Path
from bisect import bisect_right

def phases(word,i):
    left,right=Q(0),Q(1)
    count=0
    for k,c in enumerate(word,1):
        count+=int(c=='B')
        pos=count-k*alpha
        left=max(left,pos)
        right=min(right,pos+1)
    assert left<right
    shift=i*alpha-word[:i].count('B')
    assert Q(0)<=left+shift<right+shift<=Q(1)
    return left+shift,right+shift

def grid(m):
    return sorted([(k*alpha).frac() for k in range(-m,m+1)]+[Q(1)])

def verify():
    if not __debug__:
        raise RuntimeError('Enable assertions')
    breaks=grid(6)
    table=[set() for _ in breaks[:-1]]
    intervals=[]
    for base in patterns():
        for slot,i,c,steps in develop(base):
            a,b=phases(slot,i)
            intervals.append((a,b))
            for k,(u,v) in enumerate(zip(breaks,breaks[1:])):
                if max(u,a)<min(v,b):
                    table[k].add((c,steps))
    end=Q(0)
    for u,v in sorted(intervals):
        assert u<=end
        end=max(end,v)
    assert end==Q(1) and all(len(t)==1 for t in table)
    rows=[next(iter(t)) for t in table]
    print('windows',len(patterns()),'centers',len(intervals))
    mean=sum(c*(v-u) for (c,d),u,v in zip(rows,breaks,breaks[1:]))
    assert mean==Q(-10,68)
    print('mean',mean,'= 92 - 34 sqrt(5)')
    coef={}
    for line in Path(__file__).with_name('transfers.txt').read_text().splitlines():
        k,d,a,b,g,h=map(int,line.split())
        assert (k,d) not in coef
        coef[k,d]=Q(a,b),Q(g,h)
    assert set(coef)=={(k,d) for k,(c,S) in enumerate(rows) for d in S if d>0}
    for k,(c,S) in enumerate(rows):
        print(k,breaks[k],c,S)
        assert max(map(abs,S))<=6
    fine=grid(12)
    for u,v in zip(fine,fine[1:]):
        # Every shifted phase uses the same coarse interval on [u,v).
        # Evaluate at the left endpoint and the left limit at the right.
        c,S=rows[bisect_right(breaks,u)-1]
        for z in [u,v]:
            value=Q(c)
            for d in range(-6,7):
                if not d:continue
                p=(u+d*alpha).frac()
                k=bisect_right(breaks,p)-1
                assert p+(v-u)<=breaks[k+1]
                assert (d in S)==(-d in rows[k][1])
                if d not in S:continue
                if d<0:
                    a,b=coef[k,-d]
                    f=-(a+b*(p+(z-u)))
                else:
                    a,b=coef[bisect_right(breaks,u)-1,d]
                    f=a+b*z
                assert Q(-1)<=f<=Q(1)
                value-=f
            assert value==mean,(u,v,z,value)
    print(len(coef),'transfers,',2*(len(fine)-1),'endpoint checks')
if __name__=='__main__':
    verify()

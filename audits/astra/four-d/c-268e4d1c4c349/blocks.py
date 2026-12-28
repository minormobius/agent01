"""Open blocks, no imports from owner's proofs. python-sat 1.9.dev28."""
import sys
from pathlib import Path
from itertools import product,permutations
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'c-dd6aede499b92'))
from collar import Chart,ring
D=int(sys.argv[1])
assert D in (20,23,26,30,32,36)
c=Chart(7,51,8)
assert len(c.id)==23229
need,kids,link=c.rule,c.kids,c.link
if D==36:
    c.fixed.update({q:False for q,k in c.col.items() if q[0]==9 and 8<=k<=50})
c.stars(D>=26)
for i,j in [(10,13),(20,23),(25,28),(35,38),(43,50)]:need([],ring(range(i,j+1)))

# Repeated positions only. Form ordered pairs in each residue class.
for d,sites,period in [(1,range(1,23),6),(2,range(7,52),15)]:
    for u in range(period):
        for a,b in permutations([(d,i) for i in sites if i%period==u],2):
            ka,kb=kids(a),kids(b)
            assert len(ka)==len(kb)
            if d==2:
                A,B=link(a)*2,link(b)*2
                for j in range(7):
                    for side,r in product((j-1,j+4),range(j,j+3)):
                        need([a,b],A[j:j+4]+B[r:r+2]+[B[side]])
            if len(ka)==3:
                for step in (1,-1):
                    x,y=kb[1],kb[1+step]
                    need([a,x],ka+kids(x)+kids(y)+[(d,a[1]+step),(d+1,y[1]+step)])
            elif D>=26:
                need([a,kb[1]],ka+kids(kb[1])+kids(kb[2]))

def lower(on,off):
    need(ring(on),[(2,i) if isinstance(i,int) else i for i in off])
def child(i):return kids((2,i))
# Mirror i -> 48-i for inner pairs, with the equivalent +45 translate for the last arc.
if D>=26:
    for sign in [1,-1]:
        pair=[23,38] if sign==1 else [25,10]
        for a,b in permutations(pair):
            arc=[a-j*sign for j in (1,2,3)]
            lower([],arc+[b,b-sign])
            if D>=30:
                for p in pair:
                    near=child(p)[::sign][1:]
                    lower([],arc+[p])
                    lower([],arc+[p+sign]+near)
                lower([a],[b-sign,b]+child(a))
if D>=23:
    for step in [1,-1]:
        arms=[13,28] if step==1 else [20,35]
        target=44 if step==1 else 49
        ext=[48,49,50] if step==1 else [43,44,45]
        for i in arms:
            x,y,z=[i+j*step for j in range(3)]
            trip=[x,y,z]
            k=child(x)+child(y)
            prior=[i-j*step for j in [1,2,3]]
            lower([x,y],k+prior+([target] if D>=30 else [target,target-step]))
            if D<30:continue
            k+=child(z)
            for end in child(target)[::len(child(target))-1]:
                lower(trip+[target],k+prior+[z+step,target-1,target+1,end])
            for j,a in product((15,30,45),arms):
                middle=list(range(j,j+4))
                lower([],ext+middle+trip+[a])
                lower(trip,ext+middle[::step][1:]+k+[a-t*step for t in [1,2,3]]+[x-step,z+step])

print('through special visits',len(c.rows))
if D>=32:
    for o in c.id:
        if o[0]>(6 if D==36 else 4):continue
        a=link(o)
        # Every neighbor outside the wheel is in exactly one or two of the seven fans.
        fans=[(set(link(q))-{o}-set(a)) if q[0]>1 else set() for q in a]
        for j in range(7):
            span=4 if D==36 else 5
            group=(a+a)[j:j+span]
            if min(q[0] for q in group)>=2:
                out=set.union(*(fans+fans)[j:j+span])
                assert len(out)==3*span+1
                need(group,out)
            if D==36 and o[0]<=5:
                strip=(a+a)[j:j+5]
                if min(q[0] for q in strip)>=2:
                    # At a flank discard the exterior ray farthest from the triple.
                    left,right=(a+a)[j-1],(a+a)[j+5]
                    out=set.union(*(fans+fans)[j:j+5])
                    # An exterior neighbor of a flank which also touches the next
                    # wheel corner is unique. Determine it from the flank's own link.
                    for v,side in [(strip[0],left),(strip[4],right)]:
                        around=link(v)
                        p=around.index(side)
                        far,=[w for w in (around[p-1],around[(p+1)%7]) if w!=o]
                        out.remove(far)
                    assert len(out)==14
                    need(strip[1:4],out)
        if o[0]>(5 if D==36 else 4):continue
        for u in a:
            if u<=o:continue
            b=set(link(u))
            l,r=sorted(b.intersection(a))
            if l[0]==1:continue
            core=[o,u,l,r]
            both=b.union(a)
            silence=both-set(core)
            L,R=[set(link(q))-both for q in (l,r)]
            assert len(silence)==8 and len(L)==len(R)==3
            for x,y in product(L,R):need(core,silence|(L-{x})|(R-{y}))
c.solve(D-1)

"""Exact five-ring long-branch screw strip. Python 3.10+, no third-party modules."""
from collections import Counter, defaultdict
import json
from pathlib import Path
import sys

if not __debug__:
    raise RuntimeError("enable assertions")

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parents[1]))
import check as proof
from strip import build, extend, topology, shifted


def ball(block, depth):
    """Independently count the marked disk at one spine vertex."""
    inc = defaultdict(set)
    for f in block:
        for t,i in f:
            inc[t].add(shifted(f,-i))
    seen = {(0,0)}
    rim = seen.copy()
    counts = [1]
    for _ in range(depth):
        assert all(len(inc[t])==7 for t,_ in rim)
        rim = {v for t,i in rim for f in inc[t] for v in shifted(f,i)} - seen
        counts.append(len(rim))
        seen.update(rim)
    faces = {tuple(sorted(shifted(f,i))) for t,i in seen for f in inc[t]
             if set(shifted(f,i)) <= seen}
    edges = {tuple(sorted((a,b))) for f in faces for a in f for b in f if a<b}
    return counts,len(edges),len(faces)


def realize(data):
    depth = data['rings']
    selected = data.get('extra',[])
    block,parents = extend(depth,selected) if selected else build(depth)
    levels = topology(depth,block,parents,selected)
    assert data['rise_squared']=='(1+sqrt(2))/(10+sqrt(2))'
    one,rat = proof.one,proof.rat
    root = rat(2).root()
    h = ((one+root)*(rat(10)+root).inv()).root()
    p,move = proof.step(h)
    # Redundant enclosures of the four spine chords in addition to the identities.
    for i,d in enumerate((one,one,one+root,rat(2)+rat(4,3)*root),1):
        err = proof.norm2(proof.sub(move(p,i),p))-d
        assert -10**30 < err.lo <= 0 <= err.hi < 10**30
    pts = [p]
    for row,choice in zip(parents[1:],data['choices'],strict=True):
        neighbors = [move(pts[t],i) for t,i in row]
        v = proof.choose(neighbors,choice,data['grid'])
        for a in neighbors:
            d = proof.norm2(proof.sub(a,v))
            assert d.lo<=proof.Q<=d.hi
        pts.append(v)
    print('types by depth',sorted(Counter(levels).items()))
    print('vertex, edge, face orbits',len(pts),2+sum(map(len,parents)),len(block))
    return pts,block,move,h


def clearance(pts,block,move,h,grid):
    # A coarser grid allows a stronger perturbation conclusion. Check every
    # interval fits within 0.6 grid units, leaving 0.4 for vertex motion.
    places = {v:move(pts[v[0]],v[1]) for f in block for v in f}
    height = max(v[2].hi for v in places.values())-min(v[2].lo for v in places.values())
    last = height//h.lo
    assert ((last+1)*h.lo-height)*grid>proof.Q
    def nearest(a):
        g = ((a.lo+a.hi)*grid+proof.Q)//(2*proof.Q)
        assert max(abs(g*proof.Q-grid*e) for e in (a.lo,a.hi))*5 < 3*proof.Q
        return g
    old = proof.I.grid
    try:
        proof.I.grid = nearest
        proof.all_pairs(pts,block,move,h)
    finally:
        proof.I.grid = old
    print('certified Euclidean perturbation radius per vertex',2/(5*grid))


if __name__=='__main__':
    data = json.loads((here/'long_five.json').read_text())
    assert data['rings']==5
    pts,block,move,h = realize(data)
    counts,edges,faces = ball(block,5)
    assert (counts,edges,faces)==([1,7,21,56,147,385],1463,847)
    print('marked disk',counts,'edges',edges,'triangles',faces)
    proof.all_pairs(pts,block,move,h)
    clearance(pts,block,move,h,20000)

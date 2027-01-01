"""Use separate vertex identities. Glue along successive edges on the path."""
from collections import defaultdict
from itertools import permutations, product

links = {'A':'BXZCzMx', 'B':'CYXAxNy', 'C':'AZWYByz'}


def cycle(row):
    return zip(row,row[1:]+row[:1])


def build(path):
    stars = []
    directed = {}
    for h,name in enumerate(path):
        ring = links[name]
        local = {v:(h,v) for v in name+ring}
        if h:
            prev = path[h-1]
            q = ring.index(prev)
            for v in (prev,name,ring[q-1],ring[(q+1)%7]):
                local[v] = stars[-1][v]
        for x,y in cycle(ring):
            a,b,c = local[name],local[x],local[y]
            for u,v,w in [(a,b,c),(b,c,a),(c,a,b)]:
                assert directed.setdefault((u,v),w)==w
        stars.append(local)
    faces = {frozenset((x,y,z)) for (x,y),z in directed.items()}
    edges = {frozenset(e) for e in directed}
    vertices = set.union(*map(set,edges))
    assert 3*len(faces)==len(directed)
    adj = defaultdict(set)
    for x,y in directed:
        adj[x].add(y)
        adj[y].add(x)
    assert max(map(len,adj.values()))==7
    roots = [star[n] for n,star in zip(path,stars)]
    assert {v for v in vertices if len(adj[v])==7}==set(roots)
    seen = {roots[0]}
    for steps in range(1,len(path)+1):
        seen.update(set.union(*(adj[v] for v in seen)))
        if seen==vertices:
            break
    assert seen==vertices
    info = len(vertices),len(edges),len(faces),steps
    assert info==((16,32,17,3) if len(path)==3 else (20,41,22,4))
    print(path, "vertices, edges, faces, root radius",info)
    return stars,directed,faces


def test(path):
    stars,directed,faces = build(path)
    offset = path.index("BCA")
    B,C,A = stars[offset:offset+3]

    def face(view,seq):
        # Check cyclic orientation too, including at boundary corners.
        x,y,z = [view[v] for v in seq]
        assert directed[x,y]==z
        return {x,y,z}

    def tested(view,seq):
        obj = {view[v] for v in seq}
        assert any(obj<=f for f in faces)
        return obj

    def pierce(view,seg,other,tri):
        assert tested(view,seg).isdisjoint(tested(other,tri))

    def chain(view,seq):
        for f in seq.split():
            face(view,f)
        for x,y in zip(seq.split(),seq.split()[1:]):
            assert len(tested(view,x)&tested(view,y))==2

    def fold(view,bar,tips):
        x,y = [view[t] for t in bar]
        assert {directed[x,y],directed[y,x]}=={view[v] for v in tips}

    assert A['B']!=B['B'] and A['A']!=B['A']
    assert A['x']!=B['x'] and A['X']!=B['X']
    assert A['Z']==C['Z'] and B['Y']==C['Y']
    fold(C,'Cy','Bz')
    fold(A,'AZ','XC')
    fold(B,'BY','CX')
    fold(A,'Az','CM')
    for v in (A,B):
        fold(v,'AB','Xx')
    for view,seq in ((C,'CAZ CZW CWY CYB CBy Cyz CzA'),
                     (A,'ABX AXZ AZC ACz AzM AMx AxB'),
                     (B,'BCY BYX BXA BAx BxN BNy ByC')):
        chain(view,seq)
    for v,seg,w,tri in [(C,'CW',A,'XAZ'),(C,'ZW',C,'CzA'),
                        (A,'Mx',A,'ACz'),(A,'Mx',A,'ABX'),
                        (B,'xN',B,'ByC'),(C,'YW',B,'ByC'),
                        (C,'CW',B,'BYX'),(B,'XB',C,'CZW'),
                        (A,'zM',C,'CAZ'),(A,'AM',C,'Cyz')]:
        pierce(v,seg,w,tri)
    # Uniform §6 uses distinct cuts, even with the same limiting positions.
    first = face(A,'ACz')|face(A,'AzM')
    second = face(B,'BXA')|face(B,'BAx')
    assert first.isdisjoint(second)
    assert face(A,'AzM').isdisjoint(face(C,'CYB'))
    # Test all open hinges used at the final contact on the smaller patch.
    if len(path)==3:
        pos = lambda v: {'X':'C','x':'C','Y':'A','z':'B'}.get(v[1],v[1])
        for (x,y),z in directed.items():
            assert pos(x)!=pos(y)
        shut = {}
        for view,o in zip((B,C,A),'BCA'):
            x = view[o]
            shut[o] = {k for k in links[o] if
                       pos(directed[x,view[k]])==pos(directed[view[k],x])}
        assert shut=={'B':set('YXA'),'C':set('y'),'A':set('BZ')}
        # Keep only the open-edge component at B. The three shut folds
        # can carry comparison changes without affecting the x,N,y,C tests.
        faces_B = [face(B,f) for f in 'BCY ByC BNy BxN'.split()]
        assert len({tuple(sorted(x&y)) for x,y in zip(faces_B,faces_B[1:])})==3
        return
    jointA,jointB = stars[:2] if offset else stars[-2:]
    assert all(jointA[v]==jointB[v] for v in 'ABXx')
    chain(jointB,'BCY BYX BXA BAx BxN BNy ByC')
    chain(jointA,'AzM AMx AxB ABX AXZ')
    pierce(jointA,'xM',jointA,'ABX')
    pierce(jointB,'xN',jointB,'ByC')
    print("  joint edge",jointA['A'],jointB['B'],"distinct central and outer occurrences checked")


def valid(word):
    # In a noncrossing pairing the endpoints inside the first pair
    # and those outside it must themselves be paired independently.
    if not word:
        return True
    if word.count(word[0])!=2:
        return False
    m = word.index(word[0],1)
    return valid(word[1:m]) and valid(word[m+1:])


def orders():
    # Increasing bearing through the shared exit. The two arcs that
    # join at z have to be adjacent at the W end of the band.
    ok = []
    for start,end in product(permutations("Yy"),permutations("YyA")):
        word = ''.join(start+('A',)+end)
        if abs(end.index('y')-end.index('A'))==1 and valid(word):
            ok.append(word)
    assert ok==['YyAAyY']
    # W before p. Ignore other visits to the disk.
    assert [pair for pair in ('AY','YA') if valid(pair+'YA')]==['AY']
    assert not valid('YAYA')  # b,p,W,z
    # The shared exit at Z forces beta>S among distinct bearings.
    assert valid('XXCC') and not valid('XCXC')
    for near,other in [('xN','Nx'),('xM','Mx'),('Mx','xM')]:
        assert [''.join(p) for p in permutations(near) if valid(near+''.join(p))]==[other]
    print("W disk",ok[0],"flat far exits Nx, transverse disk far exits Mx versus xM")


for word in ('ABCA','BCAB','BCA'):
    test(word)
orders()
print("Degree-seven upper bound on roots within eight steps",1+7*sum(6**j for j in range(8)))

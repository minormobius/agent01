"""Test the stars as a path of occurrences. Only adjacent stars share a bar."""
from itertools import product

link = dict(A='BXZCzMx',B='CYXAxNy',C='AZWYByz')
flip = str.maketrans('ABYZyzMN','BAZYzyNM')


def path(word):
    stars = []
    for i, name in enumerate(word):
        r = link[name]
        view = {ch:(i,ch) for ch in r+name}
        if i:
            old = word[i-1]
            j = r.index(old)
            bar = {old,name,r[j-1],r[(j+1)%7]}
            view.update({ch:stars[-1][ch] for ch in bar})
        stars.append(view)
    faces = set()
    for center,v in zip(word,stars):
        r = link[center]
        for x,y in zip(r,r[1:]+r[:1]):
            f = v[center],v[x],v[y]
            faces.add(min(f,f[1:]+f[:1],f[2:]+f[:2]))
    assert len(faces)==len(set(map(frozenset,faces)))==5*len(word)+2
    return stars, set(map(frozenset,faces))


def read(stars,faces):
    def obj(v,what):
        a = frozenset(v[ch] for ch in what)
        assert len(a)==len(what) and any(a<=f for f in faces)
        return a
    def hit(s,one,t,two):
        assert obj(s,one).isdisjoint(obj(t,two))
    A,B,C,U = stars
    assert B['Y']==C['Y'] and U['Z']==C['Z']
    assert A['C']!=C['C'] and A['A']!=C['A'] and A['X']!=U['X']
    # angle334 projects both whole faces in the BY frame.
    hit(A,'XAZ',B,'BCY')
    hit(C,'CAZ',B,'BYX')
    for target in ('XBA','XBY'):
        hit(C,'CZ',B,target)
    # The wrong-sign rays use only the complete inner three.
    for lhs in ('XB','XBY'):
        hit(B,lhs,C,'CAz')
    for lhs in ('XA','XAZ'):
        hit(U,lhs,C,'CBy')
    for end,tests in [(B,['BAX','ByC']),(U,['ABX','AzC'])]:
        for face in tests:
            hit(end,'xN' if end==B else 'xM',end,face)
    hit(A,'xM',A,'ABX')
    hit(C,'YW',B,'ByC')
    hit(B,'yN',C,'CYB')
    strip = [obj(v,f) for v,f in [(U,'XAZ'),(C,'CAZ'),(C,'CzA'),(C,'Cyz')]]
    assert [len(x&y) for x,y in zip(strip,strip[1:])]==[2,2,2]


def changes(center,may):
    # Cyclic comparisons up to global sign. Never force a change at a shut fold.
    r = link[center]
    for seq in product((1,-1),repeat=6):
        f = (1,)+seq
        diff = {ch for i,ch in enumerate(r) if f[i]!=f[i-1]}
        if diff <= set(may) and all(r[i-1] in diff or r[(i+1)%7] in diff
                                   for i,ch in enumerate(r) if ch in diff):
            yield diff


def noncrossing(word):
    # Chords in a disk may be removed recursively from the inside out.
    reduced = []
    for c in word:
        if reduced and c==reduced[-1]:
            reduced.pop()
        else:
            reduced.append(c)
    return not reduced


stars,faces = path('ABCAB')
assert len({x for f in faces for x in f}) == 24
for reverse in (False, True):
    sub = stars[:4] if not reverse else [
        {k.translate(flip):v for k,v in d.items()} for d in stars[:0:-1]]
    allowed = {p for d in sub for p in d.values()}
    fs = {f for f in faces if f <= allowed}
    assert len(allowed)==20 and len(fs)==22
    read(sub,fs)
print("Five-star path: 24 vertices, 27 faces and both four-star subpaths pass")
# Axial reversal when y=A. BC can change only if CY changes too.
assert all('B' not in d or 'Y' in d for d in changes('C','AYBz'))
# Ends: regular back, then a back contact at B.
assert list(changes('C','AB')) == [set()]
assert list(changes('B','YAy')) == [set()]
# At C, when y=A and z!=B, the only possible changes are AC and Cz.
# At A, if AC changes then Az cannot be shut by nonbranching.
options = set()
for atC,atA in product(changes('C','Az'),changes('A','BZCzMx')):
    if ('A' in atC) != ('C' in atA):
        continue
    if 'A' in atC and 'z' in atA:
        continue
    options.add(('Z' in atA,'A' in atC,'z' in atC))
assert options == {(False,)*3,(True,)*3}
# Repeated bearing in the two disks. Record strand names with 0 and
# S fixed, once with the remaining bearing later and once earlier.
for middle,expected in [(True,'XC'),(False,'CX')]:
    # 0 belongs to X. If theta>S, theta (strand C) lies after the pair at S.
    ok = [p for p in ('XC','CX') if noncrossing('X'+p+'C' if middle else 'XC'+p)]
    assert ok==[expected]
    # 0 belongs to y. The repeated exit is now at theta instead of S.
    ok = [p for p in ('Ay','yA') if noncrossing('yA'+p if middle else 'y'+p+'A')]
    assert ok==['Ay' if middle else 'yA']
print("Flat ordered hinges: 000 or 111 before (8), distinct-bearing orders reverse together")

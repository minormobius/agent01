"""Can a repeating order avoid the costly places?   PATCH=@ring_396.json python3 spots.py base_6_1.json 1 7 60 x.json 1     (spots.sh runs it)
Places are triangle numbers in the 396 list. Allowed locks: the kinds that have been opened (11, 11 b, 16, 15 a to c)."""
s=open('repeat.py').read();exec(s[:s.index("F0=sorted(json.load")])
def places(o):      # every place of the patch where a layer pattern fits
    fs=sorted({x for p in o for x in p});I0=inv_(G[F_[fs[0]]]);rel=[I0@G[F_[i]] for i in fs];out=set()
    for g in range(N):
        if stl[g]!=stl[fs[0]]: continue
        m=[where.get(KEY(G[F_[g]]@r)) for r in rel]
        if None not in m: mp=dict(zip(fs,m));out.add(frozenset((mp[a],mp[b]) for a,b in o))
    return out
f1=sorted(json.load(open('ring_396.json'))['patch'])
def sheet(n):
    q=sorted(json.load(open(n+'.json'))['patch']);p=[at[f] for f in q];return [(p[a],p[b]) for a,b in json.load(open(n+'_order.json'))['order']]
g=lambda i:at[f1[i]]
C={'19 low':places([(g(19),g(x)) for x in (2,3,4,27,289,290,291)]),'112 low':places([(g(112),g(x)) for x in (40,41,42,43,243,244)]),'knot 21':places(sheet('knot_21')),'knot 28':places(sheet('knot_28'))}
for ks in (['19 low'],['112 low'],['knot 21'],['knot 28'],['19 low','112 low'],['19 low','knot 21','knot 28'],['112 low','knot 21','knot 28'],['19 low','112 low','knot 21'],['19 low','112 low','knot 28']):
    no=[[-W[V[p]] for p in z] for k in ks for z in C[k]];print('avoid',' + '.join(ks),'| repeating, opened locks only:',*[Solver(name=n,bootstrap_with=RR+K3+no).solve() for n in ('cadical153','glucose4','minisat22')],'| repeating, any lock:',Solver(name='cadical153',bootstrap_with=RR+no).solve(),flush=True)

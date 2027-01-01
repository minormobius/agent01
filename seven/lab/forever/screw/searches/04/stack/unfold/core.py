"""How can a repeating order lay the 32 triangles where two fans meet?   PATCH=@ring_396.json python3 core.py base_6_1.json 1 7 60 x.json 1     (core.sh runs it)
Lists every arrangement, then asks where 245 and 246 can go once the 48 triangles of middle_48_closed are laid as they are, and which costly places each arrangement can avoid."""
import itertools
s=open('spots.py').read();exec(s[:s.index("for ks in (")])
Z={x for p in sheet('core_32') for x in p};inv={g(i):i for i in range(396)};pr=[p for p in V if p[0] in Z and p[1] in Z];pile=[40,41,42,43,44,112,242,243,244,245,246];A={}
for lab,K in (('opened locks only',K3),('any lock',[])):
    S=Solver(name='cadical153',bootstrap_with=RR+K);res=[]
    while S.solve():
        m=set(S.get_model());y=[p for p in pr if W[V[p]] in m];res.append(y);S.add_clause([-W[V[p]] for p in y])
    print('arrangements,',lab,len(res),'| a second solver finds another:',Solver(name='minisat22',bootstrap_with=RR+K+[[-W[V[p]] for p in y] for y in res]).solve())
    for y in res:
        b={}
        for a,c in y: b.setdefault(inv[c],set()).add(inv[a])
        q=sorted(pile,key=lambda i:len(b.get(i,set())&set(pile)));print('   low to high',*q)
        if K: A[' '.join(map(str,q))]=y
un=[[W[V[p]]] for p in sheet('middle_48_closed')];S=Solver(name='cadical153',bootstrap_with=RR+un);now=set(sheet('core_32'));fl=[p for p in pr if inv[p[0]] in (245,246) or inv[p[1]] in (245,246)];seen=[]
while S.solve():
    m=set(S.get_model());y=[p for p in fl if W[V[p]] in m];seen.append(y);S.add_clause([-W[V[p]] for p in y])
print('ways to add 245 and 246 to middle_48_closed, any lock:',len(seen),'the planned one:',[set(y)<=now for y in seen])
for q,y in A.items():
    print('low to high',q,'| can avoid',{'+'.join(c):Solver(name='cadical153',bootstrap_with=RR+K3+[[W[V[p]]] for p in y]+[[-W[V[p]] for p in z] for j in c for z in C[j]]).solve() for m in (1,2,3) for c in itertools.combinations(C,m)},flush=True)

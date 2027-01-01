"""A plain second check of a sheet, sharing nothing with the builder: edge lengths, every pair of triangles for crossings, smallest distance.   python3 check_plain.py sheets/whole_124.json"""
import json,sys,numpy as np,itertools
D=json.load(open(f'{sys.argv[1]}'));P=np.array(D['P'],float);T=np.array(D['T']);E={tuple(sorted(e)) for t in T for e in ((t[0],t[1]),(t[1],t[2]),(t[0],t[2]))}
L=[np.linalg.norm(P[a]-P[b]) for a,b in E];cnt={}
for t in T:
    for e in ((t[0],t[1]),(t[1],t[2]),(t[0],t[2])): cnt[tuple(sorted(e))]=cnt.get(tuple(sorted(e)),0)+1
deg={}
for t in T:
    for v in t: deg[v]=deg.get(v,0)+1
print('corners',len(P),'edges',len(E),'triangles',len(T),'Euler',len(P)-len(E)+len(T),'edge length error',max(abs(np.array(L)-1)),'most triangles on an edge',max(cnt.values()),'most at a corner',max(deg.values()))
def segd(p1,q1,p2,q2):
    d1=q1-p1;d2=q2-p2;r=p1-p2;a=d1@d1;e=d2@d2;f=d2@r;c=d1@r;b=d1@d2;den=a*e-b*b;s=np.clip((b*f-c*e)/den,0,1) if den>1e-14 else 0.;t=(b*s+f)/e
    if t<0:t=0.;s=np.clip(-c/a,0,1)
    elif t>1:t=1.;s=np.clip((b-c)/a,0,1)
    return np.linalg.norm(p1+s*d1-p2-t*d2)
def ptd(p,A):
    n=np.cross(A[1]-A[0],A[2]-A[0]);n/=np.linalg.norm(n);h=(p-A[0])@n;x=p-h*n
    if all(np.cross(A[(i+1)%3]-A[i],x-A[i])@n>=0 for i in range(3)): return abs(h)
    return 9
def hit(p,q,A):
    n=np.cross(A[1]-A[0],A[2]-A[0]);a=(p-A[0])@n;b=(q-A[0])@n
    if a*b>=0: return False
    x=p+(q-p)*a/(a-b);return all(np.cross(A[(i+1)%3]-A[i],x-A[i])@n>0 for i in range(3))
cr=0;mn=9;C=P[T].mean(1);opp=0
for i,j in itertools.combinations(range(len(T)),2):
    if np.linalg.norm(C[i]-C[j])>1.2: continue
    sh=set(T[i])&set(T[j]);A,B=P[T[i]],P[T[j]]
    for X,tx,Y,ty in ((A,T[i],B,T[j]),(B,T[j],A,T[i])):
        for a,b in ((0,1),(1,2),(0,2)):
            if tx[a] in ty or tx[b] in ty:
                # edge from a shared corner: the opposite test, does it enter the other triangle
                continue
            if hit(X[a],X[b],Y): cr+=1
    if len(sh)==1:
        v=next(iter(sh));ea=[P[x] for x in T[i] if x!=v];eb=[P[x] for x in T[j] if x!=v]
        # two triangles on one corner cross exactly when the far edge of one meets the other
        if hit(ea[0],ea[1],B) or hit(eb[0],eb[1],A): opp+=1
    if not sh:
        mn=min([mn]+[segd(A[a],A[b],B[c],B[d]) for a,b in ((0,1),(1,2),(0,2)) for c,d in ((0,1),(1,2),(0,2))]+[ptd(x,B) for x in A]+[ptd(x,A) for x in B])
print('crossings, no shared corner or far edge:',cr,'| on one shared corner:',opp,'| closest pair without a shared corner',mn)

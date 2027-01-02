# hinge.py TAG x .. : triangle x hangs on ONE edge of the sheet TAG. Turn it round that edge, 0.25 degree steps. For each free arc: angle from the fold's own side, and its place against each triangle it must lie over
import sys,json,numpy as np
from sub import *
src=open('indep_check.py').read();exec(src[src.index('def segd'):src.index('cr=0;')])
t=sys.argv[1];D=json.load(open(f'k_{t}.json'));m={v:k for k,v in enumerate(D['ids'])};P=np.array(D['P'],float);Fo=np.array(D['fold'],float);w=sorted({at[f] for f in json.load(open(f'k_{t}p.json'))['patch']});T={i:[m[v] for v in tri[i]] for i in w}
q=sorted({at[f] for f in json.load(open('k_J398p.json'))['patch']});O=[(q[a],q[b]) for a,b in json.load(open('k_J398o.json'))['order']]
S=json.load(open('base_6_1.json')) if 0 else None
def crosses(X,tx,Y,ty):
    for U,tu,V,tv in ((X,tx,Y,ty),(Y,ty,X,tx)):
        for a,b in ((0,1),(1,2),(0,2)):
            if tu[a] in tv or tu[b] in tv: continue
            if hit(U[a],U[b],V): return True
    sh=set(tx)&set(ty)
    if len(sh)==1:
        v=next(iter(sh));ea=[X[k] for k in range(3) if tx[k]!=v];eb=[Y[k] for k in range(3) if ty[k]!=v]
        if hit(ea[0],ea[1],Y) or hit(eb[0],eb[1],X): return True
    return False
J=[json.load(open(f'k_{z}.json')) for z in ('J398','T0','B329') if __import__('os').path.exists(f'k_{z}.json')]
def foldof(v):
    for z in J:
        if v in z['ids'] and 'fold' in z: return np.array(z['fold'][z['ids'].index(v)],float)
for x in map(int,sys.argv[2:]):
    old=[v for v in tri[x] if v in m];new=[v for v in tri[x] if v not in m];h=[j for j in nb(x) if j in T];print('==',x,'on',h,'new corner',new)
    if len(new)!=1 or len(h)!=1: print('  not a flap');continue
    a,b=P[m[old[0]]],P[m[old[1]]];o=(a+b)/2;e=(b-a)/np.linalg.norm(b-a);c=P[[k for k in T[h[0]] if k not in (m[old[0]],m[old[1]])][0]]-o;c-=(c@e)*e;c/=np.linalg.norm(c);n=np.cross(e,c)
    pos=lambda th:o+3**.5/2*(np.cos(th)*c+np.sin(th)*n)
    free=[]
    for k in range(1,1440):
        th=np.radians(k/4);X=np.array([a,b,pos(th)]);tx=[m[old[0]],m[old[1]],-1]
        free.append(not any(crosses(X,tx,P[T[i]],T[i]) for i in w if np.linalg.norm(P[T[i]].mean(0)-X.mean(0))<1.2))
    arcs=[];s=None
    for k,f in enumerate(free+[False],1):
        if f and s is None: s=k
        if not f and s is not None: arcs.append((s/4,(k-1)/4));s=None
    print('  free arcs, degrees from lying on',h[0],':',arcs)
    F=foldof(new[0]);need=[('above',b_) for a_,b_ in O if a_==x and b_ in T]+[('below',a_) for a_,b_ in O if b_==x and a_ in T]
    if F is None: print('  fold place of the corner not known');continue
    fa,fb=Fo[m[old[0]]],Fo[m[old[1]]];fo=(fa+fb)/2;fe=(fb-fa);fc=Fo[[k for k in T[h[0]] if k not in (m[old[0]],m[old[1]])][0]]-fo;fx=F-fo;fn=np.cross(fe/np.linalg.norm(fe),fc/np.linalg.norm(fc));an=np.degrees(np.arctan2(fx@fn,fx@fc/np.linalg.norm(fc)))%360;print('  in the fold it stands at',round(an,1),'degrees')
    for lo,hi in arcs:
        th=min(max(an,lo),hi) if lo<=an<=hi else (lo if abs((an-lo+180)%360-180)<abs((an-hi+180)%360-180) else hi);Y=np.array([a,b,pos(np.radians(th))]);N0=np.cross(fb-fa,F-fa);N0/=np.linalg.norm(N0);N0=N0 if N0[np.argmax(abs(N0))]>0 else -N0
        ny=np.cross(Y[1]-Y[0],Y[2]-Y[0]);ny/=np.linalg.norm(ny);res=[]
        for s_,i in need:
            Z=P[T[i]];nz=np.cross(Z[1]-Z[0],Z[2]-Z[0]);z0=Y.mean(0)*.5+Z.mean(0)*.5;hh=lambda A,nn:(nn@A[0]-nn@z0)/(nn@N0) if abs(nn@N0)>.05 else np.nan;d=hh(Y,ny)-hh(Z,nz);res.append((i,s_,'ok' if (d>0)==(s_=='above') else 'NO'))
        print(f'  arc {lo}-{hi}: nearest to the fold {th:.1f}, tilt {np.degrees(np.arccos(min(1,abs(ny@N0)))):.0f}',' '.join(f'{i}:{r}' for i,_,r in res))

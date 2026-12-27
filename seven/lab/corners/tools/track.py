"""Follow a placement through the motion, smooth its four marks and write an ordered patch.
Guidance only: check.py does the proving."""
import os
WORK=os.environ.get("CORNERS_WORK",os.getcwd())
import numpy as np,pickle,sys,time
from scipy.optimize import linprog
from scipy.sparse import coo_matrix
(r,links,tri,_)=pickle.load(open(WORK+'/sheet.pkl','rb')); index=r[6]; S9=np.load(WORK+'/S9.npy'); N=len(links)
sl=np.array([index.get(i,-1) for i in range(N)])
class Pr:
    def __init__(s,new,removed=()):
        s.new=list(new); s.ix={v:k for k,v in enumerate(s.new)}; s.has=(set(index)|set(new))-set(removed); s.T=[t for t in tri if set(t)<=s.has]
        nf=[t for t in s.T if set(t)&set(new)]; es=lambda F:sorted({tuple(sorted((t[i],t[j]))) for t in F for i,j in((0,1),(0,2),(1,2))})
        s.bars=[(i,j) for i in new for j in links[i]&s.has if j not in s.ix or i<j]
        s.nT=np.array(nf); s.aT=np.array(s.T); s.nE=np.array(es(nf)); s.aE=np.array(es(s.T)); s.nV=np.array(sorted({v for t in nf for v in t})); s.aV=np.array(sorted(s.has))
    def pos(s,base,X):
        P=np.full((N,3),np.nan); m=sl>=0; P[m]=base[sl[m]]; P[s.new]=X; return P
    def near(s,P,R=.2):
        cT=P[s.aT].mean(1); cE=P[s.aE].mean(1); c2=P[s.nT].mean(1); e2=P[s.nE].mean(1)
        # new vertex/any vertex vs triangle
        def share(A,B): return (A[:,:,None]==B[:,None,:]).any((1,2))
        i,j=np.nonzero(((P[s.nV][:,None]-cT[None])**2).sum(-1)<(.6+R)**2); a=np.c_[s.nV[i],s.aT[j]]
        i,j=np.nonzero(((P[s.aV][:,None]-c2[None])**2).sum(-1)<(.6+R)**2); b=np.c_[s.aV[i],s.nT[j]]; vt=np.unique(np.r_[a,b],axis=0); vt=vt[~(vt[:,:1]==vt[:,1:]).any(1)]
        i,j=np.nonzero(((e2[:,None]-cE[None])**2).sum(-1)<(1+R)**2); ee=np.c_[s.nE[i],s.aE[j]]; ee=ee[~share(ee[:,:2],ee[:,2:])]; return vt,ee
    def con(s,P,R=.12):
        vt,ee=s.near(P); out=[]
        p,a,b,c=(P[vt[:,k]] for k in range(4)); W=closest(p,a,b,c); q=(W[:,:,None]*np.stack((a,b,c),1)).sum(1); d=np.linalg.norm(p-q,axis=1); k=d<R; k&=1>0
        n=(p-q)/d[:,None]; ids=[vt[k]]; w=[np.c_[np.ones(len(d)),-W][k]]; D=[d[k]]; nn=[n[k]]
        p,q,u,v=(P[ee[:,k]] for k in range(4)); S,T=ss(p,q,u,v); f=p+S[:,None]*(q-p)-u-T[:,None]*(v-u); d=np.linalg.norm(f,axis=1); k=d<R; ids.append(ee[k]); w.append(np.c_[1-S,S,T-1,-T][k]); D.append(d[k]); nn.append((f/np.maximum(d,1e-12)[:,None])[k])
        return np.concatenate(ids),np.concatenate(w),np.concatenate(D),np.concatenate(nn)
    def cross(s,P):
        out=0
        for E,F in((s.nE,s.aT),(s.aE,s.nT)):
            i,j=np.nonzero(((P[E].mean(1)[:,None]-P[F].mean(1)[None])**2).sum(-1)<1.2); e,t=E[i],F[j]; k=~(e[:,:,None]==t[:,None,:]).any((1,2)); e,t=e[k],t[k]
            p,q,a,b,c=P[e[:,0]],P[e[:,1]],P[t[:,0]],P[t[:,1]],P[t[:,2]]; n=np.cross(b-a,c-a); u=((p-a)*n).sum(1); v=((q-a)*n).sum(1); x=p+(u/(u-v+1e-300))[:,None]*(q-p)
            g=lambda s_,t_:(np.cross(t_-s_,x-s_)*n).sum(1)>0
            out+=int(((u*v<0)&g(a,b)&g(b,c)&g(c,a)).sum())
        return out
    def step(s,base,X,rho,cap,pull=None):
        P=s.pos(base,X); ids,w,D,n=s.con(P); K=len(s.new)*3; rows=[];cols=[];vals=[]; ix=np.full(N,-1); ix[s.new]=range(len(s.new))
        m=len(ids)
        for k in range(4):
            z=ix[ids[:,k]]; g=np.nonzero(z>=0)[0]
            for c in range(3): rows.append(g); cols.append(3*z[g]+c); vals.append(-w[g,k]*n[g,c])
        rows.append(np.arange(m)); cols.append(np.full(m,K)); vals.append(np.ones(m)); A=coo_matrix((np.concatenate(vals),(np.concatenate(rows),np.concatenate(cols))),shape=(m,K+1)).tocsr()
        r2,c2,v2,be=[],[],[],[]
        for e,(i,j) in enumerate(s.bars):
            d=P[i]-P[j]; be.append((1-d@d)/2)
            for c in range(3):
                r2.append(e);c2.append(3*s.ix[i]+c);v2.append(d[c])
                if j in s.ix: r2.append(e);c2.append(3*s.ix[j]+c);v2.append(-d[c])
        q=linprog(np.r_[np.zeros(K),-1],A_ub=A,b_ub=D,A_eq=coo_matrix((v2,(r2,c2)),shape=(len(be),K+1)).tocsr(),b_eq=be,bounds=[(-rho,rho)]*K+[(-1,cap)],method='highs')
        return None if q.x is None else X+q.x[:K].reshape(-1,3)
    def state(s,base,X):
        P=s.pos(base,X); D=s.con(P)[2]; b=max(abs(np.linalg.norm(P[i]-P[j])-1) for i,j in s.bars); return D.min(),b,s.cross(P)
    def newton(s,base,X):
        for _ in range(6):
            P=s.pos(base,X); J=np.zeros((len(s.bars),3*len(s.new))); f=[]
            for e,(i,j) in enumerate(s.bars):
                d=P[i]-P[j]; f.append((1-d@d)/2); J[e,3*s.ix[i]:3*s.ix[i]+3]=d
                if j in s.ix: J[e,3*s.ix[j]:3*s.ix[j]+3]=-d
            X=X+np.linalg.lstsq(J,np.array(f),rcond=None)[0].reshape(-1,3)
        return X
    def relax(s,base,X,it=8,rho=.03,cap=.02):
        cur=None; X0=X
        for k in range(it):
            Y=s.step(base,X,rho,cap)
            if Y is None: rho*=2; 
            else:
                Y=s.newton(base,Y); st=s.state(base,Y)
                if st[2]==0 and st[1]<1e-9 and (cur is None or st[0]>cur[0]+1e-6): X,cur=Y,st
                else: rho*=.4
            if cur and cur[0]>=cap-1e-5: break
            if rho<1e-4 or rho>.3: break
        return X,cur
def ss(p,q,r,s_):
    d1,d2,w=q-p,s_-r,p-r; a=(d1*d1).sum(1);e=(d2*d2).sum(1);f=(d2*w).sum(1);c=(d1*w).sum(1);b=(d1*d2).sum(1);den=a*e-b*b
    S=np.clip(np.where(den>1e-12,(b*f-c*e)/np.where(den>1e-12,den,1),0),0,1);T=(b*S+f)/e; S=np.where(T<0,np.clip(-c/a,0,1),np.where(T>1,np.clip((b-c)/a,0,1),S)); return S,np.clip(T,0,1)
def closest(p,a,b,c):
    n=np.cross(b-a,c-a); n2=(n*n).sum(1); h=((p-a)*n).sum(1)/n2; q=p-h[:,None]*n
    wa=(np.cross(c-b,q-b)*n).sum(1)/n2; wb=(np.cross(a-c,q-c)*n).sum(1)/n2; wc=1-wa-wb; W=np.c_[wa,wb,wc]; ins=(W>=0).all(1); best=np.full(len(p),1e9)
    for i,j in((0,1),(1,2),(2,0)):
        u,v=(a,b,c)[i],(a,b,c)[j]; t=np.clip(((p-u)*(v-u)).sum(1)/((v-u)**2).sum(1),0,1); d=np.linalg.norm(p-u-t[:,None]*(v-u),axis=1); k=(~ins)&(d<best); best=np.where(k,d,best); Z=np.zeros((len(p),3)); Z[:,i]=1-t; Z[:,j]=t; W=np.where(k[:,None],Z,W)
    return W
def rigid(A,B,X):
    a,b=A.mean(0),B.mean(0); U,_,Vt=np.linalg.svd((A-a).T@(B-b)); D=np.diag([1,1,np.sign(np.linalg.det(U@Vt))]); return (X-a)@(U@D@Vt)+b
def load(f):
    out=[]; cur=None
    for l in open(f):
        if l.startswith('SOL'): cur={}; out.append(cur)
        elif l.startswith('POS'):
            t=l.split(); a=np.array(t[1:],float).reshape(-1,4); cur[int(l[3])]=(a[:,0].astype(int).tolist(),a[:,1:])
    return out
def track(new,X,k0,removed=(),path=0,cap=.012,verb=False,full=True):
    """X at sample k0; return positions at all 25 samples or how far it got"""
    p=Pr(new,removed); B=S9[path]; X,st=p.relax(B[k0],X,it=10,cap=cap)
    if st is None: return None,'start'
    anc=[index[i] for i in (30,53,89,90,149,150,151,245,248,400,406) if i in index and i not in new]; res={k0:X}; cl={k0:st[0]}
    for d in (1,-1):
        Y=X;k=k0
        while 0<=k+d<25:
            Z=rigid(B[k][anc],B[k+d][anc],Y); Z,st=p.relax(B[k+d],Z,it=8,cap=cap)
            if st is None or st[0]<.001: break
            k+=d; Y=Z; res[k]=Z; cl[k]=st[0]
    return res,cl

xs=np.linspace(-1,1,25); MK=[0,8,16,24]; WT=np.vander(xs,4)@np.linalg.inv(np.vander(xs[MK],4)); DW=np.array([np.polyder(np.poly1d(np.linalg.inv(np.vander(xs[MK],4))[:,b])) (xs) for b in range(4)]).T
def lp(p,items,nb,rho,c0,cap,target=None,slew=None,wt=0.0):
    """items: list of (P, weights over blocks) ; unknown nb blocks of 3K; maximise clearance t in [c0,cap] minus movement"""
    K=len(p.new)*3; ix=np.full(N,-1); ix[p.new]=range(len(p.new)); nv=nb*K+2; rows=[];cols=[];vals=[];rhs=[];r0=0
    for P,wb in items:
        ids,w,D,n=p.con(P,.1); m=len(ids)
        for k in range(4):
            z=ix[ids[:,k]]; g=np.nonzero(z>=0)[0]
            for b in range(nb):
                if abs(wb[b])<1e-9: continue
                for c in range(3): rows.append(r0+g); cols.append(b*K+3*z[g]+c); vals.append(-w[g,k]*n[g,c]*wb[b])
        rows.append(r0+np.arange(m)); cols.append(np.full(m,nb*K)); vals.append(np.ones(m)); rhs.append(D); r0+=m
    if target is not None: # |X+d-target| <= s
        X,Tg=target; e=(Tg-X).reshape(-1); I=np.arange(K)
        for sg in(1,-1): rows+= [r0+I,r0+I]; cols+=[I,np.full(K,nb*K+1)]; vals+=[np.full(K,float(sg)),-np.ones(K)]; rhs.append(sg*e); r0+=K
    if slew is not None: # sampled velocity <= s
        XM=slew
        for k in range(0,25,3):
            v=np.einsum('b,bij->ij',DW[k],XM).reshape(-1); I=np.arange(K)
            for sg in(1,-1):
                for b in range(4): rows.append(r0+I); cols.append(b*K+I); vals.append(np.full(K,sg*DW[k,b]))
                rows.append(r0+I); cols.append(np.full(K,nb*K+1)); vals.append(-np.ones(K)); rhs.append(-sg*v); r0+=K
    A=coo_matrix((np.concatenate(vals),(np.concatenate(rows),np.concatenate(cols))),shape=(r0,nv)).tocsr(); r2,c2,v2,be=[],[],[],[]; e=0
    for b in range(nb):
        P=items[b][0] if slew is None else p.pos(S9[0][MK[b]],slew[b])
        for i,j in p.bars:
            d=P[i]-P[j]; be.append((1-d@d)/2)
            for c in range(3):
                r2.append(e);c2.append(b*K+3*p.ix[i]+c);v2.append(d[c])
                if j in p.ix: r2.append(e);c2.append(b*K+3*p.ix[j]+c);v2.append(-d[c])
            e+=1
    q=linprog(np.r_[np.zeros(nb*K),-1,wt],A_ub=A,b_ub=np.concatenate(rhs),A_eq=coo_matrix((v2,(r2,c2)),shape=(e,nv)).tocsr(),b_eq=be,bounds=[(-rho,rho)]*(nb*K)+[(c0,cap),(0,None)],method='highs')
    return None if q.x is None else (q.x[:nb*K].reshape(nb,-1,3),q.x[-2],q.x[-1])
def follow(p,base,X,Tg,cap=.008,it=5):
    best=None
    rho=.05
    for _ in range(it):
        q=lp(p,[(p.pos(base,X),[1.])],1,rho,-1,cap,target=(X,Tg),wt=.02)
        if q is None: rho*=1.6; continue
        Z=p.newton(base,X+q[0][0]); st=p.state(base,Z)
        if st[2] or st[1]>1e-8: rho*=.4; continue
        mv=np.abs(Z-Tg).max(); X=Z
        if st[0]>.0045 and (best is None or mv<best[2]-1e-5): 
            done=best is not None and mv>best[2]-2e-3; best=(Z,st[0],mv)
            if done: break
        else: rho*=.5
    return best
def tracks(new,X,k0):
    p=Pr(new); B=S9[0]; X,st=p.relax(B[k0],X,it=8,cap=.01)
    # walk to the middle, then restart from there both ways
    def walk(X,a,b):
        out={a:X}; d=1 if b>a else -1
        for k in range(a+d,b+d,d):
            z=follow(p,B[k],X,X)
            if z is None: return out
            X=z[0]; out[k]=X
        return out
    if k0!=12:
        w=walk(X,k0,12)
        if 12 not in w: return p,None
        X=w[12]
    a=walk(X,12,24); b=walk(X,12,0); a.update(b); return p,a
def lifted(p,XM,L,ks=range(0,25)):
    out=[]
    for k in ks:
        P=p.pos(S9[0][k],np.einsum('b,bij->ij',WT[k],XM))
        for v,pp in L:
            x=P[v].copy()
            for _ in range(5):
                J=x-P[pp]; f=(1-(J*J).sum(1))/2; x=x+J.T@np.linalg.solve(J@J.T,f)
            P[v]=x
        out.append(P)
    return out
def joint(p,XM,L,it=12,cap=.008,rho=.03,ks=range(0,25,2),wt=.03,log=None):
    def score(XM):
        Ps=lifted(p,XM,L); D=min(p.con(P)[2].min() for P in Ps); cr=sum(p.cross(P) for P in Ps); b=max(abs(np.linalg.norm(P[i]-P[j])-1) for P in Ps for i,j in p.bars); v=max(np.abs(np.einsum('b,bij->ij',DW[k],XM)).max() for k in range(25)); return (0 if cr==0 else -1)+min(D,cap)-wt*v,D,cr,b,v
    cur=score(XM)
    for n in range(it):
        q=lp(p,[(P,WT[k]) for k,P in zip(ks,lifted(p,XM,L,ks))],4,rho,-1,cap,slew=XM,wt=wt)
        if q is None: rho*=1.5; continue
        Y=np.array([p.newton(S9[0][MK[b]],XM[b]+q[0][b]) for b in range(4)]); s=score(Y)
        if log: print('  it',n,'rho %.4f'%rho,'gap %.4f cross %d bar %.1e speed %.2f'%s[1:],flush=True)
        if s[0]>cur[0]+1e-6: XM,cur=Y,s
        else:
            rho*=.4
            if rho<3e-4: break
    return XM,cur

import json,random,math

import mpmath as mp; mp.mp.dps=80
B=pickle.load(open(WORK+'/sheet.pkl','rb'))[3]; Yb=r[0]; depth={}
for i,b in r[2]: depth[i]=1+max((depth.get(j,0) for j in b),default=0)
def order(new,XS,seed):
    rng=random.Random(seed); h=set(index)-set(new); R=set(new); L=[]; dp={}; pos=lambda q,m: XS[m][new.index(q)] if q in new else P0[m][q]
    worst=9
    while R:
        if any(len(links[v]&h)>3 for v in R): return None
        c=[v for v in R if len(links[v]&h) in(2,3)]
        if not c: return None
        t=[v for v in c if len(links[v]&h)==3] or c; v=rng.choice(t); pp=sorted(links[v]&h)
        for m in range(4):
            M=np.array([pos(v,m)-pos(q,m) for q in pp]); worst=min(worst,abs(np.linalg.det(M)) if len(pp)==3 else np.linalg.norm(np.cross(*M)))
        dp[v]=1+max(dp.get(q,depth.get(index.get(q),0)) for q in pp); L.append([v,pp]); h.add(v); R.discard(v)
    return worst,max(dp.values()),L
P0=[]
for y in Yb:
    P=np.full((N,3),np.nan)
    for i,s in index.items(): P[i]=[float(c)/B for c in y[s]]
    P0.append(P)
def emit(new,XS,name):
    best=None
    for s in range(4000):
        o=order(new,XS,s)
        if o and o[1]<=13 and (best is None or o[0]>best[0]): best=o
    if best is None: print(name,'no order of depth 13',min((o[1] for o in (order(new,XS,s) for s in range(400)) if o),default=None)); return None
    print(name,'worst determinant %.3f depth %d'%best[:2]); L=best[2]; marks=[]
    for m in range(4):
        E={}; g=lambda q:E[q] if q in E else [mp.mpf(c)/B for c in Yb[m][index[q]]]; row=[]
        for v,pp in L:
            x=mp.matrix(XS[m][new.index(v)].tolist())
            for _ in range(9):
                J=mp.matrix([[x[k]-g(q)[k] for k in range(3)] for q in pp]); f=mp.matrix([(1-sum(J[a,k]**2 for k in range(3)))/2 for a in range(len(pp))]); x+=J.T*mp.lu_solve(J*J.T,f)
            E[v]=[x[k] for k in range(3)]; row.append([int(mp.nint(c*B)) for c in x])
        marks.append(row)
    json.dump({'order':L,'marks':marks},open(name,'w')); return L

if __name__=='__main__':
    # track.py placements.txt which mark out.json
    f,n,m,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
    new,X=load(f)[n][m]; p,a=tracks(new,X,8*m)
    if a is None or len(a)<25: sys.exit('lost the fit part way')
    XM=np.array([a[k] for k in MK]); L=max((o for o in (order(new,XM,q) for q in range(300)) if o and o[1]<=13),key=lambda o:o[0])[2]
    XM,c=joint(p,XM,L); print('gap %.4f crossings %d edge error %.1e speed %.2f'%c[1:])
    if not any(index.get(q) in r[5] for v in new for q in links[v] if q not in new): XM=np.array([XM[1]]*4)  # nothing it hangs on moves
    emit(new,XM,out)

# A corner as a walk of seven steps. For a rule with edge terms linear in the fold, the value at a corner is a sum over its seven faces, and each face only sees its two edges.
# U is the unit vertical. An edge state is (t,p,q): the ray b has height t, and the neighbour's velocity is V = t b + p e + q k, with e the unit vector square to b in the plane of b and U, k = horizontal.
# A step turns the face by T about b (half fold on this side, |T| <= pi/2): c = b/2 + h (cos T k + sin T e); the new velocity has its components in the face fixed by the unit lengths and a free one,
# nu >= 0, along the face normal. So a step has two numbers, a state three, and the angles about U must add to 2 pi.
#   python3 walk.py <rule.npz> check                  the walk against still_fit.py's value on the hard corners
#   python3 walk.py <rule.npz> open <seconds> <seed>  the least value over walks that turn 2 pi but need not come back to the state they started from
import sys,time,numpy as np
h=np.sqrt(3)/2; TOP=.33; LINR=[0,1,2,3,4,5,6,8,10,12,14,16]+list(range(18,48))
def coef(t,g,c):
    """K = P + th Q at an edge: th fold, t projection, g speed of the other end"""
    rho=np.log(g); m=np.minimum(1,g); tau=np.clip(t/m,-1,1); at=np.abs(tau); sg=np.sign(tau); ra=np.clip(np.abs(t)*np.exp(-rho/2),0,1); P=np.full(np.shape(t),c[126]); Q=np.zeros(np.shape(t)); T1=1/np.pi
    for j,q in enumerate((1.,19/12,2.5,4.)): Q-=c[j]*sg*ra**q
    for j,q in enumerate((1.,3.)): Q-=c[4+j]*sg*at**q
    for j,cc in enumerate((.5,1.,3.)): w=np.tanh(cc*rho); P+=c[6+4*j]*w; Q-=c[8+4*j]*w
    i=18
    for a in range(2):
        X=0
        for q in (.5,1.,2.):
            for ev in (1.,1/np.cosh(rho),1/np.cosh(rho/4)): X=X+c[i]*sg*at**q*ev; i+=1
        for cc in (.25,1.,3.):
            for q in (1.,2.): X=X+c[i]*np.tanh(cc*rho)*at**q; i+=1
        if a==0: P=P+X
        else: Q=Q+X*T1
    return P,Q
def speed(s): return np.maximum(np.sqrt((s**2).sum(-1)),1e-14)
def step(s,T,nu):
    """state s (..,3), T, nu -> next state, half fold there, longitude passed, normal component of the old velocity (must be >= 0)"""
    t,p,q=s[...,0],s[...,1],s[...,2]; C=np.sqrt(np.maximum(1-t*t,1e-300)); cT,sT=np.cos(T),np.sin(T); t2=t/2+h*sT*C; C2=np.sqrt(np.maximum(1-t2*t2,1e-300)); phi=np.arctan2(h*cT,C/2-h*sT*t)
    # frame: b, d = cT k + sT e (in the face), n = b x c / h = cT e - sT k  (up when cT > 0)
    Vd=q*cT+p*sT; Vn=p*cT-q*sT; Vc=t/2+h*Vd; al=t2; be=t2-Vc+t                                  # V'.c = t2 and V'.(c-b) = V.(c-b)
    dd=(al-be/2)/h                                                                                # V' = be b + dd d + nu n
    # at c: e2 = (U - t2 c)/C2, k2 = horizontal; n = cos T2 e2 + sin T2 k2 where T2 is the half fold on this side of c
    Un=C*cT; Ud=C*sT; g2=t*h-Ud*.5                                                               # in-face unit vector square to c, back towards b: f = h b - d/2;  U.f = g2
    T2=np.arctan2(g2,Un); Vf=be*h-dd*.5; c2,s2=np.cos(T2),np.sin(T2); p2=nu*c2+Vf*s2; q2=nu*s2-Vf*c2; return np.stack([t2,p2,q2],-1),T2,phi,Vn
def lastT(t,ph):
    """T with longitude ph from height t"""
    C=np.sqrt(np.maximum(1-t*t,1e-300)); a=h*np.cos(ph); b=h*t*np.sin(ph); r=C/2*np.sin(ph); R=np.sqrt(a*a+b*b); d=np.arctan2(b,a); x=np.arccos(np.clip(r/np.maximum(R,1e-300),-1,1)); T=np.where(np.abs(d+x)<=np.pi/2,d+x,d-x); return T,(R>=np.abs(r))&(np.abs(T)<=np.pi/2)&(ph>0)&(ph<np.pi)
def openval(Y,c,close=False):
    """Y (n, 3+13): start (t, log-scaled p,q), six (T,nu), last nu. sum over seven faces; edges 0 and 7 count half each, with their own weights"""
    n=len(Y); f=lambda x:np.sinh(x); s=np.stack([np.tanh(Y[:,0]),f(Y[:,1]),f(Y[:,2])],-1); A=np.zeros(n); ok=np.ones(n,bool); tot=np.full(n,c[126]*(np.sqrt(5)-7)); Tin=None; s0=s
    for k in range(7):
        if k<6: T=np.pi/2*np.tanh(Y[:,3+2*k]); 
        else: T,o=lastT(s[:,0],2*np.pi-A); ok&=o
        nu=f(np.abs(Y[:,4+2*k] if k<6 else Y[:,15])); g=speed(s); P,Q=coef(s[:,0],g,c); a=np.minimum(1,g)**TOP
        if k==0: x=.5*P+T*Q
        else: x=P+(Tin+T)*Q
        tot+=np.minimum(x,a*x); s,Tin,ph,Vn=step(s,T,nu); ok&=Vn>=0; A=A+ph
    g=speed(s); P,Q=coef(s[:,0],g,c); a=np.minimum(1,g)**TOP; x=.5*P+Tin*Q; tot+=np.minimum(x,a*x); return np.where(ok,tot,99.),s0,s
if __name__=='__main__':
    z_=np.load(sys.argv[1]); c=z_['c' if 'c' in z_ else 'line']; mode=sys.argv[2]; assert not np.delete(c[:126],LINR).any(),'not an edge rule linear in the fold'
    if mode=='check':
        sys.argv=['x','0.33','0','1','1','grow','all']; import os,still_fit as F; z=np.load(os.path.dirname(os.path.abspath(__file__))+'/sheets/hard_corners.npz'); w=0; wT=0; n=0; ws=0
        for q,V,S in list(zip(z['q'],z['V'],z['S']))[::6]:
            if S: continue
            r=F.full(q,V,[],np.zeros(0),c)
            if r is None: continue
            V=r[1]; b=F.rays(q[None,:4],q[4:5])[1][0]; u=q[5:]; t=b@u; g=np.linalg.norm(V,axis=1)
            if (1-t*t).min()<1e-3: continue
            e=(u-t[:,None]*b)/np.sqrt(1-t*t)[:,None]; k=np.cross(u,b)/np.sqrt(1-t*t)[:,None]; st=np.stack([t,(V*e).sum(1),(V*k).sum(1)],1); tot=c[126]*(np.sqrt(5)-7); Ts=[]
            for j in range(7): i=(j+1)%7; d=(b[i]-b[j]/2)/h; Ts.append(np.arctan2(d@e[j],d@k[j]))
            Tn=[]
            for j in range(7):
                i=(j+1)%7; nn=np.cross(b[j],b[i])/h; s2,T2,ph,Vn=step(st[j],Ts[j],V[i]@nn); Tn.append(T2); ws=max(ws,np.abs(s2-st[i]).max()/max(1,g.max()))
            for j in range(7): P,Q=coef(st[j,0],speed(st[j]),c); x=P+(Tn[j-1]+Ts[j])*Q; tot+=min(x,min(1,g[j])**TOP*x)
            w=max(w,abs(tot-r[0]@c)); n+=1
        print('corners',n,'| next state wrong by at most %.1e (relative) | value differs by at most %.1e'%(ws,w))
    else:
        lim=float(sys.argv[3]); rng=np.random.default_rng(int(sys.argv[4])); t0=time.time(); best=99; val=lambda Y:openval(Y,c)[0]
        while time.time()-t0<lim:
            Y=rng.normal(size=(300000,16))*np.r_[1,rng.choice([.3,1,4,12],2),np.tile([1,1.],6),1]; Y[:,4:16:2]*=rng.choice([.1,1,5,12],(300000,6)); Y[:,15]*=rng.choice([.1,1,8]); v=val(Y); o=np.argsort(v)[:1500]; Y,v=Y[o],v[o]; m=v<90; Y,v=Y[m],v[m]; sz=np.full(len(Y),.3)
            for i in range(900):
                Z=Y+sz[:,None]*rng.normal(size=Y.shape)*(rng.random(Y.shape)<rng.choice([.15,.4,1]))*(1+.3*np.abs(Y)); w=val(Z); b=w<v; Y[b]=Z[b]; v[b]=w[b]; sz=np.clip(np.where(b,sz*1.4,sz*.93),1e-5,2)
                if i==250: o=np.argsort(v)[:len(v)//5]; Y=np.repeat(Y[o],4,0); v=np.repeat(v[o],4); sz=np.full(len(v),.1)
            j=v.argmin()
            if v[j]<best: best=v[j]; _,s0,s7=openval(Y[j:j+1],c); print('open walks: least %.4f  start (t,p,q)'%best,s0[0].round(3),'end',s7[0].round(3),'(%.0fs)'%(time.time()-t0),flush=True)

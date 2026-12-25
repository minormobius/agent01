# walk.py's open walks, with a toll on the state: is there a function Psi(state) with   value(walk) + Psi(end) - Psi(start) >= mu > 0   for every walk of seven steps that turns 2 pi?
# For a real corner start = end and the toll is 0. Mirror images run the walk backwards, so Psi may be taken odd in q. Cutting planes on a list of candidate functions.
#   python3 toll.py <rule.npz> <seconds> <seed> <out.npz>
import sys,time,numpy as np
from scipy.optimize import linprog
import walk as w
def psi(s):
    g=w.speed(s); x=s/g[:,None]; r=np.log(g); t=s[:,0]; m=np.minimum(1,g); a=np.minimum(1,g)**w.TOP; tau=np.clip(t/m,-1,1); C=np.sqrt(np.maximum(1-t*t,0)); an=np.arctan2(s[:,2],s[:,1]); X=np.hypot(x[:,1],x[:,2]); odd=(x[:,2],np.sin(an),np.sin(2*an),an*X,np.tanh(5*x[:,2]),an)
    ev=[np.ones_like(t),tau,np.abs(tau),tau**2,tau**3,t,t*t,C,np.sign(t)*np.sqrt(np.abs(tau))]; sp=[np.ones_like(t),np.tanh(r/2),np.tanh(r/2)**2,np.tanh(2*r),a]; return np.stack([o*e*q for o in odd for e in ev for q in sp],-1)
if __name__=='__main__':
    z_=np.load(sys.argv[1]); c=z_['c' if 'c' in z_ else 'line']; lim=float(sys.argv[2]); rng=np.random.default_rng(int(sys.argv[3])); t0=time.time(); D=np.zeros((0,270)); B=np.zeros(0); z=np.zeros(270); it=0; H=[]; pool=np.zeros((0,16))
    def ev(Y): v,s0,s7=w.openval(Y,c); d=psi(s7)-psi(s0); d[v>90]=0; return v,d
    while time.time()-t0<lim:
        it+=1; Y=rng.normal(size=(60000,16))*np.r_[1,rng.choice([.3,1,4,12],2),np.tile([1,1.],6),1]; Y[:,4:16:2]*=rng.choice([.1,1,5,12],(60000,6)); Y[:,15]*=rng.choice([.1,1,8]); v,d=ev(Y); v=v+d@z; o=np.argsort(v)[:500]; Y=np.vstack([Y[o],pool[-500:]]); v,d=ev(Y); v=v+d@z; k=v<80; Y,v=Y[k],v[k]; sz=np.full(len(Y),.3)
        for i in range(120 if it%4 else 400):
            Z=Y+sz[:,None]*rng.normal(size=Y.shape)*(rng.random(Y.shape)<rng.choice([.15,.4,1]))*(1+.3*np.abs(Y)); q,d=ev(Z); q=q+d@z; b=q<v; Y[b]=Z[b]; v[b]=q[b]; sz=np.clip(np.where(b,sz*1.4,sz*.93),1e-5,2)
        o=np.argsort(v)[:300]; low=v[o[0]]; q,d=ev(Y[o]); D=np.vstack([D,d]); B=np.r_[B,q]; pool=np.vstack([pool,Y[o[:120]]])
        if len(B)>12000: k=np.argsort(B+D@z)[:7000]; D,B=D[k],B[k]
        r=linprog(np.r_[np.zeros(270),-1],A_ub=np.hstack([-D,np.ones((len(B),1))]),b_ub=B,bounds=[(-30,30)]*270+[(None,1)],method='highs'); mu=r.x[-1]; z=r.x[:270]; H.append(low)
        if it%8==1: print('round %d: ceiling %.3f, last toll attacked to %.3f (%.0fs)'%(it,mu,low,time.time()-t0),flush=True); np.savez(sys.argv[4],z=z,c=c)
        if mu<0: break
    print('END rounds %d ceiling %.4f last attacks %s'%(it,mu,np.round(H[-6:],3)))

"""The box prover as adversary. Where its bound on a hard box is low, the corner at its least chain becomes a condition for the payments; a linear programme over all conditions gives new payments; again.
    MENU=LOSEQ ANY=1 python duel.py <start.json> <corners.npz> <hard boxes: lines "W|E 14 ends"> <corner_row, compiled> <work dir> <out.json> <rounds> [margin asked of the prover]
harden.py's search missed two families that the prover found (a fold exactly shut; flat rays almost at rest). This leaves the finding to the prover."""
import sys; A2=sys.argv[:]; sys.argv=['x']; from three_rows import *; import subprocess,pathlib
LAB={'W':((1,2),(4,2),(2,0),(3,0)),'E':((1,2),(3,2),(2,1))}; D=.25; HERE=pathlib.Path(__file__).parent
def rays(kind,j,t,th,g,c):   # cost of ray j at many (t,th,g): constant, coefficients, weighted value
    n=len(t); k=K(t[:,None],th[:,None],g[:,None])[0][:,0]-1+(PW if kind=='W' else PE)[j]; A=np.zeros((n,NC))
    for i,e in LAB[kind]:
        if i==j: A[:,e*NF:(e+1)*NF]=feats(t,th,g,D)*SG[kind,e]
    G=k+A@c; w=np.where(G>0,np.minimum(1,g)**D,1.); return w*k,w[:,None]*A,w*G
def corner(kind,q,c):   # a line of worst: box, bound, heights, folds, spins -> the row of the corner in its cells. Where a cell leaves a speed open (spins without end, rays at rest), the speed that is worst for the payments c
    q=np.array(q); T,F,Z=q[:14].reshape(7,2),q[14:28].reshape(7,2),q[28:42].reshape(7,2)
    if (F[:,1]-F[:,0]).max()>.1: return None
    t=T.mean(1); m=(t+np.roll(t,-1))/(4*H); k=0.; A=np.zeros(NC); s=0.; near=lambda a,b:0. if a<=0<=b else min(abs(a),abs(b)); far=lambda a,b:max(abs(a),abs(b))
    for j in range(7):
        x0,x1=m[j]+Z[j]; y1,y0=m[j-1]-Z[j-1]; lo=max(near(x0,x1),near(y0,y1)); ff=np.unique(np.r_[F[j].mean(),F[j]]) if F[j,1]-F[j,0]>1e-3 else F[j].mean()[None]; x,y=(x0+x1)/2,(y0+y1)/2; f=F[j].mean(); si=abs(np.sin(f))
        cx=[(u,v) for u in (x0,x1) for v in (y0,y1)]; dd=max(abs(u+v if np.cos(f)>0 else u-v) for u,v in cx); small=np.abs(np.sin(ff)).min()<.05; narrow=max(x1-x0,y1-y0)<max(.05*max(1e-2,lo),2e-2)
        if narrow and not small: r=np.sqrt(np.maximum(0,x*x+y*y+2*x*y*np.cos(ff)))/np.abs(np.sin(ff)); f3=ff   # the speed goes with the fold
        else:   # a fold almost flat or shut, or a cell without end: any speed that the cell allows
            hi=max(far(x0,x1),far(y0,y1)); hi=min(1e10,max(1.001*max(lo,1e-9),hi if not small else np.hypot(hi,dd/max(np.abs(np.sin(ff)).min(),1e-9)))); r=np.geomspace(max(lo,1e-9),hi,12); f3=np.repeat(ff,12); r=np.tile(r,len(ff))
        tt=np.full(len(r),t[j]); gg=np.maximum(np.hypot(r,t[j]),1e-12)
        if r.min()<3e-3 and T[j,0]<=1e-6 and T[j,1]>=-1e-6: a=np.r_[-ATT,ATT]; a,e=np.meshgrid(a,[1e-3,1e-5,1e-7,1e-9,1e-12]); a,e=a.ravel(),e.ravel(); n=len(a); tt=np.r_[tt,np.tile(a*e,len(ff))]; gg=np.r_[gg,np.tile(e,len(ff))]; f3=np.r_[f3,np.repeat(ff,n)]   # at rest in the limit: height over speed is free
        ok,oa,v=rays(kind,j,tt,f3,gg,c); i=v.argmin(); k+=ok[i]; A+=oa[i]; s+=v[i]
    return k,A,s
ATT=np.r_[0,.2,.4,.55,.65,.7,.8,.9,.97,.999]
def main():
    start,pool,boxes,worst,work,out,rounds=A2[1:8]; ask=A2[8] if len(A2)>8 else '.05'; c=np.array(json.load(open(start))['c']); q=np.load(pool); H1={k:q[k] for k in 'VWE'}; hard={k:[l[2:] for l in open(boxes) if l[0]==k] for k in 'WE'}; S_=f'{work}/seen.json'; seen=[(k,x) for k,x in json.load(open(S_))] if os.path.exists(S_) else []; KK=[]; AK=[]; now=start; box=8; best=-9
    for it in range(int(rounds)):
        t0=time.time(); pr=[subprocess.Popen([sys.executable,str(HERE/'rows_rule.py'),now,k,f'{work}/{k}.rule','60',f'{work}/{k}.cor',pool],stdout=subprocess.DEVNULL) for k in 'WE']; assert all(p.wait()==0 for p in pr); msg=[]; fresh=0; low=9
        for k in 'WE':
            o=subprocess.run([worst,'worst','.25',ask,os.environ.get('WINDOWS','160')],input=''.join(hard[k]),capture_output=True,text=True,env={**os.environ,'OMP_NUM_THREADS':'4','GR':'99','NMAX':'400','RULE':f'{work}/{k}.rule'}).stdout.splitlines(); L=[l.split() for l in o]; msg.append('%s: %d low of %d boxes, least %.3f'%(k,len(L),len(hard[k]),min([float(l[1]) for l in L],default=9))); low=min([low]+[float(l[1]) for l in L])
            L.sort(key=lambda l:float(l[1])); n={}
            for l in L:
                n[l[0]]=n.get(l[0],0)+1
                if n[l[0]]<=int(os.environ.get('PER','12')): x=[float(v) for v in l[2:]]; r=corner(k,x,c); fresh+=r is not None; seen+= [(k,x)] if r else []
        json.dump(seen,open(S_,'w'))
        if low>best: best=low; json.dump(dict(c=c.tolist(),prover=low,ceiling=None),open(out,'w'))
        for rep in range(8):
            X=[rowsof(k,H1[k],c) for k in 'VWE']; Y=[corner(k,x,c) for k,x in seen]; gap=max([y[2]-0 for y in Y],default=0); kk=np.concatenate([x[0] for x in X]); AA=np.vstack([x[1] for x in X]); v=kk+AA@c; o=np.argsort(v)[:1500]; ls=min([y[2] for y in Y],default=9); 
            if rep and min(v.min(),ls)>mu-.008: break
            KK.append(kk[o]); AK.append(AA[o])
            if Y: KK.append(np.array([y[0] for y in Y])); AK.append(np.array([y[1] for y in Y]))
            K1=np.concatenate(KK); A1=np.vstack(AK); w=np.argsort(K1+A1@c)[:9000]; c3,mu=solve(K1[w],A1[w],box)
            if len(K1)>24000: KK=[K1[w]]; AK=[A1[w]]
            if c3 is None: print('programme failed'); return
            c=c3
        now=f'{work}/now.json'; json.dump(dict(c=c.tolist(),prover=None,ceiling=mu),open(now,'w')); print('round %d %.0fs  %s | corners from the prover %d (+%d), ceiling %.4f, corners from the search least %.3f'%(it,time.time()-t0,'  '.join(msg),len(seen),fresh,mu,v.min()),flush=True)
        if mu<.005: print('no payments of this kind satisfy all of it'); return
if __name__=='__main__': main()

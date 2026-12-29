"""Fit the payments of rows W and E (forever/three_rows.md) against both adversaries, round after round. A search, not a proof.
    MENU=LOSEQ ANY=1 CAP=.6 EPS=.005 python scan.py <start.json> <corners.npz> <corner_row, compiled> <work dir> <cycles> <shapes a cycle> <first seed> [hard boxes to begin with]
A cycle: (1) tiny boxes round many legal corners (shapes.py) and round every legal corner with heights on the quarter grid go to the box prover; (2) where its bound stays below .035 after a finer look, the box joins the hard list;
(3) harden.py's search attacks the payments; (4) duel.py turns the prover's least chains on the hard list into conditions and refits. Stop when (2) and (3) find nothing low, and take the payments that the last cycle attacked.
The work dir remembers every corner the prover found (seen.json): go on in the same one, or copy that file, or the fit forgets them.
The bound here stays coarse at some shapes. The last test is the prover itself: `corner_row work` on the same tiny boxes must leave none."""
import glob,numpy as np,subprocess,sys,os,time
HERE=os.path.dirname(os.path.abspath(__file__))+'/'; EV=dict(os.environ); py=sys.executable
def attack(cur,pool,seed,w):
    sys.path.insert(0,HERE); sys.argv=['x','.25']; import harden as h; from three_rows import val,json; from multiprocessing import Pool
    c=np.array(json.load(open(cur))['c']); q=dict(np.load(pool)); q={k:q[k][val(k,q[k],c)<1e3] for k in 'VWE'}; r=np.random.default_rng(seed); W={k:q[k][np.argsort(val(k,q[k],c))[:900]] for k in 'VWE'}
    for k,P,y in Pool(4).imap(h.job,[(k,int(r.integers(2**62)),c,W[k] if i%2 else None,40.) for i,k in enumerate('WWEVWEWWVEWW')]): print(k,round(y[0],3),end='  ',flush=True); q[k]=np.vstack([q[k],P])
    np.savez(w+'pool.npz',**q)
def vertices():
    v=np.arange(-4,5)/4; ok=lambda a,b: .75-a*a-b*b+a*b>=-1e-12; nb={a:[b for b in v if ok(a,b)] for a in v}; P=[(a,) for a in v]
    for i in range(6): P=[p+(b,) for p in P for b in nb[p[-1]]]
    P=np.array([p for p in P if ok(p[-1],p[0])]); n=np.roll(P,-1,1); ph=np.arctan2(np.sqrt(np.maximum(0,.75-P**2-n**2+P*n)),.5-P*n); up=(np.abs(P)==1)|(np.abs(n)==1); k=(np.where(up,0,ph).sum(1)<=2*np.pi+1e-6)&(np.where(up,np.pi,ph).sum(1)>=2*np.pi-1e-6)   # beside an upright ray a face may have any longitude
    return [' '.join('%.17g %.17g'%(max(-1,x-1e-6),min(1,x+1e-6)) for x in p) for p in P[k]]
def low(exe,w,k,L,windows,cells,early):
    o=subprocess.run([exe,'worst','.25','.035',str(windows)],input='\n'.join(L)+'\n',capture_output=True,text=True,env=dict(EV,OMP_NUM_THREADS='4',GR=str(early),NMAX=str(cells),ROUNDS='16',RULE=w+k+'.rule')).stdout.splitlines(); d={}
    for l in o: a=l.split(None,2); i=int(a[0]); d[i]=min(d.get(i,9),float(a[1]))
    return d
if __name__=='__main__':
    if sys.argv[1]=='attack': attack(sys.argv[2],sys.argv[3],int(sys.argv[4]),sys.argv[5]); sys.exit()
    cur,pool,exe,w,cyc,n,seed=sys.argv[1:8]; w=w.rstrip('/')+'/'; os.makedirs(w,exist_ok=True); H=open(sys.argv[8]).read().splitlines() if len(sys.argv)>8 else []; Q=vertices()
    for it in range(int(cyc)):
        t=time.time(); p=[subprocess.Popen([py,HERE+'rows_rule.py',cur,k,w+k+'.rule','60',w+k+'.cor',pool],stdout=subprocess.DEVNULL) for k in 'WE']; assert all(x.wait()==0 for x in p); msg=[]
        subprocess.run([py,HERE+'shapes.py',str(int(seed)+it),n,w+'shapes.txt'],stdout=subprocess.DEVNULL,check=True); L=open(w+'shapes.txt').read().splitlines()+Q
        for k in 'WE':
            d=low(exe,w,k,L,60,200,6); c=[L[i] for i in d]; e=low(exe,w,k,c,480,500,99) if c else {}; msg.append('%s: %d low at first, %d after a finer look, least %.3f'%(k,len(d),len(e),min(e.values(),default=9))); H+=[k+' '+c[i] for i in sorted(e,key=e.get)[:60]]
        print('cycle %d %.0fs '%(it,time.time()-t),' | '.join(msg),flush=True); open(w+'hard.txt','w').write('\n'.join(H)+'\n')
        o=subprocess.run([py,HERE+'scan.py','attack',cur,pool,str(int(seed)+it),w],capture_output=True,text=True,env=dict(EV,OMP_NUM_THREADS='1',OPENBLAS_NUM_THREADS='1')); print('    search on',cur,':',o.stdout.strip(),o.stderr[-300:],flush=True); pool=w+'pool.npz'
        o=subprocess.run([py,HERE+'duel.py',cur,pool,w+'hard.txt',exe,w[:-1],w+'best.json','2','.035'],capture_output=True,text=True,env=dict(EV,OMP_NUM_THREADS='4',WINDOWS='240',PER='5')); print('    '+o.stdout.strip().replace('\n','\n    '),o.stderr[-400:],flush=True); cur=w+'s%02d.json'%it; os.replace(w+'now.json',cur)

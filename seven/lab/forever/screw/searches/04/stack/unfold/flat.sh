# flat.sh IN OUT SECS TAU : near.py's pull on a sheet of ours: every gap kept at TAU or more, the farthest corner brought towards the fold
TD=$(ls -d tmp.*/ | head -1); for x in "" p o; do cp k_$1$x.json $TD/fl_$2$x.json; cp k_$1$x.json k_$2$x.json; done; HERE=$PWD; cd $TD
python3 - $2 <<'P'
import sys
s=open('near.py').read();i=s.index("if os.environ.get('PULL')")
open(f'flat_{sys.argv[1]}.py','w').write(s[:i]+'''
D=json.load(open(os.environ['SHEET']));pr_={int(v):k for k,v in enumerate(D['ids'])};x=np.array([D['P'][pr_[int(v)]] for v in used],float)
assert {tuple(sorted(pr_[int(used[v])] for v in t)) for t in T}=={tuple(sorted(t)) for t in D['T']}
F_=np.array([D['fold'][pr_[int(v)]] for v in used],float);assert abs(F_-P0).max()<1e-9,'another frame'
N,c=planes(x);s_=rs*((N[rk]*x[rv]).sum(1)-c[rk]);print('start farthest %.4f smallest gap to a plane %.1e'%(abs(x-P0).max(),s_.min()),flush=True)
o0=realised(x);tau=min(float(os.environ['TAU']),.9*s_.min());t9=time.time();SECS=float(os.environ['SECS_'])
while time.time()-t9<SECS:
    y,N2,c2,rho,k2=shrink(x,N,c,tau,float(os.environ.get('WIN','30')));cr=crossing(y);o1=realised(y);ch=sum(o0[k]!=o1.get(k,o0[k]) for k in o0)
    print(f'{time.time()-t9:.0f}s farthest {rho:.4f} mean {abs(y-P0).max(1).mean():.3f} steps {k2} crossings {len(cr)} order changes {ch}',flush=True)
    if cr or ch: break
    g=abs(x-P0).max()-rho;x=y;N,c=planes(x);s_=rs*((N[rk]*x[rv]).sum(1)-c[rk])
    if s_.min()<.3*tau: N,c=N2,c2
    D['P']=[x[list(used).index(v)].tolist() for v in D['ids']];D['planes']=[];json.dump(D,open(os.environ['OUTF'],'w'))
    if g<1e-3: break
''')
P
SHEET=fl_$2.json OUTF=$HERE/k_$2.json TAU=$4 SECS_=$3 ORDER=fl_${2}o.json PATCH=@fl_${2}p.json SEVEN_LAB=/home/user/agent01/seven/lab OMP_NUM_THREADS=1 LEVEL=1 KMAX=2 FREE=12 timeout $(($3+200)) python3 flat_$2.py base_6_1.json 1 7 $3 zz_$2.json 1 2>&1 | tail -n +3 | cut -c1-200

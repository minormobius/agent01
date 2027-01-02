"""Every layer pair of saved sheets against the order on file, none left out.   python3 full_order.py NAME
Uses the builder's own face normals, so no face is without a reference; true_order.py is the independent check, but it cannot judge every face.
"0 against" is weak when many pairs are apart: look at the triangles beside the stack, and pull the sheet back (pullback.sh, NOORDER=1) to see on which side they come in."""
import os,sys,io,contextlib,tempfile,glob
t=sys_name=sys.argv[1]
os.environ.update(PREV=f'sheets/{t}.json',ORDER=f'patches/{t}_order.json',PATCH=f'@patches/{t}.json',TRY='1',ITS='1',RDS='1',RH='2.5',NEAR='.05',GOAL='1e-2',TAU='1e-3')
sys.argv=['gstep_ease.py','base_6_1.json','1','7','300',os.devnull,'1']
H=os.getcwd();W=tempfile.mkdtemp()
for g in glob.glob(H+'/*.py')+glob.glob(H+'/surfaces/*.json')+glob.glob(H+'/patches/*.json')+[H+'/patches',H+'/sheets']: os.symlink(g,os.path.join(W,os.path.basename(g)))
os.environ.setdefault('SEVEN_LAB',os.path.abspath(H+'/../../../../../..'));os.chdir(W);sys.path.insert(0,W)
src=open('gstep_ease.py').read();src=src[:src.index("NW_={int(v) for v,_ in LAID} if False")]
with contextlib.redirect_stdout(io.StringIO()): exec(compile(src,'g','exec'))
import json,collections
from disks import tri as TR
name={tuple(sorted(v)):i for i,v in enumerate(TR)}
r=realised(X);nm=lambda a:name[tuple(sorted(int(used[v]) for v in T[a]))]
c=collections.Counter();bad=[]
for bf,a,b in _FB:
    if (a,b) not in r: c['apart']+=1;continue
    v=r[a,b];w='both ways' if v is None else 'as filed' if (lit(a,b) in mo)==v else 'against';c[w]+=1
    if w in('against','both ways'): bad.append((nm(a),nm(b),w))
n_=collections.Counter();h_=collections.Counter()
for bf,a,b in _FB:
    for z in (a,b): n_[nm(z)]+=1;h_[nm(z)]+=(a,b) not in r
free=sorted(z for z in n_ if h_[z]==n_[z])      # overlaps none of the triangles it should be stacked with: it hangs beside the stack, and its order is not tested at all
print(sys_name,len(T),'triangles, pairs',len(_FB),dict(c),'|',bad,flush=True)
print('  beside the stack:',len(free),'triangles',free,flush=True)
import disks as U_
B_={U_.at[f] for f in json.load(open('near_fold_124.json'))['patch']};S_={nm(k) for k in range(len(T))};full_=collections.Counter(v for q in U_.tri for v in q);st_=collections.defaultdict(set)
for i,q in enumerate(U_.tri):
    for v in q: st_[v].add(i)
fin=[v for v in {v for i in B_ for v in U_.tri[i]} if full_[v]==7 and st_[v]<=S_]
print('  finished corners of the ring:',len(fin),'of 106, with none of their seven triangles beside the stack:',sum(not st_[v]&set(free) for v in fin),flush=True)

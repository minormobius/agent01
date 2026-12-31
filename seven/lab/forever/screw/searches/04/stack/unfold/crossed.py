"""Can a repeating order avoid the crossed strip (112 under 243 under 40 under 242) and the costly places too?   PATCH=@ring_396.json python3 crossed.py base_6_1.json 1 7 60 x.json 1     (crossed.sh runs it)"""
import itertools
s=open('spots.py').read();exec(s[:s.index("for ks in (")])
C['crossed strip']=places(sheet('crossed_strip_20'))
print('places in the patch',{k:len(v) for k,v in C.items()})
for n in ('orders_396_repeating_141','orders_396_lock_11_place_8','orders_396_locks_14_1','orders_396_locks_11_16','orders_396_repeating_382'):
    O=[{(at[f1[a]],at[f1[b]]) for a,b in o} for o in json.load(open(n+'.json'))];print('list',n,len(O),{k:sum(any(z<=o for z in v) for o in O) for k,v in C.items()},flush=True)
R_=[k for k in C if k!='crossed strip']
for m in range(len(R_)):
    for ks in itertools.combinations(R_,m):
        ks=('crossed strip',)+ks;no=[[-W[V[p]] for p in z] for k in ks for z in C[k]];print('avoid',' + '.join(ks),'| repeating, opened locks only:',*[Solver(name=n,bootstrap_with=RR+K3+no).solve() for n in ('cadical153','glucose4','minisat22')],'| any lock:',Solver(name='cadical153',bootstrap_with=RR+no).solve(),flush=True)

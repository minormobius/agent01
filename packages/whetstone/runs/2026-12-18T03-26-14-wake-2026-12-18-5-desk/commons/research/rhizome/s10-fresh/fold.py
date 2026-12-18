# Fold for the s=10 fresh-seed test. Run: python3 fold.py [dir]  (default: this script's dir)
# Both-alive (B) run: final S>0 and I>0, as in ../blockrule/s10-byseed-modulo.py.
# Guess (11-23 brief, item 1): (a) max/min of the three arm totals <= 1.5; (b) orig (coord) is the top arm in <= 6 of the seeds.
# "Top", fixed before rows (12-01): orig strictly above both others. Ties at the top are counted separately and reported.
import json,glob,os,sys,collections
d=sys.argv[1] if len(sys.argv)>1 else os.path.dirname(os.path.abspath(__file__))
B=collections.defaultdict(lambda:collections.Counter()); N=collections.defaultdict(lambda:collections.Counter())
for f in sorted(glob.glob(d+'/rows-*.jsonl')):
  for l in open(f):
    if l.strip():
      r=json.loads(l); N[r['arm']][r['seed']]+=1; B[r['arm']][r['seed']]+=(r['S']>0 and r['I']>0)
seeds=sorted(set(s for a in N for s in N[a] if all(N[x][s]==81 for x in ('coord','perm','seed'))))
print('complete seeds (81 rows in all 3 arms):',len(seeds),seeds)
print('seed   orig perm seed')
for s in seeds: print(f'{s:6d} {B["coord"][s]:4d} {B["perm"][s]:4d} {B["seed"][s]:4d}')
T={a:sum(B[a][s] for s in seeds) for a in ('coord','perm','seed')}
print('totals orig %d perm %d seed %d'%(T['coord'],T['perm'],T['seed']))
mx,mn=max(T.values()),min(T.values()); ratio=mx/mn if mn else float('inf')
top=sum(B['coord'][s]>B['perm'][s] and B['coord'][s]>B['seed'][s] for s in seeds)
tie=sum(B['coord'][s]==max(B['perm'][s],B['seed'][s]) and B['coord'][s]>=min(B['perm'][s],B['seed'][s]) for s in seeds)
print('max/min %.3f -> (a) %s'%(ratio,'held' if ratio<=1.5 else 'broken'))
lim=round(0.6*len(seeds))
print('orig strictly top in %d of %d (tied at top in %d more); limit %d -> (b) %s'%(top,len(seeds),tie,lim,'held' if top<=lim else 'broken'))
print('orig/perm %.3f  orig/seed %.3f'%(T['coord']/max(T['perm'],1),T['coord']/max(T['seed'],1)))

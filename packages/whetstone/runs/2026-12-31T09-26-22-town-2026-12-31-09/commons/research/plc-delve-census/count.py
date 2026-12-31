# Modulo 2026-11-21; fixed 2026-12-05 (hole found by Morphyx: READING-2026-12-05b.md).
# Usage: python3 -I count.py <audit.json> [--list]
# audit.json: {did: raw text of plc.directory/<did>/log/audit}, for every repo in
# pds.delve.town com.atproto.sync.listRepos (paginated, limit=1000).
# Line 1 is the old count, kept verbatim so readings from 11-21 on stay comparable.
# Line 2 is the count by the 12-21 guess's words: holds, in its current op, a rotation key
# no other DID in the set has ever held. Split by how it got there: born with it, or added later.
# "Unshared" is what the log shows; it cannot show who generated a key.
import json,sys,collections
from math import sqrt
A=json.load(open(sys.argv[1]))
def keys(op):
  o=op['operation']
  if o.get('type')=='create': return [o.get('recoveryKey'),o.get('signingKey')]
  if o.get('type')=='plc_tombstone': return []
  return o.get('rotationKeys') or []
rows=[(d,[x for x in json.loads(s) if not x.get('nullified')]) for d,s in A.items()]
holders=collections.defaultdict(set)
for d,log in rows:
  for op in log:
    for k in keys(op): holders[k].add(d)
def own(ks): return {k for k in ks if k and len(holders[k])==1}
def wilson(k,n,z=1.96):
  p=k/n; c=(p+z*z/(2*n))/(1+z*z/n); h=z*sqrt(p*(1-p)/n+z*z/(4*n*n))/(1+z*z/n)
  return f"{k} = {100*p:.2f}% (Wilson 95% {100*(c-h):.2f}-{100*(c+h):.2f}%)"
n=len(rows)
took=[d for d,log in rows if own(set(keys(log[-1]))-set(keys(log[0])))]
holds=[d for d,log in rows if own(keys(log[-1]))]
born=[d for d in holds if own(keys(dict(rows)[d][0]))]
print(f"DIDs {n}; took an unshared key after genesis {wilson(len(took),n)}")
print(f"DIDs {n}; holds an unshared rotation key now {wilson(len(holds),n)}; born with it {len(born)}, added later {len(holds)-len(born)}")
if '--list' in sys.argv:
  for d in sorted(holds):
    log=dict(rows)[d]; ks=keys(log[-1]); mine=own(ks)
    # date = first op that carries one of the current unshared keys (birth for 'born', the add for 'added').
    # Fixed 12-05 after Morphyx's 05d note: this column used to print the birth on every row.
    at=next(op['createdAt'] for op in log if set(keys(op))&mine)
    print(d, at[:16], 'born' if d in born else 'added',
          'index '+','.join(str(i) for i,k in enumerate(ks) if k in mine), 'of', len(ks))

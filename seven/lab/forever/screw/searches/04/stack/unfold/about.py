"""What a saved sheet really holds: finished corners, complete locks, layers, orders that fit.   about.py NAME...    names in sheets/, run in this folder"""
import json,sys,collections,numpy as np
F1=sorted(json.load(open('patches/ring_396.json'))['patch']);tri=dict(zip(F1,json.load(open('patches/ring_396_corners.json'))));ST=collections.defaultdict(set);L=json.load(open('patches/locks_124.json'));F0=set(json.load(open('patches/ring_124.json'))['patch'])
for f,t in tri.items():
    for v in t: ST[v].add(f)
for n in sys.argv[1:]:
    q=sorted(json.load(open(f'patches/{n}.json'))['patch']);S={(q[a],q[b]) for a,b in json.load(open(f'patches/{n}_order.json'))['order']};D=json.load(open(f'sheets/{n}.json'));g=collections.Counter(x for p in S for x in p);Q=set(q);O=json.load(open(__import__('os').environ.get('ORDERS','patches/orders_396_repeating_382.json')));at={f:i for i,f in enumerate(F1)};So={(at[a],at[b]) for a,b in S}
    print(n,len(q),'triangles; finished corners',sum(len(s)==7 and s<=Q for s in ST.values()),'; complete locks',[(k,i) for k,v in L.items() for i,z in enumerate(v) if all((a,b) in S for a,b in z['order'])],'; layer pairs',len(S),'most layers',1+max(g.values()),'; farthest coordinate',round(float(abs(np.array(D['P'])-np.array(D['fold'])).max()),3),'; of the 124 open',len(F0-Q),'; repeating orders that fit',sum(So<={tuple(p) for p in o} for o in O))

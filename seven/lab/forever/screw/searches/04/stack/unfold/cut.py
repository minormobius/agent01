"""Restrict a saved sheet to some of its triangles (places in the 396 list).   cut.py NAME OUT keep|drop 1,2,3    run in this folder
Reads sheets/NAME.json, patches/NAME.json, patches/NAME_order.json; writes OUT.json, OUT_patch.json, OUT_order.json here-relative or anywhere."""
import sys, json
name, out, how, lst = sys.argv[1:5]; L = set(map(int, lst.split(',')))
F = sorted(json.load(open('patches/ring_396.json'))['patch']); tri = json.load(open('patches/ring_396_corners.json')); at = {f: i for i, f in enumerate(F)}
q0 = sorted(at[f] for f in json.load(open(f'patches/{name}.json'))['patch']); o = [(q0[a], q0[b]) for a, b in json.load(open(f'patches/{name}_order.json'))['order']]
q = [i for i in q0 if (i in L) == (how == 'keep')]; r = {i: k for k, i in enumerate(q)}; D = json.load(open(f'sheets/{name}.json'))
used0 = sorted({v for i in q0 for v in tri[i]}); used = sorted({v for i in q for v in tri[i]}); ix = {v: k for k, v in enumerate(used0)}; m = {v: k for k, v in enumerate(used)}
assert D['T'] == [[ix[v] for v in tri[i]] for i in q0], 'corner numbering'
D.update(P=[D['P'][ix[v]] for v in used], fold=[D['fold'][ix[v]] for v in used], T=[[m[v] for v in tri[i]] for i in q], ids=used, planes=[])
json.dump(D, open(out + '.json', 'w')); json.dump({'patch': [F[i] for i in q]}, open(out + '_patch.json', 'w')); json.dump({'order': [[r[a], r[b]] for a, b in o if a in r and b in r]}, open(out + '_order.json', 'w'))
s = {q[0]}; st = [q[0]]
for x in st:
    for y in q:
        if y not in s and len(set(tri[x]) & set(tri[y])) == 2: s.add(y); st.append(y)
print(name, len(q0), '->', len(q), 'triangles, in one piece', len(s) == len(q))

"""Bigger patches round the 124: again and again all triangles touching the last one (big1 396, big2 964, big3 1969). Run in a folder with foldlib.py, the base and ring_124.json."""
import os,json,sys
sys.argv=['x','base_6_1.json','1','7','5','z.json','1'];os.environ.pop('PATCH',None)
src=open('foldlib.py').read()
exec(src)
p=set(json.load(open('ring_124.json'))['patch']);print('124 inside',p<=set(faces),len(faces))
inn={v for v in range(len(img)) if dist[v]<rad}
for n in range(3):
    V_={v for f in p for v in faces[f][:3]};q={f for v in V_ for f in STAR[v]};p=p|q
    ok=all(v in inn for v in V_);print('ring',n,len(p),'complete' if ok else 'cut by the edge')
    json.dump({'patch':sorted(p)},open(f'big{n+1}.json','w'))

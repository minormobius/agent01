# rim_first.py TAG START.json WANT.json SECS SEED EACH : as ngrow.py, but the start is opened here first, and the triangles of WANT follow
import sys,json
a=sys.argv[:];src=open('ngrow.py').read();sys.argv=['x','ND','J398',a[1],a[4],a[5],a[6]];i=src.index("say('start'");exec(src[:i])
S=set(json.load(open(a[2])));WANT=set(json.load(open(a[3])));assert disk(S)
for e in ('.1','.03','.01'):
    env['EPS']=e;g,l=op(S,40);say('start',len(S),'eps',e,l[:130])
    if g: save(S,g[-1],tag);break
else: sys.exit('the start does not open')
exec(src[i:])

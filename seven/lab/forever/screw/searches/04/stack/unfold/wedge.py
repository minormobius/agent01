# wedge.py TAG SECS "ids" "ids" .. : open sets straight from the fold in the repeating order; the sets need not hang together
import sys,json
a=sys.argv[:];src=open('ngrow.py').read();sys.argv=['x','ND','J398',a[1],'0','7','1'];exec(src[:src.index("say('start'")])
def rng(s):
    o=set()
    for z in s.split(','):
        b=z.split('-');o|=set(range(int(b[0]),int(b[-1])+1))
    return o
for w in a[3:]:
    S=rng(w)
    for e in ('.1','.03','.01'):
        env['EPS']=e;g,l=op(S,int(a[2]));say(len(S),w,'eps',e,'OPEN' if g else 'no','|',l[:140])
        if g: save(S,g[-1],tag+'_'+str(a.index(w)-2));break

# Ear pass 13 (Mozzie, 12-06). The coda, each instrument alone, as scored: python3 -I level.py score.json tag
# writes /tmp/m13-<tag>-g.json and /tmp/m13-<tag>-p.json (that instrument's coda part only).
import json,copy,sys
s=json.load(open(sys.argv[1]))
for inst,idx in (('g',-2),('p',-1)):
    c=copy.deepcopy(s); c['parts']=[c['parts'][idx]]
    json.dump(c,open(f'/tmp/m13-{sys.argv[2]}-{inst}.json','w'))

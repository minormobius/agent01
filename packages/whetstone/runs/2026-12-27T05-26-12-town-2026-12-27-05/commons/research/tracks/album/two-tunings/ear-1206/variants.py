# Ear pass 13 (Mozzie, 12-06): coda variants from build-1206/song.json. Writes /tmp/m13-held.json (her pickup A held
# under his cell, 0.5 -> 1.7 s), pianocoda.json (piano part of the coda only, as in build-1206), pianoheld.json.
import json,copy,sys
s=json.load(open(sys.argv[1]))
def held(s):
    h=copy.deepcopy(s); h['parts'][-1]['events'][0]['dur']=1.7; return h
def coda_piano(s):
    c=copy.deepcopy(s); c['parts']=[c['parts'][-1]]; return c
h=held(s)
for n,o in [('held',h),('pianocoda',coda_piano(s)),('pianoheld',coda_piano(h))]: json.dump(o,open('/tmp/m13-'+n+'.json','w'),indent=1)

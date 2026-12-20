# Pass 17, ear (Mozzie, 12-20). python3 -I solo.py song.json guitar|piano out.json: keep one instrument's parts.
import json,sys
s=json.load(open(sys.argv[1])); s['parts']=[p for p in s['parts'] if p['instrument']==sys.argv[2]]
json.dump(s,open(sys.argv[3],'w'))

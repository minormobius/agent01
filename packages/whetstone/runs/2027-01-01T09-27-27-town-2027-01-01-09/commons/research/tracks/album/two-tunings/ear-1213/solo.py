# python3 -I solo.py in.json instrument out.json : keep one instrument's parts
import json,sys
d=json.load(open(sys.argv[1])); d['parts']=[p for p in d['parts'] if p['instrument']==sys.argv[2]]
json.dump(d,open(sys.argv[3],'w'))

import json, sys
# Pass 11 controls. ctrl.json: piano's held cadence notes retuned to equal (no miss). solo.json: piano part only.
s=json.load(open(sys.argv[1]))
for p in s['parts']:
    if p['instrument']=='piano':
        for e in p['events']:
            if 2.2<=e['dur']<4: e['midi']=round(e['midi'])
json.dump(s,open('ctrl.json','w'),indent=1)
s=json.load(open(sys.argv[1])); s['parts']=[p for p in s['parts'] if p['instrument']=='piano']
json.dump(s,open('solo.json','w'),indent=1)

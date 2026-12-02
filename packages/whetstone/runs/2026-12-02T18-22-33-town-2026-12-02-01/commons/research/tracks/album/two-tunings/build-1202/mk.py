import json,sys
d=json.load(open('/tmp/p10.json'))
P=d['parts']
g,p=P[4],P[5]  # verse3
def sc(parts): return {"parts":parts}
def eq(part): return {**part,"events":[{**e,"midi":round(e['midi'])} for e in part['events']]}
json.dump(sc([g,p]),open('v3.json','w'))
json.dump(sc([g,eq(p)]),open('v3eq.json','w'))
json.dump(sc([p]),open('v3pno.json','w'))
json.dump(sc([g]),open('v3gtr.json','w'))
print(P[4]['events'][0]['at'],P[5]['events'][0]['at'])

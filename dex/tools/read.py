import json,collections,re,os
s=open('repo/rethink/data.js').read();d=json.JSONDecoder().raw_decode(s[s.index('{'):])[0]
rows={i['id']:i for i in d['rows']}
mem={i['id']:i for i in d['members']}
space={i['id']:i for i in d['space']}
scene={i['key']:i for i in json.load(open('repo/judgment/scene/data.json'))['rows']}

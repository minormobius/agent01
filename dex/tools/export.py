from build import *
import itertools
def cap(s):return s[:1].upper()+s[1:]
def categorize(k,v):
 n,t,w=v['n'],v['top'],v['wing']
 if w=='factory':return 'Site Factory'
 if t in ['tales','oracle','read'] or n=='borges':return 'Literature'
 if t in ['math','proofs','ns','ana'] or n in ['ising','uni','conjectures']:return 'Mathematics'
 if t in ['four','eu','kata','cell','splice','j','neuro'] or n in ['labglass','sci','phylo','ar','atlas','jurassic','fold']:return 'Science'
 if t in ['photo','studio','pod','canvas','tjs'] or n in ['music','noise','clef','maestro','draw','paint']:return 'Art & sound'
 if t in ['g','torus'] and v['kind']!='game':return 'Simulation'
 if n in ['draw','range','mmo','curve']:return 'Games'
 if n in ['hoop','torus','farm','farm-next','draw']:return 'Games'
 if n in ['lab','iceberg','mino']:return 'Meta'
 return dict(play='Games',bench='Tools',study='Learning',procgen='Generative',oneill='Space habitats',about='Meta',bluesky='Bluesky')[w]
def illustration(k,v,sub):
 if k in featured:return featured.index(k)
 t=v['top']
 options={'tales':[2,6],'studio':[17,3,8],'lab':[10],'four':[1,9,18],'kata':[13,9,1],'eu':[20],'math':[13,16,18],'oracle':[23,6],'finance':[10,19],'judgment':[7],'cards':[12,16],'ana':[13,1,20],'torus':[13],'photo':[16,17],'read':[6],'g':[5,13,9],'splice':[22,11],'human':[11],'b':[0],'pod':[3]}.get(t) or {'Bluesky':[0,14,10],'Science':[11,22,14],'Art & sound':[3,17,16],'Literature':[6,2,23],'Mathematics':[13,18,16],'Tools':[10,19,14],'Generative':[8,4,15,5,23],'Simulation':[5,9,13,15],'Meta':[10,18,19],'Space habitats':[9,1,20],'Games':[12,21,2,5],'Site Factory':[10,17,14,23,16,15,4,13,8,19]}.get(sub,[6,10,11])
 return options[sum(map(ord,k))%len(options)]
def tidy(s):
 s=' '.join(s.split()).replace('`','').replace('; ',' · ')
 s=re.sub(r'\s*\(full description:.*','',s)
 return s.strip()
def getinfo(k,m):
 p=paths[k];r=rows.get(k,{});title,meta=readmeta(p) if p else ('','')
 name=names.get(k,cap(m['n']))
 if m['wing']=='factory' and title:name=title.split(' — ')[0].split(' | ')[0][:58]
 if m.get('extra') and title and len(name)<7 and len(title)<48 and name.lower() in ['r1','w1','w2','paper','docs','play','run','ab','v110']:name=title
 if name in ['Paper','Docs','Play','Arena','Lab','Model','Build','View','About','Day','Index','Stage','Entry'] and '/' in k:name=cap(k.split('/')[-2].split('.')[0])+' '+name.lower()
 if not name:name=cap(k.split('/')[-1])
 s=tidy(blurbs.get(k) or m['d'] or meta or title)
 if re.search(r'worker|\.md|no build|assets|deploy|\.js|…$',s,re.I) and meta:s=tidy(meta)
 if not s:s=title
 sub=categorize(k,m)
 if k=='mino.mobi/draw':sub='Games'
 if k=='mino.mobi/orrery':sub='Meta'
 if k=='mino.mobi/torus':sub='Games'
 lead=editor.get(k,[s])[0]
 more=editor.get(k,[])[1:]
 if not more:
  for alt in [s,tidy(meta)]:
   if len(alt)>60 and alt!=lead and not alt.startswith(lead) and alt.lower() not in lead.lower() and not re.search(r'\.md|no build|\.js\b|deploy|assets worker|…$',alt,re.I) and len(set(alt.lower().split())-set(lead.lower().split()))>7:
    more=[alt];break
 tags=list(dict.fromkeys((r.get('tags') or [])+m.get('tech',[])))
 url=(r.get('u') or space.get(k,{}).get('u') or 'https://'+k)
 if m.get('extra') and k in scene and scene[k]['lives_at']:url='https://'+scene[k]['lives_at']
 if k.startswith('cards.mino.mobi/'):url='https://mino.mobi/'+p
 if k.startswith('miniphim.mino.mobi/'):url=url.replace('miniphim.mino.mobi','miniphim.minomobi.com')
 if k.startswith('games.mino.mobi/atom4/'):url='https://four.mino.mobi/atom/force.html'
 if p.endswith('.html') and p!='index.html' and not url.endswith('.html') and k not in rows:url=url.rstrip('/')+'.html'
 if k in ['cat.mino.mobi','maestro.mino.mobi','slice.mino.mobi','mino.mobi/iceberg']:url=''
 topic=m['top'] if m['top']!='sites' else ''
 return dict(id=k,name=name,url=url,subject=sub,art=illustration(k,m,sub),intro=lead,more=more,kind=m.get('kind',''),tags=tags,group=topic,path=p,info=title,extra=m.get('extra',False),date=r.get('b') or '',pages=[])
ids=featured+sorted((i for i in mem if i not in featured),key=lambda k: (-rows.get(k,{}).get('k',0),mem[k]['n']))
sites={k:getinfo(k,mem[k]) for k in ids}
# Match file history by source directory. Include changes to nested tools at the parent.
index=collections.defaultdict(set)
for k,p in paths.items():
 if p:index[p].add(k)
 if p.split('/')[1:2] in [['public'],['www'],['web'],['apps']] and p.count('/')==1:index[p.split('/')[0]].add(k)
index['atmosphere'].add('b.mino.mobi')
index['clock'].add('g.mino.mobi')
for k in ['mino.mobi/iceberg','maestro.mino.mobi','slice.mino.mobi']:index[k.split('/')[-1].split('.')[0]].add(k)
logs=[]
for part in open('log').read().split('=='):
 if not re.match('[a-f0-9]{40} ',part):continue
 line,*files=part.strip().splitlines();sha,date,msg=line.split(' ',2);ks=set()
 for f in files:
  while f:
   ks.update(index.get(f,()))
   f=f.rpartition('/')[0]
 msg=re.sub('^merge candidate: [^ ]+ — ','',msg)
 logs.append(dict(date=date,hash=sha,text=msg,sites=sorted(ks,key=lambda k:(-len(paths[k]),k))))
logs.sort(key=lambda x:x['date'],reverse=True)
for i in posts:
 ks=list(dict.fromkeys(alias.get(h,h) for h in i['sites'] if alias.get(h,h) in sites))
 for k in sites:
  if k.startswith('minomobi.com/') and k in i['text'].lower() and k not in ks:ks.append(k)
 i['sites']=ks
for k,a in sites.items():
 dates=[i['date'] for i in logs if k in i['sites']]
 if not a['date']:
  a['inferred']=True
  a['date']=min(dates,default='') or min((i['date'] for i in posts if k in i['sites']),default='')
 if k in scene:
  a['scene']={key:scene[k][key] for key in ['your_posts','likes','crowd','first_post','returns','active_days','first_post_url']}
 if not a['intro'] or not a['date'] or not a['name'] or not a['url'].startswith('https://') or len(a['intro'])<23:print('review',k,a['date'],a['intro'][:65])
for i in space.values():
 if i['fate']!='content' or i['p'] in index:continue
 owner=i['via']
 if owner not in sites:owner=next((k for k,p in paths.items() if p and i['p'].startswith(p+'/')),None)
 if owner in sites:sites[owner]['pages'].append([i['n'],i['u']])
print('Total:',len(ids),len(logs),len(posts),sum(bool(i['sites']) for i in posts),len(set(i['hash'] for i in logs)))
print(collections.Counter(a['subject'] for a in sites.values()))
print('zero commits',len([k for k in sites if not any(k in l['sites'] for l in logs)]))
print([k for k,i in sites.items() if not i['url'].startswith('https://')])
print([a['name'] for a in sites.values() if a['group']=='factory'][:20])
from enrich import enrich
enrich(sites)
with open(dest/'archive.json','w') as f:json.dump(dict(sites=list(sites.values()),logs=logs,posts=posts),f,separators=(',',':'),ensure_ascii=False)

import json,sys,urllib.request,urllib.parse,hashlib,re,os
out=sys.argv[1]; os.makedirs(out,exist_ok=True)
comps=json.loads(sys.argv[2])  # [[name, query_term, firstyear]]
res=[]
for name,term,y in comps:
    q=f'({term}) AND (lifespan OR "life span" OR longevity OR "survival of mice") AND PUB_YEAR:[1900 TO {y-1}]'
    url='https://www.ebi.ac.uk/europepmc/webservices/rest/search?'+urllib.parse.urlencode({'query':q,'format':'json','pageSize':50,'resultType':'core'})
    b=urllib.request.urlopen(url,timeout=60).read()
    fn=os.path.join(out,'epmc-search-'+re.sub(r'[^A-Za-z0-9]+','_',name)+'.json')
    open(fn,'wb').write(b)
    d=json.loads(b)
    hits=[]
    for r in d.get('resultList',{}).get('result',[]):
        ab=re.sub('<[^>]+>','',r.get('abstractText','') or '')
        sents=[s for s in re.split(r'(?<=[.!?])\s+',ab) if re.search(r'(extend|increas|prolong)\w*.{0,60}(life ?span|longevity|survival)|(life ?span|longevity).{0,40}(extend|increas|prolong)',s,re.I)]
        if sents: hits.append((r.get('pubYear'),r.get('pmid'),r.get('doi'),r.get('title','')[:110],sents[0][:300]))
    hits.sort(key=lambda h:h[0] or '9999')
    res.append({'name':name,'query':q,'hitCount':d.get('hitCount'),'file':fn,'sha256':hashlib.sha256(b).hexdigest(),'cands':hits[:4]})
    print('##',name,y,'hits',d.get('hitCount'),'withclaim',len(hits))
    for h in hits[:4]: print('  ',h)
json.dump(res,open(os.path.join(out,'search-index.json'),'w'),indent=1)

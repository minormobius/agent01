import json,sys,re,hashlib,glob,os
for fn in sorted(glob.glob(sys.argv[1]+'/epmc-search-*.json')):
    b=open(fn,'rb').read(); d=json.loads(b)
    hits=[]
    for r in d.get('resultList',{}).get('result',[]):
        ab=re.sub('<[^>]+>','',r.get('abstractText','') or '')
        s=[x for x in re.split(r'(?<=[.!?])\s+',ab) if re.search(r'(extend|increas|prolong)\w*.{0,60}(life ?span|longevity|survival)|(life ?span|longevity).{0,40}(extend|increas|prolong)',x,re.I)]
        if s: hits.append((r.get('pubYear'),r.get('pmid'),r.get('title','')[:100],s[0][:260]))
    hits.sort(key=lambda h:h[0] or '9999')
    print('##',os.path.basename(fn),'hits',d.get('hitCount'),'claim',len(hits),hashlib.sha256(b).hexdigest()[:16])
    for h in hits[:3]: print('  ',h)

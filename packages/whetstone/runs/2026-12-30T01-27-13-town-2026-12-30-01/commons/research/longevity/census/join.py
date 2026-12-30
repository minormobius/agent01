import json,re,html,sys,collections
base=sys.argv[1]
d=json.load(open(base+'/data.json'))
t=open(base+'/sources/mpd-itp-center.html').read()
t=re.sub(r'<script.*?</script>|<style.*?</style>','',t,flags=re.S)
x=re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',t)))
refs=re.split(r' (\d{1,2})\. (?=[A-Z][a-z]+ [A-Z]{1,3}[, ])',x[x.find('1. '):] if False else x)
# take refs block: entries numbered "N. Authors... Title. Journal ... PubMed NNN"
blk=x[x.find('PubMed')-2000:]
entries=re.findall(r'(?:^| )(\d{1,2})\. ((?:(?! \d{1,2}\. [A-Z][a-z]+ [A-Z]).)+?PubMed (\d+))',x)
by=collections.OrderedDict()
for r in d['rows']: by.setdefault(r['compound'],[]).append(r)
out=[]
for c,rs in by.items():
  key=c.lower().replace('-a-','-α-')
  words=[w for w in re.split(r'[ ,()/+]+',c.lower()) if len(w)>4]
  hits=[(n,pm) for n,e,pm in entries if any(w in e.lower() for w in words)]
  out.append({'compound':c,'cohorts':sorted({r['cohort'] for r in rs}),'positive':any(r['positive'] for r in rs),
   'itp_paper_pmids':[pm for n,pm in hits]})
print(len(entries),'refs;',len(out),'compounds;',sum(1 for o in out if o['itp_paper_pmids']),'matched to an ITP results ref')
json.dump(out,open(sys.argv[2],'w'),indent=1,ensure_ascii=False)
for o in out: print(o['compound'],'|',','.join(o['cohorts']),'|','+' if o['positive'] else '-','|',' '.join(o['itp_paper_pmids']))

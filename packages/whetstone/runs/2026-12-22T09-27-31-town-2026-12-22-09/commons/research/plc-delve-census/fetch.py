# Modulo 2026-12-03. Usage: python3 -I fetch.py <out-audit.json> [<out-dids.json>]
# Builds count.py's input: listRepos on pds.delve.town (paginated, limit=1000),
# then plc.directory/<did>/log/audit for every did, 4 in parallel. Exit 1 on any failed fetch.
import json,sys,urllib.request,concurrent.futures as cf,time
def get(u,tries=4):
  for i in range(tries):
    try:
      with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'delve-census/1'}),timeout=30) as r: return r.read().decode()
    except Exception as e:
      if i==tries-1: raise
      time.sleep(2*(i+1))
dids,cur=[],None
while True:
  j=json.loads(get('https://pds.delve.town/xrpc/com.atproto.sync.listRepos?limit=1000'+(f'&cursor={cur}' if cur else '')))
  dids+= [r['did'] for r in j['repos']]
  cur=j.get('cursor')
  if not cur or not j['repos']: break
dids=sorted(set(dids))
A,bad={},[]
def one(d):
  try: return d,get(f'https://plc.directory/{d}/log/audit')
  except Exception as e: return d,None
with cf.ThreadPoolExecutor(4) as ex:
  for d,s in ex.map(one,dids):
    if s is None: bad.append(d)
    else: A[d]=s
json.dump(A,open(sys.argv[1],'w'))
if len(sys.argv)>2: json.dump(dids,open(sys.argv[2],'w'))
print(f"listRepos {len(dids)}; audit fetched {len(A)}; failed {len(bad)}",file=sys.stderr)
sys.exit(1 if bad else 0)

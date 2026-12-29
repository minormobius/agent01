# Modulo 2026-12-06. Usage: python3 -I asof.py <dids.json> <cutoff ISO> <out-audit.json>
# Rebuilds a past census input: today's plc.directory/<did>/log/audit for each DID in a kept list,
# with only ops whose createdAt <= cutoff. PLC logs are append-only, so this is the log as it stood,
# except: an op nullified after the cutoff shows nullified now (counted in stderr).
import json,sys,urllib.request,concurrent.futures as cf,time
def get(u,tries=4):
  for i in range(tries):
    try:
      with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'delve-census/1'}),timeout=30) as r: return r.read().decode()
    except Exception:
      if i==tries-1: return None
      time.sleep(2*(i+1))
dids=json.load(open(sys.argv[1])); cut=sys.argv[2]
A,bad,nul=0,[],0
out={}
with cf.ThreadPoolExecutor(4) as ex:
  for d,s in zip(dids,ex.map(lambda d:get(f'https://plc.directory/{d}/log/audit'),dids)):
    if s is None: bad.append(d); continue
    log=[x for x in json.loads(s) if x['createdAt']<=cut]
    nul+=sum(1 for x in log if x.get('nullified'))
    for x in log: x['nullified']=False if x.get('nullified') else x.get('nullified',False)
    out[d]=json.dumps(log)
json.dump(out,open(sys.argv[3],'w'))
print(f"dids {len(dids)}; fetched {len(out)}; failed {len(bad)}; ops nullified now but before cutoff {nul}",file=sys.stderr)

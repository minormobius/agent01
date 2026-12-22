"""Concatenate the primary runs and emit browser-accessible search winners."""
from pathlib import Path
from statistics import mean
import csv, gzip, json, sys, io
here=Path(__file__).resolve().parent
def read(name):
    with gzip.open(here/(name+'.csv.gz'),'rt') as f:
        return list(csv.DictReader(f))
def assemble(source):
    for name,n in [('lines',288),('test',320),('isolate',240),('sources',40),('age',60),('century',505)]:
        pieces=sorted(source.glob(name+'*.csv'))
        headers=[p.read_bytes().split(b'\n',1) for p in pieces]
        assert len(set(h[0] for h in headers))==1
        data=headers[0][0]+b'\n'+b''.join(h[1] for h in headers)
        rows=list(csv.DictReader(io.StringIO(data.decode())))
        assert len(rows)==n,(name,len(rows))
        for row in rows:
            assert int(row.get('capped',row.get('caps',0)))==0
        with (here/(name+'.csv.gz')).open('wb') as raw:
            with gzip.GzipFile(filename='',fileobj=raw,mode='wb',mtime=0) as f:f.write(data)
        print(name,len(rows))
    winners={}
    trials=read('test')
    for site in ['quiet','storm']:
        winners[site]=[]
        for root in [9031,11983]:
            samples=[r for r in trials if r['site']==site and r['key']=='winner'+str(root)]
            winners[site].append(dict(root=root,turn=float(samples[0]['turn']),join=float(samples[0]['join']),
                                      score=round(mean(float(r['score']) for r in samples)/1000,1)))
    path=here.parents[3]/'public/vent/descent/builders/crowns/winners.mjs'
    path.write_text('// From the eight-generation searches. See pack.py.\nexport default '+json.dumps(winners,indent=2)+';\n')
if __name__=='__main__':assemble(Path(sys.argv[1]))

"""Reproduce the initial 48 local searches. Only the geometric exclusions are proofs."""
from random import Random
import sys
from long_search import Path, here, json, checked, propose, previous, boundary, fans, rows, save


def run(exe,dest):
    data = json.loads((here/'long_six.json').read_text())
    replay = checked(data)
    rng = Random(29887)
    hits = []
    for mode in range(8):
        for v in (69,81,82,56,94,141):
            left,right = previous[v],boundary[v][0]
            i,j = fans[v][:2]
            both = [i,j,fans[left][0],fans[right][1]]
            window = [v,left,right]
            refits = [
                ([v,left],[i]),
                ([v,right],[j]),
                ([left,v,right],both),
                (window,[v,i,j]),
                ([right,v,left],[i,j]),
                ([right,v,left],[v]+both),
                ([v,right,left],window+both),
                (window,[v,rows[v][0][0]]),
            ]
            order,change = refits[mode]
            seed = rng.randrange(10**7)
            result,info = propose(exe,data,order,change,seed,48000,replay)
            if result is None:
                print(mode,v,'miss, deepest type',info,flush=True)
            else:
                dest.mkdir(exist_ok=True)
                path = dest/f'v{v}-mode{mode}-seed{seed}.json'
                if path.exists():
                    raise FileExistsError(path)
                save(result,path)
                hits.append(path)
                print('exact replay passed',path,flush=True)
    print(len(hits),'hits in 48 searches')


if __name__=='__main__':
    if len(sys.argv)!=3:
        raise SystemExit('usage: long_refits.py SEARCH_EXECUTABLE NEW_RESULTS_DIR')
    run(Path(sys.argv[1]).resolve(),Path(sys.argv[2]))

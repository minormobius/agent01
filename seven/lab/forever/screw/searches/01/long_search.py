"""Propose screw strip extensions, reconstruct exactly, and save only passing records."""
import argparse
import subprocess
from contextlib import redirect_stdout
from io import StringIO
from long_five import here, proof, build, realize, json, Path
from strip import rim, extend

base_faces, base_rows = build(5)
faces, rows = build(6)
boundary = rim(base_faces)
previous = {b:a for a,(b,_) in boundary.items()}
start = len(base_rows)
middle = start+len(boundary)
fans = {}
for v in boundary:
    private = [i for i in range(middle,len(rows)) if rows[i][0][0]==v]
    tips = [t for i in private for t,_ in rows[i] if start<=t<middle]
    fans[v] = tips+private


def ids(selected):
    return sorted(set(range(start)).union(*(fans[v] for v in selected)))


def checked(data):
    assert data['rings']==5 and data['grid']==10**9
    selected = data.get('extra',[])
    keep = ids(selected)
    where = {v:i for i,v in enumerate(keep)}
    subset = extend(5,selected)[1] if selected else base_rows
    assert [[(where[t],j) for t,j in rows[v]] for v in keep]==subset
    pts,block,move,h = realize(data)
    proof.all_pairs(pts,block,move,h)
    return dict(zip(keep,pts,strict=True)),dict(zip(keep[1:],data['choices'],strict=True))


def encode(selected,choices):
    return dict(rings=5,extra=sorted(selected),grid=10**9,
                rise_squared='(1+sqrt(2))/(10+sqrt(2))',
                choices=[choices[i] for i in ids(selected)[1:]])


def save(data,path):
    header = json.dumps({k:v for k,v in data.items() if k!='choices'})
    text = header[:-1]+',\n "choices": [\n  '
    text += ',\n  '.join(map(json.dumps,data['choices']))+'\n ]\n}\n'
    path.write_text(text)


def propose(exe, current, target, change, seed, budget, replay=None):
    """Refit the listed types and all dependents. Keep every existing complete star."""
    added = list(dict.fromkeys(target))
    old = current.get('extra',[])
    assert set(added)<=boundary.keys() and set(change)<=set(ids(old))
    selected = sorted(set(old)|set(added))
    if replay is None:
        replay = checked(current)
    pts,choices = replay
    active = set(ids(selected))
    free = set(change) | (active-pts.keys())
    for v in sorted(active):
        if any(t in free for t,_ in rows[v]):
            free.add(v)
    assert 0 not in free
    order = sorted(t for t in free if t<start)
    for v in added+old:
        for t in fans[v]:
            if t in free and t not in order:
                order.append(t)
    assert set(order)==free and free
    rank = dict.fromkeys(active,0)
    rank.update({v:i for i,v in enumerate(order,1)})
    for v in order:
        assert all(rank[t]<rank[v] for t,_ in rows[v])
    groups = [[] for _ in range(len(order)+1)]
    for f in faces:
        if all(t in active for t,_ in f):
            groups[max(rank[t] for t,_ in f)].append(f)
    lines = [f'{len(rows)} {len(groups)} {seed} {budget}']
    for v in range(len(rows)):
        if v not in pts:
            lines.append('0 0 0 0 0')
        else:
            sign = choices.get(v)
            lines.append('1 '+' '.join(str(d.lo/proof.Q) for d in pts[v])+
                         ' '+str(sign if isinstance(sign,int) else 0))
    for v,group in zip([-1]+order,groups,strict=True):
        row = rows[v] if v>=0 else []
        lines.append(' '.join(map(str,[v,len(row),*sum(row,()),len(group)])))
        lines.extend(' '.join(map(str,sum(f,()))) for f in group)
    out = subprocess.run([str(exe)],input='\n'.join(lines)+'\n',text=True,
                         capture_output=True,check=True).stdout.splitlines()
    status,count = out[0].split()
    if status=='MISS':
        return None,order[int(count)-1]
    assert status=='PASS'
    new = choices.copy()
    for v,line in zip(order,out[1:],strict=True):
        nums = list(map(int,line.split()))
        new[v] = nums if len(rows[v])==2 else nums[0]
    result = encode(selected,new)
    with redirect_stdout(StringIO()):
        checked(result)
    return result,int(count)


if __name__=='__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('exe',type=Path)
    ap.add_argument('source',type=Path)
    ap.add_argument('output',type=Path)
    ap.add_argument('targets',nargs='+',type=int)
    ap.add_argument('--release',type=int,nargs='*',default=[])
    ap.add_argument('--seed',type=int,default=1)
    ap.add_argument('--budget',type=int,default=25000)
    a = ap.parse_args()
    if a.output.exists():
        ap.error('choose a new output file')
    result,value = propose(a.exe.resolve(),json.loads(a.source.read_text()),a.targets,
                           a.release,a.seed,a.budget)
    if result is None:
        print('No proposal. Deepest type tried',value)
    else:
        save(result,a.output)
        print('Exact replay passed with',len(result['extra']),'completed sixth-ring fans')

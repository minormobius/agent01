"""Replay an incomplete sixth band and report the precise remaining work."""
import sys
from long_five import here, json, Path, realize, proof, clearance, ball
from strip import build, rim

def run(path):
    data = json.loads(path.read_text())
    assert data['rings']==5
    selected = set(data['extra'])
    boundary = rim(build(5)[0])
    assert selected and selected<=boundary.keys()
    print(len(selected),'of',len(boundary),'sixth-ring fans')
    print('missing types',sorted(set(boundary)-selected))
    if selected!=set(boundary):
        # Start after a gap so uninterrupted runs do not split at the seam.
        first = next(iter(set(boundary)-selected))
        current = first
        groups = []
        while True:
            nxt = boundary[current][0]
            if nxt in selected:
                if current not in selected:
                    groups.append([])
                groups[-1].append(nxt)
            current = nxt
            if current==first:
                break
        assert sorted(v for group in groups for v in group)==sorted(selected)
        print('longest run',max(groups,key=len))
    pts,block,move,h = realize(data)
    assert ball(block,5)==([1,7,21,56,147,385],1463,847)
    assert sum(sum(t<144 for t,_ in face) for face in block)==7*(55+len(selected))+sum(
        sum(t==v for f in block for t,_ in f) for v in boundary if v not in selected)
    proof.all_pairs(pts,block,move,h)
    clearance(pts,block,move,h,data.get('test_grid',10**6))


if __name__=='__main__':
    run(Path(sys.argv[1]) if len(sys.argv)>1 else here/'long_six.json')

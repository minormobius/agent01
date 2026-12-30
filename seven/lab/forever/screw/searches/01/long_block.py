"""Four local obstructions on long_six.json. Indices are full build(6) types."""
from long_search import here, json, checked, previous, boundary, fans, rows, faces
from long_five import proof
from strip import shifted

Q = proof.Q
sub,cross,dot = proof.sub,proof.cross,proof.dot
# New face, retained face, retained shift, use retained edge?, edge j -> j-1.
witnesses = {
    (56,-1): ((56,179,234),(67,190,245),0,True,2),
    (56, 1): ((56,179,234),(22,56,47),0,False,2),
    (82,-1): ((82,220,260),(46,79,126),7,False,0),
    (82, 1): ((82,260,171),(50,84,31),2,True,1),
}


def piercing(edge,face):
    i,j = edge
    a,b,c = face
    v,u,w,r = sub(i,j),sub(b,a),sub(c,a),sub(i,a)
    n = cross(u,w)
    det,along = dot(v,n),dot(r,n)
    x,y = dot(v,cross(r,w)),dot(v,cross(u,r))
    vals = [along,det-along,x,y,det-x-y]
    return max(min(a.lo for a in vals),-max(a.hi for a in vals))


def replay(path,den):
    data = json.loads(path.read_text())
    pts,_ = checked(data)
    # Widen the positions of the retained representatives by 1/den per coordinate.
    eps = (Q+den-1)//den
    root = proof.rat(2).root()
    _,move = proof.step(((proof.one+root)*(proof.rat(10)+root).inv()).root())
    def point(label):
        t,i = label
        return tuple(proof.I(a.lo-eps,a.hi+eps) for a in move(pts[t],i))
    selected = set(data['extra'])
    holes = {v for v in boundary.keys()-selected
             if {previous[v],boundary[v][0]}<=selected}
    assert holes=={56,69,81,82,94,141}
    assert {v for v in holes if len(fans[v])==3}=={56,69,81,82}
    for v in [56,69,81,82]:
        t = fans[v][-1]
        assert t not in pts and len(rows[t])==3
        a = list(map(point,rows[t]))
        d = proof.norm2(sub(a[1],a[2]))
        if v in (69,81):
            assert d.lo>3*Q
            tips = [move(pts[t],j) for t,j in rows[t][1:]]
            dist = proof.norm2(sub(*tips)).root()
            budget = {69:109,81:121}[v]
            assert dist.lo>(proof.rat(3).root()+proof.rat(2*budget,1000)).hi
            print(v,'at least one apex must move more than',budget,'/1000')
            continue
        for sign in (-1,1):
            new,old,k,rev,j = witnesses[v,sign]
            new,old = [tuple((i,0) for i in face) for face in (new,old)]
            assert new in faces and old in faces and (t,0) in new
            assert all(i in pts for i,_ in old)
            # Both old spokes have exact unit length in a proposed refit.
            # Where possible intersect the chord and dot-product bounds.
            u,w = sub(a[1],a[0]),sub(a[2],a[0])
            four = proof.rat(4)
            d0 = proof.rat(2)*(proof.one-dot(u,w))
            d2 = proof.I(max(d.lo,d0.lo),min(d.hi,d0.hi))
            kappa = (four-d2).inv()
            area2 = d2*(proof.one-d2*proof.rat(1,4))
            arm = ((proof.one-kappa)*area2.inv()).root()*proof.rat(sign)
            m = proof.add(a[0],proof.add(proof.scale(proof.add(u,w),kappa),
                                        proof.scale(cross(u,w),arm)))
            X = [m if label==(t,0) else point(label) for label in new]
            Y = list(map(point,shifted(old,k)))
            if rev:
                X,Y = Y,X
            margin = piercing([X[j],X[j-1]],Y)
            assert margin>0
            print(v,sign,'piercing determinants at least',margin*1000//Q,'/1000')


if __name__=='__main__':
    replay(here/'long_six.json',1000)

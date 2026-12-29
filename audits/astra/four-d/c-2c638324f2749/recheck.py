"""Alternate arithmetic for temporary copies of the fan certificates.
Usage: python recheck.py /path/to/screw/{paired,twopins,eleven,cycle}.cpp
The geometric search predicates and subdivision choices are the authors'.
"""
import subprocess,sys,tempfile
from pathlib import Path
def replace(s,begin,end,code):
    i=s.index(begin)
    return s[:i]+code+'\n'+s[s.index(end,i+len(begin)):]
for file in map(Path,sys.argv[1:]):
    assert file.stem in ('paired','twopins','eleven','cycle')
    h=(file.parent/'wheel_interval.h').read_text()
    h=replace(h,'constexpr L Q =','struct I','constexpr L Q = 2000000000000LL;')
    # Directed division in place of the symmetric +/-1. Integer Newton root.
    h=replace(h,'I operator*(I','using V =',r"""
L fl(W n, W d) {
    assert(d>0);
    W t=n/d-(n%d<0);
    assert(t>-(W(1)<<62) && t<(W(1)<<62));
    return L(t);
}
I operator*(I x,I y) {
    W a=W(x.lo)*y.lo,b=W(x.lo)*y.hi,c=W(x.hi)*y.lo,d=W(x.hi)*y.hi;
    return {fl(min(min(a,b),min(c,d)),Q),-fl(-max(max(a,b),max(c,d)),Q)};
}
I inv(I a) {
    assert(a.lo>0||a.hi<0);
    if(a.hi<0)return -inv(-a);
    return {fl(W(Q)*Q,a.hi),-fl(-W(Q)*Q,a.lo)};
}
L floorroot(L k) {
    if(k<=0)return 0;
    W n=W(Q)*k,t=W(1)<<((128-__builtin_clzll(k)-__builtin_clzll(Q)+1)/2);
    for(;;){
        W v=(t+n/t)/2;
        if(v>=t)break;
        t=v;
    }
    assert(t*t<=n && (t+1)*(t+1)>n);
    return L(t);
}
I root(I x){
    assert(x.hi>=0);
    L h=floorroot(x.hi);
    return {floorroot(x.lo),h+(W(h)*h<W(Q)*x.hi)};
}
""")
    h=h[:h.index('I det(Row')]+r"""
// Independent column expansion with a 2x2 minor in each of two row pairs.
I det(Row a,Row b,Row c,Row d) {
    auto wedge=[](Row v,Row w,int i,int j){
        auto elem=[](Row x,int k){return k==3?x.b:x.g[k];};
        return elem(v,i)*elem(w,j)-elem(v,j)*elem(w,i);
    };
    I t=zero;
    for(int i=0;i<4;++i)for(int j=i+1;j<4;++j){
        int k=0,l=3;
        while(k==i||k==j)++k;
        while(l==i||l==j)--l;
        I f=wedge(a,b,i,j)*wedge(c,d,k,l);
        t=t+((i+j)%2 ? f : -f);
    }
    return t;
}
"""
    s=file.read_text()
    if 'bool hit(' in s:
        # Cramer's rule with unknowns segment parameter and two triangle coordinates.
        s=replace(s,'bool hit(', '\n}',r"""bool hit(V D,V E,V A,V B,V C){
    auto volume=[](V a,V b,V c){return dot(a,cross(b,c));};
    V t=E-D,x=A-B,y=A-C,r=A-D;
    int o=sign(volume(t,x,y));
    return o && sign(volume(r,x,y))==o && sign(volume(E-A,x,y))==o
      && sign(volume(t,r,y))==o && sign(volume(t,x,r))==o
      && sign(volume(t,D-B,D-C))==o;""")
    with tempfile.TemporaryDirectory() as name:
        t=Path(name)
        (t/'wheel_interval.h').write_text(h)
        (t/file.name).write_text(s)
        print(file.stem,flush=True)
        subprocess.run(['g++','-std=c++17','-O3','-fsanitize=undefined',
                        '-fno-sanitize-recover=all',str(t/file.name),'-o',str(t/'run')],check=True)
        subprocess.run([t/'run'],check=True)

"""Two accepted V examples with a small positive speed. Run in pay/.
MENU=LOSEQ ANY=1 python3 -B /path/to/tiny.py /tmp/v5"""
from pathlib import Path
from math import log,sqrt
import os,sys,tempfile,json,subprocess
import numpy as np
from formula import term
sys.path.insert(0,os.getcwd())
import three_rows as r

assert r.ANY and r.MENU=='LOSEQ'
c=np.array(json.loads(Path('rows.json').read_text())['c'])
rho=(3-sqrt(5))/2
points=[
    [-1.5959675575131869, 6.20611938256044e-11, -0.2002735817891419, 2.5131387304358424e-10, -21.157563580171775, -8.252336002608377, -8.780388248262813, 2.198570677887095, -2.306524032972385, 1.3997390052956522, -7.249896062643121, 1.9365041764695583, -11.92574444974188, -1.0, 4.0],
    [-1.145458679184194, -1.2401390575476461e-10, -0.10209719866456357, 2.1095720088233073e-10, -21.95908359056858, 0.11097023827394814, -3.358762191871815, 1.8484814762384847, -2.605864395548087, -3.1055920144728217, -3.8010884973353942, -9.614228050687222, -0.41739129650861173, -1.0, 4.0]
]
for i,x in enumerate(points,1):
    # The freely chosen velocity has components (x[3],-exp(x[4]),x[1]).
    g0=np.linalg.norm([x[3],np.exp(x[4]),x[1]])
    for target in (g0,0.999999e-9,1.000001e-9):
        X=np.array([x])
        X[0,[1,3]]*=target/g0
        X[0,4]+=log(target/g0)
        ok,t,theta,g=r.vstar(X)
        assert ok[0]
        R,V,U=r.seven(X,5,full=True)
        N=np.cross(R,np.roll(R,-1,axis=1))/sqrt(.75)
        minlift=min(np.min((N*v).sum(axis=2)/np.linalg.norm(v,axis=2))
                    for v in (V,np.roll(V,-1,axis=1),U[:,None]))
        assert minlift>1e-5
        g=g[0]
        assert abs(min(g)-target)<1e-20
        sample=r.val('V',np.column_stack([X,[.25]]),c)[0]
        direct=0
        lines=[]
        for j,(kind,p) in enumerate(((1,1),(2,1-2*rho),(1,1))):
            T,F,G=map(float,(t[0,j],theta[0,j],g[j]))
            K,features=term(T,F,G)
            a=(kind-1)*177
            pay=K-1+p+np.dot(features,c[a:a+177])
            direct+=min(pay,pay*min(1,G)**.25)
            lines.append(f'{kind} {T:.17g} {F:.17g} {G:.17g}')
        with tempfile.TemporaryDirectory() as d:
            path=Path(d)/'points'
            path.write_text('\n'.join(lines)+'\n')
            out=subprocess.check_output([sys.argv[1],'rule','.25','0','0',str(path)],
                                        env=dict(os.environ,RULE='../../sheets/row_V.rule'))
            cpp=sum(map(float,out.split()))
        j=g.argmin()
        print('%d g=%.12g a=%.8g search=%+.10f formula=%+.10f cpp=%+.10f minlift=%.6g'%
              (i,g[j],abs(t[0,j])/g[j],sample,direct,cpp,minlift))
        assert -3e-8<cpp-direct<=3e-11
        if target>=1e-9:assert abs(sample-direct)<1e-10
        elif i==1:assert sample<0<direct
        else:assert sample>direct+.7

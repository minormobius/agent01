"""Run the original ordinary upper search on its four challenged rows."""
from math import atan2, sqrt
from pathlib import Path
import os
import subprocess
import sys
from tempfile import TemporaryDirectory

lab = Path(sys.argv[1]).resolve()
examples = (lab/'sheets/corner_check.txt').read_text().splitlines()


def query(t):
    def face(x,y):
        return atan2(y-x/2,sqrt(max(.75-x*x-y*y+x*y,0)))
    folds = [face(x,t[i-1])+face(x,t[(i+1)%7]) for i,x in enumerate(t)]
    return ' '.join(map(str,t+folds))


ids = [213,215,222,527]
data = [list(map(float,examples[i-1].split())) for i in ids]
queries = '\n'.join(query(row[1:]) for row in data)+'\n'
with TemporaryDirectory() as folder:
    exe = Path(folder)/'search'
    subprocess.run(['g++','-O3','-march=native','-fopenmp','-o',exe,lab/'corner_true.cpp'],check=True)
    out = subprocess.check_output([exe,'80','v'],text=True,input=queries,
              env=dict(os.environ,RULE=str(lab/'sheets/corner_box.rule'),OMP_NUM_THREADS='1'))

for i,row,output in zip(ids,data,out.splitlines(),strict=True):
    score,*markers = map(float,output.split())
    wrong = [(j,row[j+1],-2-m) for j,m in enumerate(markers)
             if -3<=m<=-1 and (-2-m)*row[j+1]<0]
    print('line',i,'archived',row[0],'rerun',score,'conflicts (ray,height,ratio)',wrong)
    assert len(markers)==7 and wrong and abs(score-row[0])<1e-7

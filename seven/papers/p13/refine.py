"""Refine a local search output onto the length and tangent equations."""
import numpy as np, json,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'p3'))
from disk import disk
Q=10**220

def grid(a):
 return np.array([[round(y*Q) for y in row] for row in a],dtype=object)
def fix(source,target):
 z=np.load(source)
 x,v=z['x'],z['u']
 n=next(i for i in range(3,7) if disk(i)[0]==len(x))
 t=disk(n)[1]
 a,b=np.asarray(sorted({tuple(sorted((i,j))) for i,j,k in t for i,j in [(i,j),(j,k),(k,i)]})).T
 i=np.arange(len(a))
 M=np.zeros((len(a),len(x),3))
 M[i,b]=x[b]-x[a];M[i,a]=-M[i,b];M=M.reshape(len(a),-1)
 B=M.T@np.linalg.inv(M@M.T)
 scale=np.repeat(np.linalg.norm(v,axis=1),3)
 x,v=grid(x),grid(v)
 for velocity in [False,True]:
  if velocity:
   row=np.linalg.norm(M*scale,axis=1)
   B=scale[:,None]*np.linalg.pinv((M*scale)/row[:,None])/row
  for iteration in range(75):
   e=x[b]-x[a]
   residual=(e*(v[b]-v[a])).sum(axis=1) if velocity else (((e*e).sum(axis=1)-Q*Q)//2)
   mag=int(max(abs(residual))).bit_length()
   if mag<800:break
   shift=max(mag-450,0)
   d=(B@(residual>>shift).astype(float)).reshape(-1,3)
   correction=np.array([[(int(round(z))<<shift)//Q for z in row] for row in d],dtype=object)
   if velocity:v-=correction
   else:x-=correction
  assert mag<800
  print('iterate',velocity,iteration,mag)
 Path(target).write_text(json.dumps(dict(Q=Q,X=x.tolist(),V=v.tolist(),T=t),separators=(',',':'))+'\n')
if __name__=='__main__':fix(*sys.argv[1:])

from plyfile import PlyData
import numpy as np,json,gzip
from pathlib import Path
import hashlib,urllib.request
Path('cache').mkdir(exist_ok=True)
for name,digest in [
 ('41069025_3dod_annotation.json','81c1d889b1d5c8a7267c4d5b2672946118cb754c94ba9dff4ffbd38827b66864'),
 ('41069025_3dod_mesh.ply','f7c61fd260213bf72d111dc1bb6a7a1f9ac9694e908c132ecc76aa6df1382bf0')]:
 file=Path('cache')/name
 if not file.is_file():
  urllib.request.urlretrieve('https://docs-assets.developer.apple.com/ml-research/datasets/arkitscenes/v1/raw/Validation/41069025/'+name,file)
 if hashlib.sha256(file.read_bytes()).hexdigest()!=digest:raise ValueError('Unexpected checksum for '+name)
a=json.load(open('cache/41069025_3dod_annotation.json'))
b=a['data'][0]['segments']['obbAligned']['normalizedAxes']
M=np.array(b).reshape(3,3)
M[:2,:]*=-1
def conv(p):return np.array(p)@M.T+[0,0,.90]
def info():
 objs=[]
 for i,v in enumerate(a['data']):
  b=v['segments']['obbAligned']
  pos=conv(b['centroid']); rot=np.array(b['normalizedAxes']).reshape(3,3)@M.T
  deg=np.rad2deg(np.arctan2(rot[0,1],rot[0,0]))%180
  xy=np.array(b['axesLengths'])
  if abs(deg-90)<45:xy=xy[[1,0,2]];deg-=90
  if deg>90:deg-=180
  print(i,v['label'],pos.round(2),xy.round(3),round(deg,2),(pos-xy/2).round(3),(pos+xy/2).round(3))
  objs.append(dict(id=i,label=v['label'],c=pos.tolist(),d=xy.tolist(),angle=deg))
 return objs
def raw():
 m=PlyData.read('cache/41069025_3dod_mesh.ply')
 d=m['vertex'].data
 coords=conv(np.stack([d[c] for c in 'xyz'],1))
 color=np.stack([d[c] for c in ['red','green','blue']],1)
 return coords,color


out=Path(__file__).resolve().parents[2]/'apartment/assets'
boxes=info()
for b in boxes:
 b['c']=np.around([1.2-b['c'][0],1.79-b['c'][1],b['c'][2]],4).tolist()
 b['d']=np.around(b['d'],4).tolist()
 b['angle']=round(b['angle'],3)
print(*[(b['id'],b['c']) for b in boxes])
out.joinpath('objects.json').write_text(json.dumps(boxes,indent=1))
x,c=raw();x[:,:2]=[1.2,1.79]-x[:,:2]
keep= (x[:,0]>-.08)&(x[:,0]<6.9)&(x[:,1]>-.10)&(x[:,1]<3.4)&(x[:,2]>-.10)&(x[:,2]<2.205)
x=x[keep];c=c[keep]
# One vertex per 14 mm cell, ordered by position.
q=np.floor((x+.2)/.014).astype(np.int64)
key=(q[:,2]*512+q[:,1])*512+q[:,0]
idx=np.unique(key,return_index=True)[1]
x=x[idx];c=c[idx]
points=np.round(x*1000).astype('<i2')
data=points.tobytes()+np.ascontiguousarray(c).tobytes()
print('scan',len(idx),len(data),c.shape)
out.joinpath('scan.bin').write_bytes(gzip.compress(data,5,mtime=0))

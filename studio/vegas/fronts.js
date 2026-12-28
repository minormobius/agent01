import * as T from './three.js'
import {point,length as L} from './ribbon.js'

// A single texture atlas for the marquee lettering on both sides of town.
export function fronts(sites,scene,rod,quad,dot){
 const canvas=document.createElement('canvas')
 canvas.width=2048;canvas.height=1024
 const g=canvas.getContext('2d'),v=[],tex=[]
 const ivory=[1.1,.86,.46],mint=[.41,1,.93],dark=[.075,.043,.113]
 const marquees=sites.filter(r=>r.source&&r.key!=='flamingo'&&Math.abs(r.x)<25)
 for(const [i,r] of marquees.entries()){
  const j=i%4,y=Math.floor(i/4)
  g.fillStyle='#1c0d24';g.fillRect(j*512,y*128,512,128)
  g.textAlign='center';g.fillStyle='#ffce91';g.shadowColor='#ff4d5a';g.shadowBlur=10
  g.font='bold 50px Georgia';g.fillText(r.name,j*512+256,y*128+61,490)
  g.font='600 21px sans-serif';g.fillStyle='#97fff5';g.fillText('E  N  T  R  A  N  C  E',j*512+256,y*128+105)
  g.shadowBlur=0
  for(const lap of [0,L]){
   const P=(a,h,x=26)=>point(lap+r.s-a*Math.sign(r.x),Math.sign(r.x)*x,h+2.07)
   const corners=[P(-4,5.4),P(4,5.4),P(4,3.4),P(-4,3.4)]
   for(const k of [0,1,2,0,2,3]){
    v.push(...corners[k])
    tex.push((j+([0,3].includes(k)?.005:.995))/4,1-(y+(k<2?.01:.99))/8)
   }
   quad(P(-4,0,27),P(4,0,27),P(4,3.44,27),P(-4,3.44,27),dark)
   quad(P(-4,3.39,23),P(4,3.39,23),P(4,3.39,27),P(-4,3.39,27),dark)
   for(let a=-4;a<=4;a++){
    rod(P(a,0,26.91),P(a,3.4,26.91),.035,ivory)
    if(Math.abs(a)===4)rod(P(a,0,23),P(a,3.4,23),.15,mint)
   }
   for(let a=-4;a<=4;a+=.38)dot(P(a,3.4,23),ivory,.72)
   for(const h of [3.4,5.4])rod(P(-4,h),P(4,h),.047,mint)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
 const map=new T.CanvasTexture(canvas)
 map.anisotropy=4
 scene.add(new T.Mesh(geo,new T.MeshBasicMaterial({map,side:T.DoubleSide})))
}

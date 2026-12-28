import * as T from './three.js'
import {point,roadFrame} from './ribbon.js'
const V=T.Vector3
const aqua=[.08,1.32,1.52],white=[1.5,1.4,1.5],gold=[1.45,.73,.09],pink=[1.6,.09,.4],ink=[.025,.013,.045]
const pos=(x,s,h=0)=>point(s,x,2.145+h)
export function gates(scene,plan){
 const root=new T.Group(),solid=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 const light=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.19,depthWrite:false,blending:T.AdditiveBlending})
 scene.add(root)
 const chunks=[],rings=[]
 let xyz=[],colors=[]
 function quad(a,b,c,d,paint){
  for(const v of [a,b,c,a,c,d]){xyz.push(...v);colors.push(...paint)}
 }
 function batch(material){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const mesh=new T.Mesh(geo,material)
  root.add(mesh);xyz=[];colors=[]
  return mesh
 }
 function line(s){
  for(let j=0;j<4;j++)for(let i=-17;i<17;i++){
   const z=s+j*.53,x=10+i*.53
   quad(pos(x,z),pos(x+.53,z),pos(x+.53,z+.53),pos(x,z+.53),(i+j)%2?white:ink)
  }
 }
 line(plan.start+14)
 for(const x of [-20.2,20.2])for(let i=-4;i<11;i++){
  const s=plan.start+i*7
  const a=(u,h)=>pos(x+u,s,h)
  quad(a(-.24,0),a(.24,0),a(.24,4),a(-.24,4),i%2?pink:aqua)
  for(let k=0;k<4;k++){
   const b=(u,h)=>pos(x+u,s,h+.46*k+4)
   quad(b(-.78,0),b(0,0),b(0,.46),b(-.78,.46),k%2?ink:white)
   quad(b(0,0),b(.78,0),b(.78,.46),b(0,.46),k%2?white:ink)
  }
 }
 chunks.push({mesh:batch(solid),s:plan.start})
 function trail(path,c){
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],len=Math.hypot(b.x-a.x,b.s-a.s)
   const dx=(b.x-a.x)/len,ds=(b.s-a.s)/len
   for(let d=3;d<len;d+=10){
    const x=a.x+d*dx,s=a.s+d*ds
    if(Math.abs(x)<23||plan.id==='sky'&&path===plan.cut)continue
    const p=(f,r)=>pos(x+f*dx+r*ds,s+f*ds-r*dx,.02)
    for(const side of [-1,1])quad(p(0,side),p(.76,0),p(1.3,0),p(.54,side),c)
   }
  }
 }
 trail(plan.route,aqua);trail(plan.cut,gold)
 if(xyz.length)chunks.push({mesh:batch(solid),s:plan.start+535})
 for(const g of plan.gates){
  const finish=g===plan.gates.at(-1),c=finish?pink:gold
  const p=(t,r,h=0)=>pos(g.x+r*Math.sin(t),g.s+r*Math.cos(t),h)
  for(let i=0;i<96;i++){
   const t=i*Math.PI/48,u=(i+1)*Math.PI/48
   quad(p(t,g.r),p(u,g.r),p(u,g.r-.82),p(t,g.r-.82),finish?(i%2?white:ink):c)
   if(i%2)quad(p(t,g.r-1.4),p(u,g.r-1.4),p(u,g.r-1.65),p(t,g.r-1.65),white)
   if(i%12===0){
    const d=.23/g.r,h=finish?12:7
    quad(p(t-d,g.r),p(t+d,g.r),p(t+d,g.r,h),p(t-d,g.r,h),c)
   }
  }
  const ring=batch(solid)
  for(let i=0;i<64;i++){
   const t=i*Math.PI/32,u=(i+1)*Math.PI/32
   quad(p(t,g.r),p(u,g.r),p(u,g.r,2.7),p(t,g.r,2.7),c)
   quad(p(t,3),p(u,3),p(u,3,plan.id==='sky'?185:70),p(t,3,plan.id==='sky'?185:70),c)
  }
  const beam=batch(light)
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=160
  const ctx=canvas.getContext('2d')
  ctx.fillStyle=finish?'#ff629d':'#ffcf54'
  ctx.beginPath();ctx.roundRect(4,4,504,120,29);ctx.fill()
  ctx.beginPath();ctx.moveTo(218,118);ctx.lineTo(256,158);ctx.lineTo(294,118);ctx.fill()
  ctx.textAlign='center';ctx.font='italic 950 86px Inter, sans-serif';ctx.fillStyle='#130b20'
  ctx.fillText(finish?'FINISH':'GATE  '+String(g.i+1).padStart(2,'0'),256,96,455)
  const label=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(canvas),depthWrite:false}))
  label.position.set(...pos(g.x,g.s,9))
  label.scale.set(19,5.94,1);root.add(label)
  rings.push({ring,label,beam,g})
 }
 return {
  draw(race){
   const car=race.you.car
   for(const {mesh,s} of chunks)mesh.visible=Math.abs(s-car.s)<710
   for(const {ring,label,beam,g} of rings){
    const d=Math.hypot(g.s-car.s,g.x-car.x)
    label.visible=ring.visible=beam.visible=race.you.next===g.i&&d<850
    if(!label.visible)continue
    const w=Math.min(82,Math.max(7,d*.19))
    label.scale.set(w,w*.3125,1)
    label.position.set(...pos(g.x,g.s,Math.max(5.5,w*.61,car.h*.94+10)))
   }
  },
  dispose(){
   scene.remove(root)
   for(const m of root.children){
    if(m.isSprite){m.material.map.dispose();m.material.dispose()}
    else m.geometry.dispose()
   }
   solid.dispose();light.dispose()
  }
 }
}

const wide=()=>matchMedia('(min-width:820px) and (min-aspect-ratio:5/4), (min-width:535px) and (max-height:510px)').matches
export function gridView(camera,race,reduce,clock){
 const split=wide(),portrait=camera.aspect<.86
 const t=race.phase==='invite'?1:Math.max(0,Math.min(1,-race.time/3))
 const k=t*t*(3-2*t),c=race.you.car
 if(split)camera.setViewOffset(innerWidth,innerHeight,Math.min(224,innerWidth*.21)*k,0,innerWidth,innerHeight)
 else if(camera.view?.enabled)camera.clearViewOffset()
 const x=c.x*(1-k)+11*k,frame=roadFrame(c.s,x)
 const p=new V(...point(c.s,x,2.1)),f=new V(...frame.forward),u=new V(...frame.up),r=new V(...frame.right)
 const sway=reduce?0:Math.sin(clock*.45)*1.32
 camera.up.copy(u)
 camera.position.copy(p).addScaledVector(f,-(portrait?5.91:7.06)-k*(portrait?10.1:9.5))
  .addScaledVector(u,(portrait?2.85:1.97)+k*4.1).addScaledVector(r,(sway+(portrait?1.9:5.9))*k)
 camera.lookAt(p.addScaledVector(f,.8+3*k).addScaledVector(u,(portrait?1.27:.805)-k*(split?.15:4.76)))
 camera.fov=portrait?85:55+(split?4:17)*k
 return 0
}

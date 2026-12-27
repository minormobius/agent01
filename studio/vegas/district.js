import * as T from './three.js'
import {locate,shapes} from './shapes.js'
import {length as L,wrap} from './ribbon.js'

const steel=0x6d667f,black=0x181528,brass=0xc38256,cream=0xffdeb1
const teal=[.19,1.28,1.61],pink=[1.5,.15,.44],gold=[1.34,.91,.32]
function shelter(){
 const g=shapes(),{box,rod}=g
 box(0,2.86,0,5.3,.19,1.86,black)
 box(0,2.84,-.94,5.17,.057,.049,teal)
 box(0,1.54,.77,4.84,2.16,.048,0x253252)
 for(let j=-6;j<=6;j++)box(j*.36,1.39,.733,.014,1.89,.03,steel)
 for(const k of [-1,1]){
  box(k*2.39,1.45,.611,.138,2.89,.18,brass)
  box(k*2.39,1.45,-.584,.088,2.89,.09,steel)
  box(k*1.36,.25,.19,.13,.5,.41,black)
  rod([k*2.39,2.4,.58],[k*2.39,2.8,-.7],.043,steel)
  box(k*1.68,2.74,0,1.37,.032,.14,cream)
 }
 for(let j=0;j<5;j++)box(0,.534,.465-.129*j,3.68,.067,.096,brass)
 for(let j=0;j<3;j++)box(0,.74+.115*j,.528,3.68,.08,.052,brass)
 box(.05,2.42,.595,3.94,.23,.1,black)
 for(let j=0;j<32;j++)if(j%4!==1)box(-1.77+j*.11,2.42,.53,.073,.053,.02,gold)
 return g
}
function planter(){
 const g=shapes(),{box,rod,tri}=g
 box(0,.28,0,2.43,.56,1.08,0x6b5868)
 box(0,.56,0,2.59,.13,1.17,0xc38b77)
 box(0,.45,0,2.5,.047,1.14,pink)
 box(0,.63,0,2.36,.045,1,black)
 for(let j=-1;j<=1;j++)for(let i=0;i<17;i++){
  const a=i*2.4,b=.22+.35*Math.sin(3*i)**2,x=.75*j
  const y=1.61-b*1.4
  tri([x-.114,.62,-.1],[x+.12,.62,.12],[x+b*Math.cos(a),y,b*Math.sin(a)],i%2?0x227970:0x49a073)
  if(i%6===0)rod([x,.62,0],[x+b*Math.cos(a),y+.1,b*Math.sin(a)],.035,0xcc3c65,.012,4)
 }
 return g
}
function kerb(){
 const g=shapes(),{box,rod}=g
 rod([0,0,0],[0,.93,0],.3,black,.33,12)
 for(let i=0;i<12;i++){
  const x=Math.cos(i*Math.PI/6)*.301,z=Math.sin(i*Math.PI/6)*.301
  rod([x,.06,z],[x,.91,z],.025,steel,.021,4)
 }
 rod([0,.87,0],[0,.941,0],.344,brass,.344,12)
 rod([0,.945,0],[0,.956,0],.223,black)
 for(const z of [-1.3,1.3]){
  rod([0,0,z],[0,.8,z],.11,steel,.09)
  box(0,.74,z,.194,.073,.194,gold)
 }
 return g
}
function hydrant(){
 const g=shapes(),{rod,oval}=g
 rod([0,0,0],[0,.67,0],.143,0xcf3137)
 rod([0,.61,0],[0,.674,0],.168,0xef6741)
 oval(0,.68,0,.15,.114,.15,0xcc3727)
 rod([-.23,.42,0],[.23,.42,0],.081,brass)
 return g
}
function signal(){
 const g=shapes(),{box,rod}=g
 rod([0,0,0],[0,8,0],.157,steel,.097)
 rod([0,7.63,0],[-14.84,7.63,0],.114,steel,.081)
 rod([0,6.2,0],[-5,7.62,0],.07,steel)
 box(0,1.19,.18,.22,.39,.15,0xf39937)
 for(const x of [-3.2,-8.7,-14.41]){
  box(x,6.67,0,.61,1.95,.18,black)
  box(x,6.74,.103,.514,1.57,.112,0xc2762f)
  for(let j=0;j<3;j++){
   const y=7.23-j*.5
   box(x,y+.214,.268,.424,.041,.28,black)
   rod([x,y,.152],[x,y,.23],.185,black,.185,10)
   rod([x,y,.232],[x,y,.245],.151,j===2?[.08,1.6,1.02]:j?0x442619:0x541326,.15,10)
  }
 }
 return g
}
function kiosk(){
 const g=shapes(),{box}=g
 box(0,.1,0,1.68,.22,.84,steel)
 box(0,1.58,0,1.48,2.87,.39,black)
 for(const k of [-1,1])box(.736*k,1.58,0,.039,2.79,.397,pink)
 box(0,3,0,1.51,.048,.42,gold)
 return g
}

// A single atlas keeps each street blade legible in both directions without
// making an additional material and draw call per intersection.
function signs(scene,plates){
 const c=document.createElement('canvas')
 c.width=2048;c.height=2048
 const g=c.getContext('2d'),uv=[],vertices=[]
 const labels=[...new Set(plates.map(p=>p.label))]
 for(const [i,label] of labels.entries()){
  g.save()
  g.translate((i%4)*512,Math.floor(i/4)*96)
  g.fillStyle='#064555';g.fillRect(0,0,512,96)
  g.strokeStyle='#c9fff6';g.lineWidth=3;g.strokeRect(6,6,500,84)
  g.fillStyle='#fffce7';g.textAlign='center'
  g.font='bold 53px sans-serif'
  g.fillText(label,256,67,466)
  g.restore()
 }
 const adverts=[['NEON','NIGHTS','#f72570'],['SKY','TOURS','#08aaf2'],['ACES','CLUB','#ff8439'],['LIVE','JAZZ','#a349eb']]
 for(const [i,[a,b,hue]] of adverts.entries()){
  g.save();g.translate(i*256,1536)
  const fill=g.createLinearGradient(0,0,0,512)
  fill.addColorStop(0,'#151431');fill.addColorStop(.64,hue);fill.addColorStop(1,'#141032')
  g.fillStyle=fill;g.fillRect(0,0,256,512)
  g.strokeStyle='#fff0bc';g.lineWidth=3;g.strokeRect(9,9,238,494)
  g.fillStyle='#ffedcb';g.textAlign='center';g.font='bold 17px sans-serif';g.fillText('L A S   V E G A S',128,53)
  for(let n=0;n<9;n++){
   g.beginPath();g.ellipse(128,179,42+n*6,81,.48*n,0,Math.PI*2);g.stroke()
  }
  g.font='italic bold 66px sans-serif';g.fillText(a,123,335,206);g.fillText(b,122,401,201)
  g.font='bold 19px sans-serif';g.fillText('★   TONIGHT   ★',128,469)
  g.restore()
 }
 const obj=new T.Object3D()
 for(const base of [0,L])for(const {s,x,a,label,poster} of plates){
  locate(obj,s+base,x,0,a,0,0,true).updateMatrix()
  const i=labels.indexOf(label),ad=poster!=null
  const u=ad?poster*256:(i%4)*512,v=ad?1536:Math.floor(i/4)*96
  for(const side of [-1,1])for(const [k,j] of [[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]]){
   const p=ad?new T.Vector3(side*(k-.5)*1.34,2.899-j*2.68,.206*side):
    new T.Vector3(-5.95+side*(k-.5)*4.52,7.84-j*.861,.17*side)
   vertices.push(...p.applyMatrix4(obj.matrix).toArray())
   uv.push((u+2+k*(ad?252:508))/2048,1-(v+2+j*(ad?508:92))/2048)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const map=new T.CanvasTexture(c);map.anisotropy=4
 scene.add(new T.Mesh(geo,new T.MeshBasicMaterial({map,side:T.DoubleSide})))
}

export function district(scene,streets){
 const plates=[],groups=[shelter,planter,kerb,hydrant,kiosk,signal].map(make=>{
  const mesh=make().mesh(),batch=new T.InstancedMesh(mesh.geometry,mesh.material,80)
  batch.frustumCulled=false;scene.add(batch)
  return {batch,items:[]}
 })
 const dummy=new T.Object3D()
 function place(kind,s,x,a){
  const item={s,x,a}
  item.matrices=[0,L].map(base=>{
   locate(dummy,s+base,x,0,a,0,0,true).updateMatrix()
   return dummy.matrix.clone()
  })
  groups[kind].items.push(item)
  return item
 }
 for(const side of [-1,1]){
  let last=-100
  for(let s=12;s<L-12;s++){
   const path=streets.road(s,side*24)
   if(!path||path.d<7||path.name==='Side street'||s-last<46)continue
   last=s
   const z=s-(side===1?4:-path.d-4)
   plates.push({...place(5,z,21.61*side,side===1?0:Math.PI),label:path.name})
  }
  for(let j=0;j<400;j++){
   const s=8+j*19.73+(side>0?0:8.5),kind=[1,4,3,1,2,0,4,1,2][j%9]
   const x=side*(kind===3?21.36:26.55)
   if(s>L-4||streets.road(s,x,3)||streets.solid(s,x)||streets.obstacle(s,x,1.32))continue
   const item=place(kind,s,x,kind===4?side*-.52:-side*Math.PI/2)
   if(kind===4)plates.push({...item,label:'',poster:j%4})
  }
 }
 let n=0
 for(const {d,w} of streets.paths){
  for(let i=2;i<w.length;i+=2){
   const dx=w[i]-w[i-2],ds=w[i+1]-w[i-1],len=Math.hypot(dx,ds)
   for(let j=9;j<len-4;j+=37){
    const edge=(d/2+1.14)*(n++%2?1:-1)
    const s=w[i-1]+(ds*j-dx*edge)/len,x=w[i-2]+(dx*j+ds*edge)/len
    if(Math.abs(x)<34||streets.road(s,x,.72)||streets.solid(s,x)||streets.obstacle(s,x,1.3))continue
    place(n%3===0?3:2,s,x,Math.atan2(dx,ds))
   }
  }
 }
 signs(scene,plates)
 return at=>{
  for(const {batch,items} of groups){
   batch.count=0
   if(!at||(at.h||at.eye||0)>230)continue
   for(const item of items){
    if(Math.abs(item.x-at.x)>275)continue
    const lap=Math.round((at.s-item.s)/L)
    if(Math.abs(item.s+lap*L-at.s)>275)continue
    batch.setMatrixAt(batch.count++,item.matrices[lap&1])
    if(batch.count===batch.instanceMatrix.count)break
   }
   batch.instanceMatrix.needsUpdate=true
  }
 }
}

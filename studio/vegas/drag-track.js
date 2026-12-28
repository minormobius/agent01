import * as T from './three.js'
import {point,roadFrame,length as L} from './ribbon.js'
import {stripe,mint} from './drag-engine.js'
const white=[1.5,1.25,1],orange=[1.5,.46,.04],pink=[1.4,.054,.38],black=[.014,.013,.037],steel=[.21,.205,.32]
const V=T.Vector3,mid=9.4

function banner(text){
 const c=document.createElement('canvas');c.width=1536;c.height=192
 const g=c.getContext('2d'),grad=g.createLinearGradient(0,0,c.width,0)
 grad.addColorStop(0,'#46ffff');grad.addColorStop(.5,'#fff9f9');grad.addColorStop(1,'#ff4f99')
 g.fillStyle='#0b0719';g.fillRect(0,0,c.width,c.height)
 g.fillStyle=grad
 for(const y of [6,180])g.fillRect(0,y,c.width,5)
 for(const d of [0,1])for(let j=0;j<4;j++)for(let i=0;i<5;i++){
  if((i+j)%2===0)g.fillRect(18+1320*d+36*i,24+36*j,36,36)
 }
 g.textAlign='center';g.textBaseline='middle';g.font='italic 950 130px Inter, sans-serif'
 g.fillText(text,768,101,1060)
 const map=new T.CanvasTexture(c)
 map.anisotropy=4
 return map
}
export function track(scene,race){
 const root=new T.Group(),material=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 const sections=[]
 scene.add(root)
 const coords=[],tints=[]
 function quad(p,q,r,s,ink){
  for(const v of [p,q,r,p,r,s]){coords.push(...v);tints.push(...ink)}
 }
 function part(begin,end=begin){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(tints,3))
  const mesh=new T.Mesh(geo,material)
  root.add(mesh);sections.push({mesh,begin,end})
  coords.length=tints.length=0
 }
 const P=(s,x,h=0)=>point(s,x,2.14+h)
 function lane(a,b,x,y,color){
  quad(P(a,x),P(b,x),P(b,y),P(a,y),color)
 }
 function wall(a,b,x,h,k,color){
  quad(P(a,x,h),P(b,x,h),P(b,x,k),P(a,x,k),color)
 }
 function gate(s,name){
  for(const d of [-1,1]){
   const color=d===1?pink:mint
   for(const t of [-.36,.36]){
    const x=mid+d*7.65+t
    wall(s-.43,s+.43,x,0,6.82,steel)
    wall(s-.46,s+.46,x,.48,5.58,color)
   }
   const x=mid+d*7.65
   const face=(a,b,u,v,c)=>quad(P(s-.51,a,u),P(s-.51,b,u),P(s-.51,b,v),P(s-.51,a,v),c)
   face(x-.36,x+.36,0,6.81,black)
   face(x-.08,x+.08,.37,5.75,color)
   for(let i=0;i<11;i++)face(x-.31,x+.31,.28+i*.5,.34+i*.5,white)
  }
  quad(P(s-.35,1.35,4.85),P(s-.35,17.45,4.85),P(s+.35,17.45,4.85),P(s+.35,1.35,4.85),steel)
  part(s)
  const mat=new T.MeshBasicMaterial({map:banner(name),side:T.DoubleSide})
  const mesh=new T.Mesh(new T.PlaneGeometry(16.1,2.01),mat)
  const b=roadFrame(s,mid)
  mesh.position.set(...P(s-.52,mid,5.85))
  mesh.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new V(...b.right),new V(...b.up),new V(...b.forward).negate()))
  root.add(mesh);sections.push({mesh,begin:s,end:s})
 }
 const {start,finish}=race
 gate(start+14,'MIDNIGHT   DRAG')
 if(finish-start>L)gate(start+L,'LAP   02')
 gate(finish,'F I N I S H')
 // Chunk by road distance. After one unwrapped turn the car is on the
 // opposite face. The start arch must not reappear on the final approach.
 for(let a=start-14;a<finish+35;a+=200){
  for(let j=0;j<40;j++){
   const s=a+j*5
   for(const d of [-1,1]){
    const x=mid+7.53*d,c=d<0?mint:pink
    wall(s,s+5,x,0,.63,black)
    wall(s,s+5,x,.55,.64,c)
    wall(s,s+5,x,.09,.16,j%3===0?white:steel)
    lane(s,s+5,x-.14,x+.14,c)
    if(j%3===0){
     const h=s<start+50?3.3:1.61
     wall(s,s+.14,x-.08*d,.63,h,c)
     quad(P(s,x-.3,.52),P(s,x+.3,.52),P(s,x+.3,h),P(s,x-.3,h),black)
     quad(P(s-.01,x-.13,.78),P(s-.01,x+.13,.78),P(s-.01,x+.13,h-.1),P(s-.01,x-.13,h-.1),c)
    }
   }
   lane(s,s+5,mid-.07,mid+.07,j%2?orange:white)
  }
  part(a,a+200)
 }
 for(const line of [start+2.4,finish]){
  for(let i=0;i<32;i++)for(let j=0;j<4;j++){
   const x=mid+(i-16)*.46,z=line+j*.46
   lane(z,z+.46,x,x+.46,(i+j)%2?white:black)
  }
  part(line)
 }
 for(const pad of race.pads){
  for(const ai of [false,true]){
   const x=stripe(ai,pad.lane),c=ai?mint:orange
   for(let i=0;i<9;i++){
    const z=pad.s-12+i*2.35
    for(const d of [-1,1]){
     const u=x+1.46*d
     quad(P(z,u,.025),P(z+1,x,.025),P(z+1.8,x,.025),P(z+.8,u,.025),i%3===2?white:c)
    }
   }
   for(const d of [-1,1])lane(pad.s-12,pad.s+10,x+d*1.55-.054,x+d*1.55+.054,c)
  }
  part(pad.s)
 }
 return {
  draw(){
   for(const {begin,end,mesh} of sections)mesh.visible=race.car.s>=begin-530&&race.car.s<end+40
  },
  dispose(){
   scene.remove(root)
   for(const {mesh} of sections){
    mesh.geometry.dispose()
    if(mesh.material!==material){mesh.material.map.dispose();mesh.material.dispose()}
   }
   material.dispose()
  }
 }
}

let wide
export function raceCamera(cam,race,t,reduce,hood){
 const {car,phase,time}=race
 wide??=matchMedia('(min-width:820px) and (min-aspect-ratio:5/4), (min-width:535px) and (max-height:510px)')
 const sidePanel=wide.matches
 const portrait=cam.aspect<.86,invite=phase==='invite',result=phase==='result'
 const intro=invite||result||time<0
 const speed=car.vs/122
 const blend=invite||result?1:Math.min(1,Math.max(0,-time/3))
 const k=blend*blend*(3-2*blend)
 // Keep both cars in view beside the invitation. Ease the focus
 // back to the player as the starter counts down.
 if(k&&sidePanel)cam.setViewOffset(innerWidth,innerHeight,Math.min(225,innerWidth*.222)*k,0,innerWidth,innerHeight)
 else if(cam.view?.enabled)cam.clearViewOffset()
 const x=car.x*(1-k)+(result?car.x:mid)*k
 const basis=roadFrame(car.s,x)
 const f=new V(...basis.forward),u=new V(...basis.up),r=new V(...basis.right)
 const p=new V(...point(car.s,x,2.07))
 const rush=reduce?0:speed
 cam.up.copy(u)
 if(hood&&!intro){
  cam.position.copy(p).addScaledVector(f,2.37).addScaledVector(u,1.04)
  cam.lookAt(cam.position.clone().add(f).addScaledVector(u,.025))
  cam.fov=portrait?96:78+rush*11
 }else{
  const side=(reduce?0:Math.sin(t*.51)*(portrait?.38:.65))+(portrait?.65:1.45)
  const distance=result?11.75:portrait?8.25+k*1.85:7.5+k*(sidePanel?1.12:3.05)
  const height=(portrait?3.25:2.27)+k*(portrait?.25:.5)
  cam.position.copy(p).addScaledVector(f,-distance).addScaledVector(u,height).addScaledVector(r,k*side)
  const aimX=-(1-k)*Math.min(.87,Math.max(0,(car.x-7.55)*.23))
  const aim=result&&sidePanel?1.22:portrait?1.24-3.18*k:sidePanel?.93-.28*k:.93-k*(innerHeight<820?3.66:2.4)
  cam.lookAt(p.clone().addScaledVector(f,1.8).addScaledVector(u,aim).addScaledVector(r,aimX))
  cam.fov=portrait?83+8*rush:54+10*rush+k*(sidePanel?7:21)
 }
 return intro?0:rush*rush*(car.boosting?.91:.45)
}

import * as T from './three.js'
import {point,length as L} from './ribbon.js'

// The same door opens onto either orientation of the boulevard.
export const threshold=3861
// Check the entire footstep across the carpet. At a low frame rate a
// sprint can clear the width of the trigger between successive draws.
export function crossedDoor(s0,x0,s1,x1){
 let first=0,last=1
 for(const [start,end,min,max] of [[s0,s1,threshold-3.4,threshold+3.4],[x0,x1,21.9,28]]){
  const d=end-start
  if(!d){if(start<min||start>max)return false;continue}
  const a=(min-start)/d,b=(max-start)/d
  first=Math.max(first,Math.min(a,b));last=Math.min(last,Math.max(a,b))
 }
 return first<=last
}
export function entrance(scene,quad,rod,dot){
 const sign=document.createElement('canvas')
 sign.width=1024;sign.height=512
 const g=sign.getContext('2d')
 g.fillStyle='#220921';g.fillRect(0,0,1024,512)
 g.textAlign='center'
 g.fillStyle='#ffd5e8'
 g.font='italic bold 142px Georgia, serif'
 g.shadowColor='#ff0073';g.shadowBlur=22
 for(let i=0;i<3;i++)g.fillText('Flamingo',512,115)
 g.shadowBlur=6;g.fillStyle='#ffe8b2'
 g.font='bold 28px sans-serif'
 g.fillText('H O T E L    ✦    C A S I N O',512,193)
 for(let i=0;i<15;i++){
  const x=i*11+24
  g.fillRect(x,177,5,14);g.fillRect(1019-x,177,5,14)
 }
 const glass=g.createLinearGradient(0,265,0,518)
 glass.addColorStop(0,'#da7f4e');glass.addColorStop(.35,'#532042')
 glass.addColorStop(.87,'#17091c');glass.addColorStop(1,'#ae3a51')
 g.strokeStyle='#f9b264';g.lineWidth=4;g.shadowBlur=0
 for(let i=0;i<10;i++){
  const x=22+98*i
  g.fillStyle=glass;g.fillRect(x,268,95,244);g.strokeRect(x,268,95,244)
  g.fillStyle='#ffd17e';g.fillRect(x+(i%2?10:80),408,6,64)
  for(let j=0;j<6;j++)g.fillRect(x+10+14*j,291,3,10+28*Math.sin(Math.PI*j/5))
  g.fillRect(x,385,95,3)
 }
 const texture=new T.CanvasTexture(sign)
 texture.anisotropy=4
 const skin=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide})
 const pink=[1.4,.13,.52],gold=[1.4,.75,.26],plum=[.22,.05,.17]
 for(const lap of [0,L]){
  const P=(u,h,x=26)=>point(lap+threshold-u,x,h+2.07)
  const plane=new T.PlaneGeometry()
  const v=[P(-9,9),P(9,9),P(-9,0),P(9,0)]
  v.forEach((a,i)=>plane.attributes.position.setXYZ(i,...a))
  scene.add(new T.Mesh(plane,skin))
  for(const s of [-1,1]){
   const u=9*s
   quad(P(u,0),P(u,9),P(u,9,42),P(u,0,42),plum)
   rod(P(u,0),P(u,9),.115,pink)
   rod(P(s*8,0,22),P(s*8,4.45,22),.27,plum)
   for(const h of [.33,3.88,4.12])rod(P(s*8,h,22),P(s*8,h+.1,22),.31,gold)
  }
  quad(P(-9,9),P(9,9),P(9,9,42),P(-9,9,42),plum)
  quad(P(-9,4.45),P(9,4.45),P(9,4.45,21.5),P(-9,4.45,21.5),plum)
  quad(P(-9,4.45,21.5),P(9,4.45,21.5),P(9,4.97,21.5),P(-9,4.97,21.5),plum)
  for(const h of [4.45,4.97,9])rod(P(-9,h,h===9?26:21.5),P(9,h,h===9?26:21.5),.063,pink)
  for(let u=-8.75;u<=8.75;u+=.5)dot(P(u,4.71,21.43),gold,.77)
  quad(P(-3,.25),P(3,.25),P(3,.25,19),P(-3,.25,19),[.52,.04,.13])
  for(const u of [-2.83,2.83])rod(P(u,.26),P(u,.26,19),.035,gold)
 }
}

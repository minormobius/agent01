// Orthographic CPU rasterizer. Per-pixel depth resolves crossing projections
// and the visible face buffer drives edge selection without hidden hits.
import {V3} from '../../fold.js'
const {sub,cross,unit}=V3
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export function project(s,view,w,h){
 const ct=Math.cos(view.theta),st=Math.sin(view.theta),cp=Math.cos(view.phi),sp=Math.sin(view.phi)
 function turn(p){
  const [x,y,z]=sub(p,s.center),f=st*x+ct*y
  return [ct*x-st*y,sp*f-cp*z,cp*f+sp*z]
 }
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
 const rotated=s.P.map(turn)
 for(const [x,y] of s.u?[...rotated,turn(s.u)]:rotated){
  left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)
 }
 const scale=view.zoom*Math.min(.89*w/(right-left+.03),.893*h/(bottom-top+.03))
 const place=([x,y,z])=>[w/2+scale*(x-(left+right)/2)+w*view.dx,h/2+scale*(y-(top+bottom)/2)+h*view.dy,scale*z]
 return {p:rotated.map(place),tip:s.u?place(turn(s.u)):null,scale}
}
function shade(s,i,a,b,c,scale,hit){
 const [x,y,z]=unit(cross(sub(b,a),sub(c,a))),sign=Math.sign(z)
 const diffuse=sign*(-.42*x-.61*y+.63*z)
 const shine=Math.max(0,sign*(-.28*x-.38*y+.88*z))**8
 const depth=clamp((a[2]+b[2]+c[2])/(3*scale),-3.5,3.5)
 const gain=.74+.33*diffuse+.048*depth
 const level=s.ring?Math.max(...s.T[i].map(j=>s.ring[j])):0
 const blue=[24,111,128],light=[81,177,177],reverse=[210,104,58]
 const t=s.mode==='sheet'?level/s.n:s.mode==='star'?i/7:i%7/7
 const copper=s.interior?!s.interior[i]:s.kind?s.kind[i]==='O':z<0
 const rgb=hit?.faces.includes(i)?[239,165,49]:copper?reverse:blue.map((x,j)=>x+(light[j]-x)*t)
 return rgb.map(k=>clamp(k*gain+shine*52+6,0,255))
}
export function draw(canvas,s,view,hit,quick=false){
 const W=canvas.clientWidth,H=canvas.clientHeight
 if(!W||!H)return
 const px=Math.min(quick?.95:Math.max(1.8,window.devicePixelRatio),Math.sqrt((quick?750000:4100000)/(W*H)))
 const w=Math.round(W*px),h=Math.round(H*px)
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const ctx=canvas.getContext('2d'),image=ctx.createImageData(w,h),out=image.data
 const zbuf=new Float32Array(w*h).fill(-Infinity),faces=new Int32Array(w*h).fill(-1)
 const {p,tip,scale}=project(s,view,w,h)
 const line=quick?.48:clamp(.44+scale/px*.007,.55,1.1)
 for(let i=0;i<s.T.length;i++){
  const [a,b,c]=s.T[i].map(v=>p[v])
  const [bx,by,bz]=sub(b,a),[cx,cy,cz]=sub(c,a)
  const det=bx*cy-by*cx
  if(Math.abs(det)<1e-7)continue
  const [red,green,blue]=shade(s,i,a,b,c,scale,hit)
  const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),x1=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],c[0])))
  const y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),y1=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],c[1])))
  const alt=Math.abs(det)/px,ha=alt/Math.hypot(cx-bx,cy-by),hb=alt/Math.hypot(cx,cy),hc=alt/Math.hypot(bx,by)
  const dx=cy/det,dy=-by/det
  for(let y=y0;y<=y1;y++){
   const xx=x0+.5-a[0],yy=y+.5-a[1]
   let B=(xx*cy-yy*cx)/det,C=(yy*bx-xx*by)/det
   for(let x=x0,k=y*w+x;x<=x1;x++,k++,B+=dx,C+=dy){
    const A=1-B-C
    if(A<0||B<0||C<0)continue
    const z=a[2]+B*bz+C*cz
    if(z<zbuf[k])continue
    faces[k]=i;zbuf[k]=z
    const q=k*4,d=Math.min(A*ha,B*hb,C*hc)
    const border=clamp((line-d)*1.5,0,.84)
    const value=(1-border)*(.96+.13*B-.05*C-.095*Math.max(0,1-d/6))
    out[q]=red*value+border*243;out[q+1]=green*value+border*236;out[q+2]=blue*value+border*210;out[q+3]=255
   }
  }
 }
 ctx.putImageData(image,0,0)
 function segment(a,b,color){
  ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineCap='round'
  ctx.lineWidth=5*px;ctx.strokeStyle='#fff7d9';ctx.stroke()
  ctx.lineWidth=2.8*px;ctx.strokeStyle=color;ctx.stroke()
  for(const d of [a,b]){
   ctx.beginPath();ctx.arc(d[0],d[1],4.5*px,0,2*Math.PI);ctx.fillStyle=color;ctx.fill()
   ctx.lineWidth=1.3*px;ctx.strokeStyle='#fff7d9';ctx.stroke()
  }
 }
 if(tip)segment(p[0],tip,'#b72b23')
 if(hit)segment(p[hit.a],p[hit.b],'#37251a')
 return {p,px,w,h,faces,scale}
}
export function pick(scene,projection,screenX,screenY){
 const {p,px,w,h,faces}=projection,x=screenX*px,y=screenY*px
 if(x<0||x>=w||y<0||y>=h)return null
 const f=faces[Math.floor(y)*w+Math.floor(x)]
 if(f<0)return null
 let hit=null,best=Infinity
 for(const edge of scene.joins[f]){
  const [x1,y1]=p[edge.a],[x2,y2]=p[edge.b],u=x2-x1,v=y2-y1
  const t=clamp(((x-x1)*u+(y-y1)*v)/(u*u+v*v||1),0,1)
  const d=(x-x1-t*u)**2+(y-y1-t*v)**2
  if(d<best){best=d;hit=edge}
 }
 return hit
}

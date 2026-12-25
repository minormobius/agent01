import {star,xyz,unit,sub,lattice,add} from './lattice.mjs'
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const ramp=[[145,96,253],[108,103,248],[69,136,250],[46,191,231],[75,240,205]]
function palette(t){
 let u=clamp(t,0,.9999)*4,i=Math.floor(u);
 return ramp[i].map((x,j)=>x+(u-i)*(ramp[i+1][j]-x))
}
function guideSites(r){
 const {word,a,b,skew}=r.par,G=lattice(word,a,b,skew,r.par.tx,r.par.ty);
 const picked=new Map();
 for(let q of r.guide){
  const p=[Math.round(3*q[0]-Math.sqrt(3)*q[1]),Math.round(2*Math.sqrt(3)*q[1]),Math.round(q[2]/Math.sqrt(2/3))]
  for(let d of G.cells[G.index(p)].S.D){let z=add(d,p);picked.set(String(z),z)}
 }
 let pts=Array.from(picked.values()),links=[],ids=new Map(pts.map((p,i)=>[String(p),i]))
 pts.forEach((p,i)=>{
  for(let d of G.cells[G.index(p)].S.D){
   let j=ids.get(String(add(p,d)))
   if(j>i)links.push([i,j])
  }
 })
 return {points:pts.map(xyz),links}
}
// Follow the actual edges of the seven-cycle surface in the lift.
// Crossing a cell boundary must not wrap the displayed path back on itself.
export function traceScene(result){
 const {par:{word,a,b,skew,tx,ty},base}=result
 const G=lattice(word,a,b,skew,tx,ty),Y=new Set(base.lockedSites)
 let p=G.cells[base.lockedSites[0]].p
 const path=[p],directions=[]
 for(let i=0;i<12;i++){
  const linked=star(G,base.x,p).filter(q=>Y.has(G.index(q)))
  const q=linked.find(v=>v[2]===p[2]+1)
  if(!q||linked.length!==2||!linked.some(v=>v[2]===p[2]-1))throw Error('Broken chain')
  let d=sub(q,p)
  if(i>=4&&String(d)!==String(directions[i-4]))throw Error('Chain changed period')
  directions.push(d);path.push(q);p=q
 }
 const raw=new Map(path.map(q=>[String(q),q]))
 for(let q of path)for(let v of star(G,base.x,q))if(!Y.has(G.index(v)))raw.set(String(v),v)
 const pts=Array.from(raw.values()),ids=new Map(pts.map((q,j)=>[String(q),j]))
 const marks=pts.map(q=>Y.has(G.index(q))?2:1),links=[]
 pts.forEach((q,i)=>{
  for(let v of star(G,base.x,q)){
   const j=ids.get(String(v))
   if(j>i)links.push([i,j,marks[i]===2&&marks[j]===2])
  }
 })
 return {model:'lattice',P:pts.map(xyz),links,marks,used:pts.map(()=>true),T:[],trace:true,directions}
}
export function scene(result,mode,repeats){
 const {par,base}=result,{word,a,b,skew}=par
 if(mode==='sheet'&&base)return {P:result.P,T:result.T,model:'sheet',guide:guideSites(result)}
 if(mode==='cell'&&base){
  let P=[],T=[],n=repeats?2:1
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   let start=P.length
   P.push(...base.P.map(p=>p.map((v,k)=>v+i*base.periods[0][k]+j*base.periods[1][k])))
   T.push(...base.T.map(t=>t.map(v=>start+v)))
  }
  return {P,T,model:'cell',periods:base.periods,groups:base.symmetry.shifts.length,copies:base.copies}
 }
 let raw=[],labels=[],links=[],used=[],marks=[],locked=new Set(base?.lockedSites)
 const G=locked.size?lattice(word,a,b,skew,par.tx,par.ty):null
 const n=repeats?2:1
 for(let k=0;k<word.length;k++){
  let d=word.charCodeAt(k)-65
  for(let y=0;y<b*n;y++)for(let x=0;x<a*n;x++){
   let p=[3*(x+skew*Math.floor(y/b))+d,3*y+d,k]
   const linked=G&&locked.has(G.index(p))?new Set(star(G,base.x,p).map(String)):null
   for(let i=0;i<raw.length;i++)if(unit(sub(p,raw[i])))links.push([i,raw.length,!!(marks[i]===2&&linked?.has(String(raw[i])))])
   raw.push(p);labels.push(d)
   const index=k*b*a+y%b*a+x%a
   const active=base?base.x[index]>0:true
   used.push(active)
   marks.push(!active?0:locked.has(index)?2:1)
  }
 }
 return {P:raw.map(xyz),T:[],model:'lattice',labels,links,used,marks}
}
function bounds(P){
 let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
 for(let p of P)for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],p[j]);hi[j]=Math.max(hi[j],p[j])}
 return {lo,hi,mid:lo.map((v,j)=>(v+hi[j])/2)}
}
export function viewState(){return {theta:-.27,phi:.64,zoom:1,x:0,y:0}}
function project(sc,view,w,h,thumb){
 let B=bounds(sc.frameP||sc.P),c=Math.cos(view.theta),s=Math.sin(view.theta),co=Math.cos(view.phi),si=Math.sin(view.phi);
 function turn([x,y,z]){
  let d=x*s+y*c
  return [x*c-y*s,-co*z+si*d,si*z+co*d]
 }
 let raw=sc.P.map(p=>turn(sub(p,B.mid)))
 let bb=bounds(sc.frameP?sc.frameP.map(p=>turn(sub(p,B.mid))):raw)
 const scale=Math.min((thumb?.9:.84)*w/(bb.hi[0]-bb.lo[0]+.05),(thumb?.9:.93)*h/(bb.hi[1]-bb.lo[1]+.05))*view.zoom;
 const pos=([x,y,z])=>[w/2+(x-bb.mid[0])*scale+w*view.x,h/2+(y-bb.mid[1])*scale+h*view.y,z*scale];
 return {U:raw.map(pos),point:p=>pos(turn(sub(p,B.mid))),turn,B,scale}
}
// A software z-buffer keeps face order correct even on machines without WebGL.
// A face varies in lightness with the view and in hue with its original position.

function surfaces(ctx,w,h,sc,proj,count,px,thumb){
 let {U,B}=proj;
 let image=ctx.createImageData(w,h),data=image.data
 let zbuf=new Float32Array(w*h);zbuf.fill(-Infinity)
 let seen=new Set();
 const tone=sc.P.map(p=>.1+.51*(p[2]-B.lo[2])/(B.hi[2]-B.lo[2]+.001)+.39*(p[0]-B.lo[0])/(B.hi[0]-B.lo[0]+.001))
 for(let j=0;j<count;j++){
  const t=sc.T[j], [a,b,c]=t.map(v=>U[v]);
  t.forEach(v=>seen.add(v))
  let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],q=c[2]-a[2]
  let det=x*v-y*u;
  if(Math.abs(det)<1e-6)continue
  let nx=(y*q-z*v),ny=z*u-x*q,l=Math.sign(det)*Math.hypot(nx,ny,det)
  let depth=(a[2]+b[2]+c[2])/(3*proj.scale)
  let light=.70+.38*(-.47*nx-.63*ny+.5*det)/l+clamp(depth*.083,-.27,.14)
  const hue=((tone[t[0]]+tone[t[1]]+tone[t[2]])/3-.5)*1.32+.48;
  let [r,g,bl]=sc.groups>1?[[76,222,218],[165,129,255],[255,171,103],[89,155,253],[245,145,185],[203,231,141]][sc.copies[j%sc.copies.length]%6]:palette(hue)
  let left=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),right=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],c[0])))
  let top=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),bottom=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],c[1])))
  let hb=Math.abs(det)/Math.hypot(u,v),hc=Math.abs(det)/Math.hypot(x,y),ha=Math.abs(det)/Math.hypot(u-x,v-y)
  let dx=v/det,ex=-y/det
  for(let iy=top;iy<=bottom;iy++){
   let yy=iy+.5-a[1],xx=left+.5-a[0],db=(xx*v-yy*u)/det,dc=(yy*x-xx*y)/det;
   for(let ix=left,k=iy*w+ix; ix<=right;ix++,k++,db+=dx,dc+=ex){
    let da=1-db-dc;
    if(da<0||db<0||dc<0)continue
    let depth=a[2]+db*z+dc*q;
    if(depth<zbuf[k])continue;
    zbuf[k]=depth;
    let d=Math.min(da*ha,db*hb,dc*hc)/px;
    let br=light+.105*(db-da)-.12*Math.max(0,1-d/6)
    let e=thumb?.55*clamp(.88-d,0,1):.79*clamp(.91-d*1.12,0,1)
    let o=k*4, glow=Math.max(0,br-1)*118;
    data[o]=(r*br+glow)*(1-e)+e*210;
    data[o+1]=(g*br+glow)*(1-e)+e*248;
    data[o+2]=(bl*br+glow)*(1-e)+e*255;
    data[o+3]=255;
   }
  }
 }
 ctx.putImageData(image,0,0)
 if(thumb)return
 for(let i of seen){
  let [x,y,z]=U[i]
  if(x<0||y<0||x>=w||y>=h)continue
  let near=Infinity
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   let Z=zbuf[(Math.floor(y)+dy)*w+Math.floor(x)+dx]
   if(Z!==-Infinity&&Z!==undefined)near=Math.min(near,Z)
  }
  if(near>z+3*px)continue
  const marked=sc.flags?.[i],focus=sc.focus===i
  const radius=(focus?5:marked?3.6:clamp(proj.scale/px/45,.95,2.25))*px
  if(focus){
   ctx.beginPath();ctx.arc(x,y,radius+3*px,0,2*Math.PI)
   ctx.lineWidth=1.35*px;ctx.strokeStyle='#fff';ctx.stroke()
  }
  ctx.beginPath();ctx.arc(x,y,radius,0,2*Math.PI)
  ctx.fillStyle=marked?'#ffb255':'#ebf9ff';ctx.fill();ctx.strokeStyle='#07122990';ctx.lineWidth=px*.68;ctx.stroke()
 }
}
const abc=['#afa4ff','#68d3f0','#f1b471']
function points(ctx,sc,proj,px,thumb,layer,showLocks){
 const {U}=proj;
 ctx.lineWidth=px*.9
 for(let [i,j,both] of sc.links){
  ctx.beginPath();ctx.moveTo(...U[i].slice(0,2));ctx.lineTo(...U[j].slice(0,2))
  ctx.lineWidth=showLocks&&both?px*2.6:px*.9
  ctx.strokeStyle=showLocks?(both?'#ffb15c':sc.used[i]&&sc.used[j]?'#b6d8ff40':'#b6d8ff0c'):'#b6d8ff50';ctx.stroke()
 }
 ctx.lineWidth=px*.9
 for(let i of U.map((_,i)=>i).sort((i,j)=>U[i][2]-U[j][2])){
  let [x,y,z]=U[i],r=clamp(proj.scale*.09,2*px,8*px);
  ctx.globalAlpha=layer!=null&&Math.round(sc.P[i][2]/Math.sqrt(2/3))!==layer?.16:clamp(.86+.07*z/proj.scale,.4,1)
  if(sc.trace&&sc.marks[i]===1)ctx.globalAlpha*=.55
  if(showLocks&&sc.marks[i]===0){
   ctx.beginPath();ctx.arc(x,y,r*.45,0,Math.PI*2);ctx.strokeStyle='#868ca7';ctx.stroke();continue
  }
  const tint=showLocks?(sc.marks[i]===2?'#ffaf5d':'#53e1db'):abc[sc.labels[i]]
  if(showLocks&&sc.marks[i]===2){
   ctx.beginPath();ctx.arc(x,y,r+2.6*px,0,Math.PI*2);ctx.strokeStyle='#ffb45b';ctx.stroke()
  }
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2)
  let g=ctx.createRadialGradient(x-r*.28,y-r*.35,r*.07,x,y,r)
  g.addColorStop(0,'#fff');g.addColorStop(.52,tint);g.addColorStop(1,tint+'90')
  ctx.fillStyle=g;ctx.fill()
 }
 ctx.globalAlpha=1
}
function highlight(ctx,proj,r,px){
 let stop=r.stop
 if(!stop?.points)return
 let p=stop.points.map(proj.point)
 function outline(vs,tint,fill){
  ctx.beginPath();ctx.moveTo(vs[0][0],vs[0][1]);vs.slice(1).forEach(u=>ctx.lineTo(u[0],u[1]))
  if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
  ctx.lineWidth=2*px;ctx.strokeStyle=tint;ctx.stroke()
 }
 if(stop.blocker)outline(stop.blocker.map(proj.point),'#ff7373','#ee43458c')
 ctx.setLineDash([4*px,3*px])
 if(stop.kind==='gap'){outline([p[0],p[2],p[1]],'#ffe4b0');outline(p.slice(0,2),'#ff973b')}
 else outline(p,'#ffcf81','#ff940d82')
 ctx.setLineDash([])
 p.slice(0,2).forEach(([x,y])=>{ctx.beginPath();ctx.arc(x,y,4*px,0,Math.PI*2);ctx.fillStyle='#ffc277';ctx.fill()})
}
export function draw(canvas,sc,view,opt={}){
 const thumb=!!opt.thumb, px=thumb?1.8:opt.fast?1.05:Math.min(2.4,Math.max(1.8,devicePixelRatio))
 const w=Math.round((canvas.clientWidth||60)*px),h=Math.round((canvas.clientHeight||52)*px)
 if(!(w*h))return
 const ctx=canvas.getContext('2d')
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 ctx.clearRect(0,0,w,h)
 let proj=project(sc,view,w,h,thumb);
 if(sc.model==='lattice')points(ctx,sc,proj,px,thumb,opt.layer,opt.showLocks)
 else surfaces(ctx,w,h,sc,proj,opt.count??sc.T.length,px,thumb)
 if(opt.ghost&&sc.guide&&!thumb){
  const {links,points}=sc.guide;
  let vs=points.map(proj.point)
  ctx.globalCompositeOperation='destination-over'
  ctx.fillStyle='#8da7df86';
  for(let [x,y,z] of vs){
   let radius=clamp(1.2+z/proj.scale*.20,.6,1.65)*px;
   ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill()
  }
  ctx.lineWidth=px*.8;ctx.strokeStyle='#95b6fc20';ctx.beginPath();
  for(let [u,v] of links){
    let p=vs[u],q=vs[v];ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1])
  }
  ctx.stroke();ctx.globalCompositeOperation='source-over';
 }
 if(opt.highlight&&sc.model==='sheet')highlight(ctx,proj,opt.result,px)
 return proj
}
export function compass(el,proj){
 let ctx=el.getContext('2d');ctx.clearRect(0,0,180,180)
 ctx.font='bold 21px Inter';ctx.textAlign='center';ctx.textBaseline='middle'
 for(let [i,color] of ['#fc9688','#88e2bc','#8baeff'].entries()){
  let [x,y]=proj.turn([+(i===0),+(i===1),+(i===2)])
  ctx.beginPath();ctx.moveTo(90,90);ctx.lineTo(90+x*51,90+y*51);ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke()
  ctx.fillStyle=color;ctx.fillText('XYZ'[i],90+x*69,90+y*69)
 }
 ctx.beginPath();ctx.arc(90,90,5,0,Math.PI*2);ctx.fillStyle='white';ctx.fill()
}

import {length as L,wrap} from './ribbon.js'
import {jumps,span} from './flight.js'
import {crew} from './street-race.js'
import {icon,$} from './controls.js'
import {clamp} from './motor.js'

const gold='#ffcc65',pink='#ff5197',cyan='#60f5ff',pale='#f8f3ff'
const names={sign:'Welcome sign',mandalay:'Mandalay Bay',luxor:'Luxor',excalibur:'Excalibur',ny:'NY–NY',mgm:'MGM Grand',aria:'Aria',cosmo:'Cosmopolitan',paris:'Paris',bellagio:'Bellagio',caesars:'Caesars Palace',flamingo:'Flamingo',wheel:'High Roller',venice:'Venetian',sphere:'Sphere',palazzo:'Palazzo',wynn:'Wynn',encore:'Encore',resorts:'Resorts World',fontaine:'Fontainebleau',strat:'STRAT'}
const face=s=>wrap(s,L*2)<L?1:2
function streetLayer(ctx,streets,x,s,r,scale,small){
 const paths=new Set(),blocks=new Set()
 const line=w=>{
  ctx.moveTo(w[0],w[1])
  for(let i=2;i<w.length;i+=2)ctx.lineTo(w[i],w[i+1])
 }
 const update=(lo,hi)=>{
  for(let z=lo;z<hi+32;z+=32)for(let u=x-r;u<x+r+32;u+=32){
   for(const e of streets.lanes.at(z,u))paths.add(e.path)
   for(const p of streets.buildings.at(z,u))blocks.add(p)
  }
 }
 for(let k=Math.floor((s-r)/L);k<=Math.floor((s+r)/L);k++){
  ctx.save();ctx.translate(0,k*L)
  ctx.fillStyle=k%2?'#16162c':'#100d21';ctx.fillRect(x-r,0,r*2,L)
  if(r<520){
   paths.clear();blocks.clear()
   update(Math.max(0,s-r-k*L),Math.min(L,s+r-k*L))
  }
  ctx.fillStyle='#312846'
  if(scale>.11)for(const rings of r<520?blocks:streets.blocks){
   ctx.beginPath()
   for(const w of rings)line(w)
   ctx.fill('evenodd')
  }
  ctx.fillStyle='#174362'
  for(const w of streets.water){ctx.beginPath();line(w);ctx.fill()}
  ctx.lineCap=ctx.lineJoin='round'
  for(const {d,w} of r<520?paths:streets.paths){
   if(d<7&&scale<.15)continue
   ctx.beginPath();line(w)
   ctx.strokeStyle=d===5?'#766393':'#b0aac7'
   ctx.lineWidth=Math.max((small?2:.7)/scale,d*.84);ctx.stroke()
  }
  const m=Math.max(20,2/scale)
  ctx.fillStyle=pink;ctx.fillRect(-m,0,2*m,L)
  if(scale>.18){
   ctx.fillStyle='#853863';ctx.fillRect(-17,0,34,L)
   ctx.fillStyle='#ffa9c8';ctx.fillRect(-1,0,2,L)
  }
  ctx.fillStyle='#6984be';ctx.fillRect(-r+x,0,2*r,1/scale)
  ctx.restore()
 }
}
function draw(ctx,w,h,streets,landmarks,sim,view,small=false){
 const {x,s,scale,angle}=view
 const r=Math.hypot(w,h)*.65/scale
 const {contest,car}=sim,plan=contest?.plan
 const cos=Math.cos(angle),sin=Math.sin(angle),cx=w/2,cy=h*(small?.61:.5)
 const pos=(u,z)=>[cx+scale*((u-x)*cos+(z-s)*sin),cy+scale*((u-x)*sin-(z-s)*cos)]
 const visible=(a,b,t=10)=>a>=-t&&b>=-t&&a<w+t&&b<h+t
 const circle=(a,b,r,ink,border='#0c081e',l=1.6)=>{
  ctx.beginPath();ctx.arc(a,b,r,0,Math.PI*2);ctx.fillStyle=ink;ctx.fill()
  ctx.strokeStyle=border;ctx.lineWidth=l;ctx.stroke()
 }
 ctx.save()
 ctx.translate(cx,cy);ctx.rotate(angle);ctx.scale(scale,-scale);ctx.translate(-x,-s)
 streetLayer(ctx,streets,x,s,r,scale,small)
 ctx.restore()
 ctx.lineCap=ctx.lineJoin='round'
 const text=(a,b,msg,c,size=12)=>{
  ctx.fillStyle=c;ctx.strokeStyle='#0b071d';ctx.lineWidth=4
  ctx.font='bold '+size+'px Inter,sans-serif';ctx.textBaseline='middle';ctx.textAlign='center'
  ctx.strokeText(msg,a,b);ctx.fillText(msg,a,b)
 }
 const trace=(path,color,dashed=false)=>{
  ctx.beginPath()
  for(const p of path)ctx.lineTo(...pos(p.x,p.s))
  ctx.lineWidth=small?6:5;ctx.strokeStyle='#0b0825c4';ctx.stroke()
  ctx.lineWidth=small?3.5:2.7;ctx.strokeStyle=color
  if(dashed)ctx.setLineDash([6,6])
  ctx.stroke();ctx.setLineDash([])
 }
 if(plan){trace(plan.route,cyan);if(plan.cut.length)trace(plan.cut,gold,true)}
 if(sim.goal){
  const end=car.s+wrap(sim.goal.s-car.s+L,2*L)-L
  trace([car,{x:15,s:car.s},{x:15,s:end},{x:sim.goal.x,s:end}],cyan,true)
 }
 const taken=[]
 for(let k=Math.floor((s-r)/L);k<=Math.floor((s+r)/L);k++){
  if(!small){
   const [a,b]=pos(0,k*L)
   const flat=angle!==0
   text(flat?a+45:w*.22,flat?h*.1:b-16,sim.goal?'LAP '+(face(k*L)===1?'A':'B'):'FACE '+face(k*L),cyan,11)
   if(scale>.26){
    for(const [u,z,title] of [[188,2207,'Tropicana Ave'],[205,2548,'MGM Rd'],[222,3002,'Harmon Ave'],[88,3612,'Center Strip Dr'],[286,3723,'Flamingo Rd'],[449,3932,'LINQ Ln'],[-145,3742,'W Flamingo Rd'],[122,5026,'Sands Ave'],[149,6351,'Elvis Presley Blvd']]){
     const [p,q]=pos(u,z+k*L)
     if(!visible(p,q,0)||plan?.gates.some(g=>Math.hypot(g.x-u,g.s-z-k*L)*scale<42))continue
     if(taken.some(([a,b])=>Math.abs(a-p)<88&&Math.abs(b-q)<16))continue
     text(p,q,title,'#c1c4ec',10);taken.push([p,q])
    }
   }
   for(const [id,title] of Object.entries(names)){
    const [u,z]=landmarks[id]
    let [p,q]=pos(u,z+k*L)
    if(!visible(p,q,0)||q>h-24||q<12)continue
    const sign=u<0?-1:1
    if(flat)q+=sign*Math.max(16,52-Math.abs(u*scale))
    else p+=sign*Math.max(12,91-Math.abs(u*scale))
    p=clamp(p,48,w-48)
    if(taken.some(([a,b])=>Math.abs(a-p)<96&&Math.abs(b-q)<19))continue
    text(p,q,title,'#f6eafa',scale>.8?13:11);taken.push([p,q])
   }
  }
  for(const j of jumps){
   const [a,b]=pos(3.85,j.lip-span+k*L)
   if(!visible(a,b)||scale<.08)continue
   ctx.save();ctx.translate(a,b);ctx.rotate(angle)
   ctx.fillStyle=gold;ctx.strokeStyle='#130a24';ctx.lineWidth=1.5
   ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(9,6);ctx.lineTo(0,3);ctx.lineTo(-9,6);ctx.closePath();ctx.fill();ctx.stroke()
   ctx.restore()
  }
 }
 if(sim.pads)for(const p of sim.pads){
  const [a,b]=pos(p.lane?14.95:11.25,p.s)
  if(!visible(a,b))continue
  ctx.save();ctx.translate(a,b);ctx.rotate(angle)
  ctx.fillStyle=gold;ctx.fillRect(-5,-5,10,10);ctx.restore()
  if(scale>.045)text(a+15*cos,b+15*sin,p.lane?'R':'L',gold,10)
 }
 if(plan)for(const gate of plan.gates){
  const [a,b]=pos(gate.x,gate.s)
  const size=gate.r*scale
  if(!visible(a,b,Math.max(20,size)))continue
  const current=gate.i===contest.you.next,done=gate.i<contest.you.next
  const c=done?'#958aa9':current?gold:cyan
  if(size>11)circle(a,b,size,c+'20',c,2)
  circle(a,b,small?10:scale<.07?8:12,c)
  ctx.fillStyle='#171427';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 '+(scale<.07?9:12)+'px Inter'
  ctx.fillText(gate.i+1,a,b+.5)
 }
 const pack=contest?.pack||[]
 for(const p of sim.cars||[]){
  if(p===car||p.finished)continue
  const [a,b]=pos(p.x,p.s)
  if(!visible(a,b))continue
  if(p.driver||p.ai){
   const [name,color]=crew[p.driver||1]
   circle(a,b,small?6:5,color)
   if(!small&&scale>1.2)text(a,b-12,name,color,10)
  }else if(small||scale>.6)circle(a,b,small?3:2,'#ffffffbd','#171331',1)
 }
 if(contest?.ghost){
  const [gx,gy]=pos(contest.ghost.x,contest.ghost.s)
  circle(gx,gy,8,gold);text(gx,gy-16,'Tape',gold,11)
 }
 if(sim.goal){
  const goal=sim.goal
  for(let k=Math.floor((s-r)/L);k<=Math.floor((s+r)/L);k++){
   const [gx,gy]=pos(goal.x,wrap(goal.s)+L*k)
   const lap=face(L*k)===1?'A':'B',match=lap===goal.face
   if(!visible(gx,gy))continue
   if(match){
    ctx.save()
    ctx.translate(gx,gy);ctx.rotate(Math.PI/4);ctx.fillStyle=cyan
    ctx.fillRect(-8,-8,16,16);ctx.restore()
   }else circle(gx,gy,9,pink)
   text(clamp(gx,58,w-58),clamp(gy-20,16,h-16),lap+' · '+(match?goal.name:'Other shift'),match?cyan:pink,12)
  }
  if(sim.lastSeen){
   const [tx,ty]=pos(sim.lastSeen.x,sim.lastSeen.s)
   circle(tx,ty,5,pink);text(tx,ty-14,'Last seen',pink)
  }
  if(sim.tail){const [tx,ty]=pos(sim.tail.x,sim.tail.s);circle(tx,ty,6,pink);text(tx,ty+16,'Tail',pink)}
 }
 const [a,b]=pos(car.x,car.s)
 if(visible(a,b)){
  ctx.save();ctx.translate(a,b);ctx.rotate(car.a+angle)
  ctx.fillStyle=gold;ctx.strokeStyle='#070c21';ctx.lineWidth=3
  ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(10,11);ctx.lineTo(0,7);ctx.lineTo(-10,11);ctx.closePath()
  ctx.fill();ctx.stroke();ctx.restore()
 }
 if(small&&pack.length){
  const g=plan.gates[contest.you.next]
  if(g){
   const [u,z]=pos(g.x,g.s),theta=Math.atan2(z-h/2,u-cx)
   if(Math.hypot(u-cx,z-h/2)>w*.44)circle(cx+w*.45*Math.cos(theta),h/2+w*.45*Math.sin(theta),9,gold)
  }
 }
}

export function radarMap(canvas,sim){
 const c=sim.car,scale=clamp(2.2-Math.abs(c.vs)*.022,.67,2.2)
 draw(canvas.getContext('2d'),canvas.width,canvas.height,sim.streets,null,sim,{x:c.x,s:c.s,scale,angle:-c.a},true)
}
export function stripMap(streets,landmarks){
 const d=document.createElement('dialog')
 d.id='stripAtlas';d.className='glass'
 d.setAttribute('aria-label','Strip map')
 d.innerHTML=`<div class="title"><h2>Strip map</h2><small id="atlasStatus"></small><button aria-label="Close map">${icon('close')}</button></div>
 <div class="mapPane"><canvas aria-label="Roads, alleys, ramps and race checkpoints"></canvas>
 <div id="mapZoom"><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button></div>
 <b id="mapScale"></b></div>
 <div id="mapModes"><button>Locate</button><button>Course</button><button>Face 1</button><button>Face 2</button></div>
 <div id="mapKey"></div>`
 document.body.append(d)
 const canvas=d.querySelector('canvas'),ctx=canvas.getContext('2d')
 const tabs=Array.from($('mapModes').children)
 let sim,view,mode,w,h,pointer
 function paint(){
  const ratio=Math.min(devicePixelRatio,2)
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
  }
  ctx.setTransform(ratio,0,0,ratio,0,0)
  draw(ctx,w,h,streets,landmarks,sim,view)
  $('atlasStatus').textContent=(sim.contest?.plan.name||sim.event?.title||sim.goal?.name||'Free drive')+(sim.goal?'  ·  Lap '+(face(view.s)===1?'A':'B'):'  ·  Face '+face(view.s))
  const meter=[5,10,20,50,100,200,500,1000,2000,5000].find(q=>q*view.scale>36)||5000
  $('mapScale').style.width=meter*view.scale+'px'
  $('mapScale').textContent=meter>=1000?meter/1000+' km':meter+' m'
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===mode))
 }
 function fit(i){
  mode=i
  const {car,contest,event}=sim,plan=contest?.plan
  const angle=w>h?Math.PI/2:0,long=Math.max(w,h),short=Math.min(w,h)
  const s=car.s-(face(car.s)-1)*L-wrap(car.s)
  if(i===0)view={x:car.x,s:car.s,angle,scale:Math.min(2.5,long/480)}
  if(i===1){
   const nodes=sim.goal?[car,{x:sim.goal.x,s:car.s+wrap(sim.goal.s-car.s+L,2*L)-L}]:plan?[...plan.route,...plan.gates]:[{x:0,s:sim.start},{x:0,s:sim.start+event.distance}]
   const xs=nodes.map(p=>p.x),ss=nodes.map(p=>p.s)
   const a=Math.min(...xs),b=Math.max(...xs),u=Math.min(...ss),v=Math.max(...ss)
   view={x:(a+b)/2,s:(u+v)/2,angle,scale:Math.min((short-55)/(b-a+110),(long-70)/(v-u+80))}
  }
  if(i>1)view={x:0,s:s+L*(i-1.5),angle,scale:(long-53)/L}
  paint()
 }
 function zoom(k){
  mode=-1;view.scale=clamp(view.scale*k,.018,5);paint()
 }
 tabs.forEach((b,i)=>b.onclick=()=>fit(i))
 $('mapZoom').firstChild.onclick=()=>zoom(1.7)
 $('mapZoom').lastChild.onclick=()=>zoom(1/1.7)
 canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.002))}
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  pointer={x:e.clientX,y:e.clientY,id:e.pointerId}
 }
 canvas.onlostpointercapture=()=>pointer=null
 canvas.onpointermove=e=>{
  if(pointer?.id!==e.pointerId)return
  const dx=(e.clientX-pointer.x)/view.scale,dy=(e.clientY-pointer.y)/view.scale
  pointer.x=e.clientX;pointer.y=e.clientY
  view.x=clamp(view.x-(view.angle?dy:dx),-730,860)
  view.s=clamp(view.s+(view.angle?-dx:dy),sim.car.s-L*2,sim.car.s+L*2)
  mode=-1;paint()
 }
 d.querySelector('.title button').onclick=()=>d.close()
 d.onkeydown=e=>{if(e.code==='KeyM'){e.stopPropagation();d.close()}}
 d.onclose=()=>$('scene').focus()
 function resize(){
  if(!d.open)return
  w=canvas.clientWidth;h=canvas.clientHeight
  if(mode===-1)paint()
  else fit(mode)
 }
 new ResizeObserver(resize).observe(canvas)
 return run=>{
  sim=run
  const course=!!(sim.contest||sim.event||sim.goal)
  tabs[1].textContent=sim.goal?'Route':'Course'
  tabs[2].textContent=sim.goal?'Lap A':'Face 1';tabs[3].textContent=sim.goal?'Lap B':'Face 2'
  tabs[1].hidden=!course
  mode=course?1:face(sim.car.s)+1
  $('mapKey').innerHTML='<b>▲ You</b><i>Strip</i><span>Roads</span><span>Alleys</span><b>⌃ Ramp</b>'+
   (sim.contest?'<em>① Gate</em>'+(sim.contest.plan.cut.length?'<b>┄ Cut</b>':''):sim.pads?.length?'<b>■ Charge · L / R</b>':'')
  d.showModal();resize()
 }
}

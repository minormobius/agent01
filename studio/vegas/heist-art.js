import * as T from './three.js'
import {kit,ink,bronze,gold,cream} from './hall-kit.js'
import {sample} from './heist-security.js'
import {bridges,altitude} from './interiors.js'
const mint=0x5affd3,lemon=0xffc055,rose=0xff164e,pi=Math.PI
function piece(parent,draw){
 const root=new T.Group(),k=kit(root)
 draw(k);k.finish();parent.add(root)
 return root
}
function suitcase(parent,c){
 const root=piece(parent,k=>{
  k.drum(0,.12,0,.48,.24,ink)
  k.drum(0,.45,0,.18,.67,bronze)
  k.drum(0,.83,0,.53,.11,ink)
  for(const y of [.13,.86])k.ring(0,y,0,.53,lemon,1.48)
  k.box(0,1.14,0,.91,.51,.35,0x1b1324)
  for(const d of [-1,1]){
   k.box(d*.25,1.14,0,.071,.53,.366,gold,-.92)
   k.box(d*.16,1.44,0,.048,.16,.061,cream)
   k.box(d*.41,1.14,0,.04,.54,.364,gold)
   k.box(0,1.14,.185*d,.17,.15,.019,lemon,1.21)
   k.box(0,1.14+d*.238,0,.91,.027,.364,lemon,1.35)
  }
  k.box(0,1.51,0,.361,.053,.071,cream)
  k.ring(0,.065,0,.84,lemon,1.51)
 })
 const label=piece(root,k=>{
  k.box(0,0,0,.69,.69,.045,ink,0,0,pi/4)
  k.box(0,0,-.05,.747,.747,.041,lemon,1.63,0,pi/4)
  k.sign(c.id,0,0,.034,.55,.55,0,'#201428','#ffdc81','Georgia')
 })
 root.position.set(c.x,0,c.z)
 return s=>{
  root.visible=!c.empty&&s.phase==='search'
  root.rotation.y=Math.atan2(s.p.x-c.x,s.p.z-c.z)
  label.position.y=2.13+.07*Math.sin(2.6*s.time)
 }
}
function reveal(root,leg,prize){
 const object=new T.Group()
 root.add(object)
 if(leg.last){
  const points=[],colors=[]
  const gem=new T.Color().setHex(prize,T.LinearSRGBColorSpace)
  const ring=(i,r,y)=>[r*Math.cos(i*pi/5),y,r*Math.sin(i*pi/5)]
  function face(a,b,c,k){
   points.push(...a,...b,...c)
   for(let i=0;i<3;i++)colors.push(...gem.clone().multiplyScalar(k).addScalar(k>1.3?.36:.02).toArray())
  }
  for(let j=0;j<10;j++){
   const a=ring(j,.24,.035),b=ring(j+1,.24,.035)
   const c=ring(j+.5,.14,.16),d=ring(j+1.5,.14,.16)
   face(a,b,[0,-.23,0],j%2?.43:.97)
   face(a,b,c,j%3?1.12:1.7);face(c,d,b,j%2?.54:1.52)
   face(c,d,[0,.16,0],1.45)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  object.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
 }else{
  piece(object,k=>{
   k.box(0,0,0,.44,.29,.04,gold,1.35)
   for(const d of [-1,1]){
    k.box(0,.07,.024*d,.44,.058,.014,ink)
    k.box(-.113,-.039,.024*d,.095,.082,.014,cream,1.5)
   }
  })
 }
 piece(object,k=>{
  for(let j=0;j<18;j++){
   const a=j*2.4,h=Math.sin(1.8*j)*.22
   k.orb(.297*Math.cos(a),h,.297*Math.sin(a),.009,.022,.009,lemon,1.74)
  }
 })
 return s=>{
  const t=s.time-s.foundAt
  object.visible=t<1.65
  if(!object.visible)return
  const {p}=s,y=leg.map.canal?altitude(p.x,p.z):0
  object.position.set(p.x+Math.sin(p.yaw)*.92,1.6+y-.45*Math.max(0,1-t*3)**2,p.z-Math.cos(p.yaw)*.92)
  object.rotation.set(.18,t*2.6-p.yaw,.12)
  object.scale.setScalar(Math.min(1,t*8,(1.65-t)*4))
 }
}
export function exhibits(root,leg,prize){
 const draw=leg.cases.map(c=>suitcase(root,c))
 draw.push(reveal(root,leg,prize))
 const {drop}=leg
 const arch=piece(root,k=>{
  for(const i of [-1,1]){
   k.box(i*.92,1.29,0,.16,2.58,.19,ink)
   k.box(i*.91,1.29,0,.077,2.58,.23,mint,1.65)
   k.sign(drop.id,0,2.51,i*.13,1.66,.48,i===1?0:pi,'#0c2e32','#62ffdc','Arial')
  }
  k.box(0,2.5,0,2,.62,.2,ink)
  k.ring(0,.07,0,.88,mint,1.68)
 })
 arch.position.set(drop.x,0,drop.z)
 for(const h of leg.hazards){
  if(h.type==='pulse'){
   const light=piece(root,k=>{
    for(const [a,b] of h.spans){
     for(const x of [a,b]){
      k.box(x,1,h.z,.092,2,.094,ink)
      k.drum(x,2,h.z,.079,.2,rose,1.75)
     }
     for(const y of [.21,.69,1.22,1.78])k.box((a+b)/2,y,h.z,b-a+.04,.036,.035,rose,1.97)
     k.box((a+b)/2,.058,h.z,b-a+.1,.05,.31,rose,1.43)
    }
   })
   const safe=piece(root,k=>{
    for(const [a,b] of h.spans)
     for(let x=a;x<b;x+=.62)k.box(x,.055,h.z,.24,.041,.14,mint,1.39)
   })
   draw.push(s=>{
    light.visible=sample(h,s.time,s.phase==='carry').hot
    safe.visible=!light.visible
   })
  }else if(h.type==='eye'){
   const drone=piece(root,k=>{
    k.orb(0,0,0,.49,.36,.49,ink)
    k.orb(0,0,.39,.19,.19,.19,rose,1.75)
    k.ring(0,0,0,.6,rose,1.57)
    for(const d of [-1,1]){
     k.ring(.61*d,.07,0,.21,cream,-1)
     k.drum(.61*d,.09,0,.173,.02,rose,1.28)
    }
   })
   const shadow=piece(root,k=>{
    for(const r of [h.radius,h.radius-.16,.21])k.ring(0,.07,0,r,rose,1.57)
   })
   draw.push(s=>{
    drone.visible=shadow.visible=!(h.until>s.time)
    const {x,z}=sample(h,s.time),y=leg.map.canal?altitude(x,z):0
    drone.position.set(x,1.93+y+.11*Math.sin(3*s.time),z)
    shadow.position.set(x,y,z)
    drone.rotation.y=Math.atan2(s.p.x-x,s.p.z-z)
   })
  }
 }
 return s=>{
  arch.visible=s.phase==='carry'
  draw.forEach(f=>f(s))
 }
}

// A floor plan is a view of the same scene. Cache the furniture and ink on
// a separate canvas so that only actors and the selected route need redrawing.
const ice='#86ffe1',red='#ff5070',bone='#e2edf1'
const line=(g,color,w,...xy)=>{
 g.strokeStyle=color;g.lineWidth=w;g.beginPath()
 for(let i=0;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1])
 g.stroke()
}
function circle(g,x,y,r,paint,stroke,width=1){
 g.beginPath();g.arc(x,y,r,0,2*pi)
 if(paint){g.fillStyle=paint;g.fill()}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
}
function text(g,msg,x,y,color=bone,size=10,align='center'){
 g.textAlign=align;g.textBaseline='middle';g.font='600 '+size+'px Inter, sans-serif'
 g.fillStyle=color;g.fillText(msg,x,y)
}
export function chart(canvas,markers,game){
 const {s}=game,{leg}=s,{map}=leg
 const ctx=canvas.getContext('2d'),base=document.createElement('canvas'),g=base.getContext('2d')
 let width,height,scale,ratio
 const X=x=>width/2+x*scale,Y=z=>height/2+z*scale
 const buttons=[...leg.cases,leg.drop].map(c=>{
  const b=document.createElement('button')
  b.dataset.case=c.id;b.textContent=c.id
  b.setAttribute('aria-label','Walk to '+(c===leg.drop?c.id:'case '+c.id))
  b.onclick=()=>game.select(c)
  return b
 })
 markers.replaceChildren(...buttons)
 canvas.onpointerdown=e=>{
  if(e.button)return
  const r=canvas.getBoundingClientRect()
  game.select({x:(e.clientX-r.left-width/2)/scale,z:(e.clientY-r.top-height/2)/scale})
 }
 function survey(){
  width=canvas.clientWidth;height=canvas.clientHeight
  if(!width||!height)return
  ratio=Math.min(2.4,window.devicePixelRatio||1)
  base.width=canvas.width=Math.round(width*ratio);base.height=canvas.height=Math.round(height*ratio)
  g.setTransform(ratio,0,0,ratio,0,0);ctx.setTransform(ratio,0,0,ratio,0,0)
  const {w,l,kind,canal}=map
  scale=Math.min((width-50)/(2*w),(height-29)/(2*l))
  function rect(x,z,a,b,c,border,weight=1){
   g.fillStyle=c;g.fillRect(X(x),Y(z),a*scale,b*scale)
   if(border){g.lineWidth=weight;g.strokeStyle=border;g.strokeRect(X(x),Y(z),a*scale,b*scale)}
  }
  rect(-w,-l,w*2,l*2,'#173348','#c5e7ed',2)
  for(let f=0;f<2;f++){
   const gap=f?4:1
   g.lineWidth=.7;g.strokeStyle=f?'#bfdaf518':'#bddbf009';g.beginPath()
   for(let x=-w;x<=w;x+=gap){g.moveTo(X(x),Y(-l));g.lineTo(X(x),Y(l))}
   for(let z=-l;z<=l;z+=gap){g.moveTo(X(-w),Y(z));g.lineTo(X(w),Y(z))}
   g.stroke()
  }
  for(const [a,b,c,d] of map.walls){
   const thin=c-a<.4||d-b<.4
   rect(a,b,c-a,d-b,thin?'#b7d3df':'#315168',thin?'#b7d3df':'#7393a4',thin?1.1:.78)
   if(c-a>2&&d-b>2){
    if(kind==='casino')circle(g,X((a+c)/2),Y((b+d)/2),scale*.96,'#214154','#82949b',.8)
    else if(kind!=='suite')line(g,'#67859b88',.7,X(a),Y(b),X(c),Y(d))
   }
  }
  if(canal){
   rect(-3.94,-14.2,7.88,44.4,'#10647b','#70dee0')
   for(let j=-13;j<30;j+=1.3){
    const x=1.6*Math.cos(j*2)
    line(g,'#76dfeb88',.7,X(x-1),Y(j),X(x),Y(j-.15),X(x+1),Y(j))
   }
   for(const z of bridges){
    rect(-5.41,z-1.48,10.82,2.96,'#355067','#e3d1a6')
    for(let x=-4;x<5;x++)line(g,'#a3cad460',.61,X(x),Y(z-1.45),X(x),Y(z+1.45))
   }
   for(const d of [-1,1]){
    rect(d===1?8.7:-11,-37,2.3,74,'#45627488')
    for(let z=-36;z<=36;z+=3)line(g,'#7ac3d291',.57,X(d*11),Y(z),X(d*8.7),Y(z))
   }
   const fx=X(0),fy=Y(-27.5)
   for(let i=3;i>0;i--)circle(g,fx,fy,i*scale,'#14647d','#96edee')
   const tags=[[-27.5,'Fountain',-1,3.2],[-7,'N bridge',1,5.4],[16,'S bridge',1,5.4]]
   for(const [z,m,d,a] of tags){
    const x=X(d*w)+d*9,y=Y(z)
    if(Math.min(width-x,x)<48)continue
    line(g,'#b5dae69c',.8,X(a*d),y,x,y)
    text(g,m,x+4*d,y,'#bcdae9',10,d>0?'left':'right')
   }
  }
  if(kind==='suite'){
   for(let j=0;j<5;j++)for(const d of [-1,1]){
    const z=-12.85+j*6.3
    text(g,map.level*100+1+j*2+(d>0?1:0),X(d*7.67),Y(z+.24),bone,Math.max(8,Math.min(12,scale*.94)))
   }
  }
  for(const h of leg.hazards)if(h.type==='eye'){
   g.setLineDash([2,4]);line(g,red,1,X(h.x),Y(h.a),X(h.x),Y(h.b));g.setLineDash([])
  }
  if(X(-w)>46){
   const cx=23,cy=27
   text(g,'N',cx,cy-14,bone,10)
   line(g,'#bbdbea',1.5,cx-5,cy+6,cx,cy-5,cx+5,cy+6,cx,cy+3,cx-5,cy+6)
  }
  for(const [i,c] of [...leg.cases,leg.drop].entries()){
   buttons[i].style.left=X(c.x)+'px';buttons[i].style.top=Y(c.z)+'px'
  }
 }
 function draw(){
  if(width!==canvas.clientWidth||height!==canvas.clientHeight)survey()
  if(!width||!height)return
  ctx.clearRect(0,0,width,height)
  ctx.drawImage(base,0,0,width,height)
  const {p,time,route}=s
  if(route.length){
   ctx.setLineDash([4,3]);ctx.lineDashOffset=-9*time
   line(ctx,ice,2,X(p.x),Y(p.z),...route.flatMap(v=>[X(v.x),Y(v.z)]))
   ctx.setLineDash([])
   const end=route.at(-1);circle(ctx,X(end.x),Y(end.z),4,ice,'#0d2031')
  }
  const carry=s.phase==='carry'
  for(const h of leg.hazards){
   if(h.type==='eye'&&h.until>time)continue
   const v=sample(h,time,carry)
   if(h.type==='eye'){
    const x=X(v.x),y=Y(v.z)
    circle(ctx,x,y,scale*h.radius,'#ff3a6563',red,1.6)
    circle(ctx,x,y,5,'#3c1124',red,2);circle(ctx,x,y,2,red)
   }else{
    const y=Y(h.z),color=v.hot?red:ice
    ctx.setLineDash(v.hot?[]:[2.5,2.5])
    for(const [a,b] of h.spans){
     if(v.hot)line(ctx,'#ff3b6344',8,X(a),y,X(b),y)
     line(ctx,color,2.3,X(a),y,X(b),y)
     for(const n of [a,b])circle(ctx,X(n),y,2,color)
    }
    ctx.setLineDash([])
    const left=h.spans[0][0]<0
    const x=left?X(-map.w)-6:X(map.w)+6
    text(ctx,(v.hot?'× ':'')+v.remaining.toFixed(1),x,y,color,10,left?'right':'left')
   }
  }
  for(let i=0;i<buttons.length;i++){
   const b=buttons[i],c=leg.cases[i]||leg.drop,exit=c===leg.drop
   const hidden=exit?!carry:carry||!!c.empty
   if(b.hidden!==hidden)b.hidden=hidden
   b.classList.toggle('marked',c===s.planned||c===leg.target&&s.hinted)
   b.classList.toggle('delivery',exit)
  }
  ctx.save()
  ctx.translate(X(p.x),Y(p.z));ctx.rotate(p.yaw)
  ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,33,-pi*.7,-pi*.3);ctx.fillStyle='#7affd937';ctx.fill()
  circle(ctx,0,0,9,'#07252c',s.freeze?red:ice,2)
  ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(4.5,4.5);ctx.lineTo(0,2.5);ctx.lineTo(-4.5,4.5);ctx.closePath();ctx.fillStyle=ice;ctx.fill()
  ctx.restore()
 }
 return {draw,survey}
}

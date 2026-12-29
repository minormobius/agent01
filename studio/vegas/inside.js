import {governor,monitor} from './quality.js'
const adapt=governor(),traceFrame=new URLSearchParams(location.search).has('heist')?null:monitor()
let renderScale=1
import {outlook} from './outlook.js'
import {inventory,drawUnits} from './mapped.js'
import {theater} from './hall-renderer.js'
import {kit,ink} from './hall-kit.js'
import {venice} from './canal.js'
import {build} from './floors.js'
import {capture,inputGuard,bindStick,releasePointers} from './input.js'
import {initial,plan,floors,propertyAt,walkFloor,zone,doors,indoor,outside,titles,connected,twins,bridges} from './interiors.js'

const $=s=>document.querySelector(s),canvas=$('#room'),dlg=$('dialog'),sheet=$('#sheet')
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const query=new URLSearchParams(location.search),lap=query.get('lap')==='2'?2:1
const keys=new Set(),p={},joy=$('#stick')
let sites,units,view,player,map,site,level,nowSite,act,prev=0,t=0,dirty=true,ride=0,stick=[0,0],looking
const get=k=>doors(sites,k)
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const link=key=>'casino.html?from='+key+(lap===2?'&lap=2':'')
const stop=()=>{keys.clear();stick=[0,0];looking=null;joy.firstElementChild.style.transform='none'}
function close(){dlg.close();stop();canvas.focus();prev=performance.now()}
function menu(title){
 releasePointers();stop();sheet.replaceChildren()
 $('h2').textContent=title
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
}
function node(type,text,parent=sheet){
 const e=document.createElement(type)
 if(text)e.textContent=text
 parent.append(e);return e
}
function item(label,detail,click,parent=sheet){
 const e=node('button',label,parent)
 if(detail)node('span',detail,e)
 e.onclick=click
 return e
}
function route(name,url,par=sheet){const a=node('a',name,par);a.href=url;return a}
function move(x,z,yaw=0){
 Object.assign(p,{x,z,yaw,pitch:0,boat:false});ride=0;dirty=true
}
function adjacent(k){
 return connected(k).filter(v=>!(twins(k)&&twins(v)&&map.shared))
}
function portals(k){
 const {l,w,shared,spot,kind}=map
 for(const end of shared?[1,-1]:[1]){
  const owner=shared?(end===1?'venetian':'palazzo'):site.key
  const ground=level<=2&&kind!=='suite'
  const x=ground?Math.min(4,w-1.1):0
  const y=end===1?Math.PI:0,z=end*(l-.15)
  if(!map.canal){
   for(const off of ground?[0,-x]:[0]){
    k.box(off,1.56,z,2.5,3.12,.17,ink)
    for(const d of [-1,1])k.box(off+.52*d,1.43,z-.14*end,1,2.81,.08,0x866042,-1)
    k.sign(!off&&ground?'EXIT':'LIFT',off,2.81,z-.21*end,1.95,.4,y)
   }
  }else{
   k.sign('LIFT',-x,3.42,z-.44*end,2,.49,y)
   k.sign('EXIT',0,3.42,z-.44*end,2,.49,y)
  }
  if(ground)spot(0,end*(l-1.35),'Exit to street',()=>location.href=outside(get(owner),lap),y,2)
  if(floors(site).length>1||site.top)spot(-x,end*(l-1.25),'Elevator',elevator,y,2.12)
  const next=adjacent(owner)[0]
  if(ground&&next){
   const dest=get(next)
   k.sign(dest.name,x,2.78,z-.52*end,Math.min(3.6,x),.62,y,'#0e3540')
   spot(x,end*(l-1.68),dest.name,()=>enter(dest,initial(dest)),y,2.03)
  }
 }
 if(map.canal){
  spot(0,32,'Ride gondola',()=>board(1),0,3.19)
  spot(0,-16,'Ride gondola',()=>board(-1),Math.PI,2.2)
 }
}
function survey(){
 menu(site.name)
 node('small','OpenStreetMap · Level '+level)
 node('p','Tap a mapped outline or name to visit. The plan uses surveyed shapes. The walkable rooms are rectangular approximations, with generated furnishings.')
 const list=inventory(units[site.key],level)
 const open=unit=>enter(site,level,unit)
 drawUnits(list,sheet,open)
 for(const room of list)item(room.name,room.dims.map(n=>Math.round(n)).join(' × ')+' m',()=>open(room))
 route('Map data © OpenStreetMap contributors','https://www.openstreetmap.org/copyright')
}
function enter(r,f,unit){
 close()
 site=r;level=clamp(Math.trunc(f)||initial(r),1,floors(r).length)
 map=plan(r,level,unit)
 view.set(map)
 const k=kit(view.room,map.canal||map.kind==='gallery')
 if(map.kind==='suite')outlook(k,r,level,lap,sites)
 player=map.canal?venice(view.room,k,map):build(view.room,k,map)
 if(!unit)portals(k)
 k.finish()
 move(0,0);Object.assign(p,map.spawn)
 nowSite=null;updateHUD()
 document.title=r.name+' · Inside the Strip'
 if(!reduce)canvas.animate([{opacity:.2},{opacity:1}],{duration:440})
}
function board(d){
 close()
 move(0,d===1?26.4:-10.4,d===1?0:Math.PI)
 ride=d;p.boat=d;p.pitch=.025
}
function dock(){
 const north=p.z<8
 move(0,north?-16:32,north?0:Math.PI)
}
function elevator(){
 menu(nowSite.name)
 const levels=floors(nowSite)
 if(inventory(units[site.key],level).length)item('Mapped rooms','Open plan',survey)
 node('small','Elevator  ·  Lap '+lap)
 if(nowSite.top){
  const top=route('Roof terrace',outside(nowSite,lap,true))
  top.id='terrace';node('span',Math.round(nowSite.top.h)+' m   ·   Jump',top)
 }
 if(nowSite.type==='resort'&&levels.length>2){
  node('small','Guest suites')
  const grid=node('div');grid.className='grid'
  for(let i=3;i<=levels.length;i++){
   const b=item(String(i),'',()=>enter(nowSite,i),grid)
   b.dataset.floor=i;b.setAttribute('aria-current',level===i)
  }
 }
 levels.forEach((title,i)=>{
  if(nowSite.type==='resort'&&i>1)return
  const b=item((i+1)+'   ·   '+title,level===i?'Here':'Go',()=>enter(nowSite,i+1))
  b.dataset.floor=i+1;b.setAttribute('aria-current',level===i+1)
 })
 if(nowSite.type==='resort')route(nowSite.key==='flamingo'?'Play at the Flamingo':'Visit Flamingo tables',link(nowSite.key))
 route('Outside · '+nowSite.name,outside(nowSite,lap))
}
function directory(){
 menu('Inside the Strip')
 const q=node('input');q.placeholder='Find a building, hotel or shop';q.type='search'
 const results=node('div')
 const sorted=sites.slice().sort((a,b)=>+!!b.source-+!!a.source||a.s-b.s)
 function filter(){
  results.replaceChildren()
  const list=sorted.filter(r=>(r.name+' '+titles[r.type]+' '+r.key).toLowerCase().includes(q.value.trim().toLowerCase()))
  node('small',list.length+' addresses · south to north by group',results)
  for(const r of list){
   const line=node('div','',results);line.className='item'
   const detail=units[r.key]?'Room map':r.source?'Reference':(r.s/1000).toFixed(2)+' km'
   const b=item(r.name,detail,()=>enter(r,initial(r)),line)
   b.dataset.hotel=r.key
   route('Street',outside(r,lap),line)
  }
 }
 filter();q.oninput=filter
}
function guide(){
 menu('Walk the Strip')
 node('small',nowSite.name+' · Lap '+lap)
 node('p','Drag to look around. Walk with the thumbstick or WASD. Hold Shift to run. Use the highlighted action or press E. Tap the compass for the floor plan and shortcuts.')
 node('p','Use the elevator to change levels or get onto a roof. Walk off the edge to start a freefall. The second lap keeps you on the opposite face of the Strip.')
 node('small',nowSite.source?'Map reference · adapted layout':'Generated interior')
 node('p','This is a fictional interpretation. Public maps inform selected rooms, connections and landmarks. Distances, shops and room layouts are simplified or invented. The guest floors and terrace stops are generated. These spaces are for play only.')
 if(nowSite.source){const a=route('View public reference',nowSite.source);a.target='_blank';a.rel='noopener noreferrer'}
 route('Map credits and methods','assets/data.txt')
}
function drawMap(c,mini){
 const {w,l,canal,walls,points}=map,g=c.getContext('2d'),a=c.width,b=c.height
 const scale=mini?6.4:Math.min(a/(2*w+2),b/(2*l+2))
 g.fillStyle='#1b1423';g.fillRect(0,0,a,b);g.save()
 g.translate(a/2,b/2);g.scale(scale,scale)
 if(mini){g.rotate(-p.yaw);g.translate(-p.x,-p.z)}
 g.fillStyle='#765666';g.fillRect(-w,-l,2*w,2*l)
 g.fillStyle='#3b2d40';g.fillRect(-w+.28,-l+.28,2*w-.56,2*l-.56)
 if(canal){
  g.fillStyle='#007b8c';g.fillRect(-3.75,-14,7.5,44)
  g.beginPath();g.arc(0,-27.5,3,0,7);g.fill()
  g.fillStyle='#cc9456'
  for(const z of bridges)g.fillRect(-5,z-1.48,10,2.96)
 }
 g.fillStyle='#b4887c'
 for(const [x,z,r,d] of walls)g.fillRect(x,z,r-x,d-z)
 g.fillStyle='#ffdb89'
 for(const {x,z} of points){g.beginPath();g.arc(x,z,.74,0,7);g.fill()}
 g.translate(p.x,p.z);g.rotate(p.yaw);g.fillStyle='#8df8df';g.strokeStyle='#170d18';g.lineWidth=.25
 g.beginPath();g.moveTo(0,-1.83);g.lineTo(-1.17,1.39);g.lineTo(0,.88);g.lineTo(1.17,1.39);g.closePath();g.fill();g.stroke();g.restore()
}
function floorMap(){
 menu(zone(nowSite,level,p.z))
 if(inventory(units[site.key],level).length)item('Mapped rooms','Open plan',survey)
 const c=node('canvas');c.width=490;c.height=515;drawMap(c,false)
 node('small','Gold · stops      /      Mint · you')
 if(map.canal)item('Grand Canal','Ride gondola',()=>board(p.z<8?-1:1))
 if(map.shared){
  for(const [name,x,z,yaw] of map.canal?[['The Venetian',0,33,0],['Rialto crossing',0,16,0],['St. Mark’s Square',5,2,0],['Waterfall Atrium',0,-20,0],['The Palazzo',4.7,-33,Math.PI]]:[['The Venetian',0,30,0],['Restaurant Row',0,0,0],['The Palazzo',0,-30,Math.PI]])
   item(name,'Walk here',()=>{close();move(x,z,yaw)})
 }
 for(const point of map.points)if(point.action!=='game'&&point.name!=='Ride gondola'&&map.open(point.x,point.z)){
  item(point.name,'Go here',()=>{close();move(point.x,point.z,point.yaw)})
 }

 if(connected(nowSite.key).length)node('small','Connected properties')
 for(const key of connected(nowSite.key))item(get(key).name,'Enter',()=>enter(get(key),initial(get(key))))
 item('Reset view','',()=>enter(nowSite,level))
}
function updateHUD(){
 const r=get(propertyAt(site.key,level,p.z))
 if(nowSite!==r){
  nowSite=r
  $('h1').textContent=r.name
  $('#street').href=outside(r,lap)
  $('#levels span').textContent='Level '+level
  history.replaceState(null,'',indoor(r.key,lap,level))
 }
 const name=map.unit?.name||zone(r,level,p.z)
 if($('#zone').textContent!==name)$('#zone').textContent=name
 let near
 for(const v of map.points){
  const d=Math.hypot(p.x-v.x,p.z-v.z)
  if(d<v.r&&(!near||near.d>d))near={...v,d}
 }
 if(map.unit)near={name:'Back to floor',action:()=>enter(site,level)}
 else if(!near&&units[site.key])near={name:'Mapped rooms',action:survey}
 if(p.boat)near={name:'Leave gondola',action:dock}
 const b=$('#use')
 b.hidden=!near
 if(near&&b.textContent!==near.name)b.textContent=near.name
 act=near?.room?()=>move(...near.room):near?.action==='game'?()=>location.href=link(r.key):near?.action
 drawMap($('#radar canvas'),true)
}
function hide(){$('#hud').hidden=!$('#hud').hidden;stop();releasePointers()}
function controls(){
 $('#close').onclick=close;dlg.onclick=e=>{
  if(e.target!==dlg)return
  const {left,right,top,bottom}=dlg.getBoundingClientRect()
  if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)close()
 }
 $('#use').onclick=()=>act?.()
 $('#help').onclick=guide;$('#places').onclick=directory;$('#map').onclick=$('#radar').onclick=floorMap
 $('#heist').onclick=()=>location.href='?heist&hotel='+nowSite.key+(lap===2?'&lap=2':'')
 $('#hide').onclick=hide;$('#levels').onclick=elevator
 inputGuard(stop)
 bindStick(joy,()=>{},e=>{
  const r=joy.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
  const f=Math.max(r.width*.32,Math.hypot(x,y))
  stick=[x/f,-y/f];joy.firstElementChild.style.transform='translate('+stick[0]*23+'px,'+(-stick[1]*23)+'px)'
 },()=>{stick=[0,0];joy.firstElementChild.style.transform='none'},advance)
 canvas.onpointerdown=e=>{
  if(e.button||looking)return
  const a=looking={id:e.pointerId,x:e.clientX,y:e.clientY,d:0}
  capture(canvas,e,ev=>{
   looking=null
   if(a.d<6&&ev?.type==='pointerup'&&$('#hud').hidden)hide()
  })
 }
 canvas.onpointermove=e=>{
  if(!looking||e.pointerId!==looking.id)return
  const dx=e.clientX-looking.x,dy=e.clientY-looking.y
  looking.d+=Math.abs(dx)+Math.abs(dy);looking.x=e.clientX;looking.y=e.clientY
  p.yaw-=dx*.005;p.pitch=clamp(p.pitch+dy*.004,-1.41,1.41);dirty=true
 }
 window.onkeydown=e=>{
  if(dlg.open||e.ctrlKey||e.metaKey||e.altKey)return
  if(e.repeat)return
  advance(performance.now())
  if(e.code==='KeyM')floorMap()
  else if(e.code==='KeyL')elevator()
  else if(e.code==='KeyE')act?.()
  else if(e.code==='KeyH'||e.code==='Escape'&&$('#hud').hidden)hide()
  else keys.add(e.code)
 }
 window.onkeyup=e=>{advance(performance.now());keys.delete(e.code)}
 window.onresize=()=>{view.resize();dirty=true}
}
function advance(now){
 const dt=clamp((now-prev)*.001,0,.2);prev=now
 if(!map||dlg.open||document.hidden)return
 const key=(a,b)=>+(keys.has('Key'+a)||keys.has('Arrow'+b))
 const speed=keys.has('ShiftLeft')||keys.has('ShiftRight')?8:3.6
 const x=(key('D','Right')-key('A','Left'))*speed+stick[0]*5.7
 const z=(key('W','Up')-key('S','Down'))*speed+stick[1]*5.7
 if(p.boat){
  p.z-=dt*ride*2.7
  if(p.z<=-10.4||p.z>=26.4)if(ride*p.z<0)dock()
  dirty=true
 }else if(x||z){
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw)
  walkFloor(map,p,(x*c+z*s)*dt,(x*s-z*c)*dt)
  dirty=true
 }
 if(!reduce){t+=dt;dirty=true}
}
function frame(now){
 requestAnimationFrame(frame)
 const begin=performance.now()
 advance(now)
 if(!dirty||dlg.open||document.hidden){adapt(now,false);return}
 const q=adapt(now);if(q!==renderScale)view.resize(renderScale=q)
 const work=performance.now()-begin
 player?.(t,p);view.draw(p,t);traceFrame('hotel',renderScale,view.stats,work);updateHUD();dirty=false
 $('#loading').hidden=true
}
if(query.has('heist'))await import('./heist.js')
else try{
 [sites,units]=await Promise.all(['addresses','rooms'].map(async name=>(await fetch('assets/'+name+'.json')).json()))
 view=theater(canvas);controls()
 enter(get(query.get('hotel')),+query.get('floor'))
 frame(performance.now());performance.mark('controls-ready')
 if(query.has('browse'))directory()
 else if(query.has('lift'))elevator()
}catch(e){
 console.error(e);$('#loading').textContent='The interior could not open. '
 route('Return to the Strip','./?walk',$('#loading'))
}

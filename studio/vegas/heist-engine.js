// The job is a deterministic sequence of floors. Only the game controller
// changes floors. No street links or directory shortcuts while carrying loot.
import {devices,sample,detect} from './heist-security.js'
import {inventory} from './mapped.js'
import {floors,twins} from './interiors.js'
import {rng} from './hall-kit.js'

export const prizes=[
 ['The Blue Hour','sapphire',0x36cbff],['The Red Queen','ruby',0xf52a68],
 ['The Green Flash','emerald',0x39eead],['The Last Sun','sunstone',0xffb43b],
 ['The Pink Moon','rose diamond',0xff6aca],['The Violet Star','amethyst',0xa880ff]
]
export const ranks=['Scout','Switch','High stakes']
const choose=(a,r)=>a[Math.floor(a.length*r())]
function shuffle(a,r){
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(r()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function contract(site,risk,seed,rooms){
 const rand=rng(seed^0x351d591)
 const job={site,risk,seed,prize:prizes[seed%prizes.length],legs:[]}
 const add=(level,unit)=>job.legs.push({level,unit,seed:Math.floor(rand()*0x7fffffff)})
 if(rooms[site.key]){
  const list=floors(site).flatMap((_,i)=>inventory(rooms[site.key],i+1)
   .filter(u=>u.dims[0]>=12&&u.dims[1]>=24).map(unit=>({unit,level:i+1})))
  shuffle(list,rand)
  for(const u of list.slice(0,risk?2:1))add(u.level,u.unit)
 }else if(site.type==='resort'){
  add(twins(site.key)?2:rand()<.5?1:2)
  if(risk===2)add(job.legs[0].level===1?2:1)
  if(risk)add(3+Math.floor(rand()*(site.levels-2)))
 }else add(1)
 return job
}
// A half-metre lattice is fine enough for the narrow guest room doors.
// Flood only the component containing the entrance. Sight-line smoothing
// always checks the actual collision geometry, including the canal banks.
export function navigation(map,start){
 const width=Math.ceil(4*map.w)+1, height=Math.ceil(4*map.l)+1
 const N=width*height,dx=Math.floor(width/2),dz=Math.floor(height/2)
 const point=i=>({x:(i%width-dx)*.5,z:(Math.floor(i/width)-dz)*.5})
 function clear(a,b){
  const n=Math.ceil(distance(a,b)*9)
  for(let j=1;j<=n;j++){
   const t=j/n
   if(!map.open(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false
  }
  return true
 }
 const valid=new Uint8Array(N),seen=new Uint8Array(N),step=[1,-1,width,-width]
 for(let i=0;i<N;i++){
  const p=point(i)
  valid[i]=+map.open(p.x,p.z)
 }
 const buffer=new Int32Array(N),prev=new Int32Array(N)
 const nearest=(p,nodes,visible)=>{
  let best=Infinity,id=-1
  for(const i of nodes){
   const v=point(i),d=(p.x-v.x)**2+(p.z-v.z)**2
   if(d<best&&(!visible||(d<2&&clear(p,v)))){best=d;id=i}
  }
  return id
 }
 const first=nearest(start,Array.from(valid.keys()).filter(i=>valid[i]),true)
 if(first<0)throw Error('No entrance on this floor')
 function flood(from,goal=-1){
  seen.fill(0)
  let count=1
  buffer[0]=from;seen[from]=1;prev[from]=-1
  for(let i=0;i<count;i++){
   const a=buffer[i]
   if(a===goal)break
   for(const k of step){
    const b=a+k
    if(!valid[b]||seen[b])continue
    // A parapet starts between two otherwise open grid samples.
    if(map.canal&&!clear(point(a),point(b)))continue
    seen[b]=1;prev[b]=a;buffer[count++]=b
   }
  }
  return buffer.slice(0,count)
 }
 const nodes=flood(first),space=Array.from(nodes,point)
 function path(a,b){
  const i=nearest(a,nodes,true),j=nearest(b,nodes,false)
  if(i<0||j<0)return []
  const end=point(j),dest=distance(b,end)<.72&&map.open(b.x,b.z)&&clear(end,b)?b:end
  if(clear(a,dest))return [dest]
  flood(i,j)
  const backward=[dest]
  for(let k=j;k!==-1;k=prev[k])backward.push(point(k))
  const route=[]
  for(let k=backward.length-1;k>=0;){
   const here=route.at(-1)||a
   let next=0
   while(next<=k&&!clear(here,backward[next]))next++
   if(next>k)return []
   route.push(backward[next]);k=next-1
  }
  return route
 }
 return {path,space,clear}
}

function clueFor(gates,map,rand){
 const order=(fn)=>gates.slice().sort((a,b)=>fn(a)-fn(b))
 const options=[]
 const byZ=order(a=>a.z)
 const offer=(target,clue)=>options.push({target,clue})
 const closest=(p,name)=>{
  const by=order(a=>distance(a,p))
  const d=i=>distance(by.at(i),p)
  if(d(1)-d(0)>2)offer(by[0],'Choose the case closest to '+name+'.')
  if(d(-1)-d(-2)>2)offer(by.at(-1),'Take the case farthest from '+name+'.')
 }
 if(map.canal){
  closest({x:0,z:-27.5},'the fountain')
  closest({x:0,z:16},'the south bridge')
  closest({x:0,z:-7},'the north bridge')
  for(const bank of [-1,1]){
   const group=byZ.filter(a=>Math.sign(a.x)===bank)
   const side=bank<0?'west':'east'
   if(group.length===1)offer(group[0],'Only one case is on the '+side+' bank. Find it.')
   else if(group.length>1)offer(group[0],'Find the northernmost case on the '+side+' bank.')
  }
 }else if(map.kind==='suite'){
  for(const g of gates){
   const opposite=g.number+(g.x<0?1:-1)
   offer(g,'Find the case across the hall from suite '+opposite+'.')
  }
 }else{
  for(let i=0;i<byZ.length;i++){
   const v=byZ[i]
   const rank=['first','second','third','fourth'][i]
   if(i===0||i===byZ.length-1)continue
   offer(v,'Count from the north wall. Take the '+rank+' case.')
  }
  for(const side of [-1,1]){
   const group=byZ.filter(a=>Math.sign(a.x)===side)
   if(group.length>=2)offer(group.at(-1),'On the '+(side<0?'west':'east')+' side, find the case farthest south.')
  }
  closest({x:0,z:0},'the center of the floor')
 }
 return choose(options,rand)
}
function placements(map,nav,count,rand,start){
 const {l,w,kind}=map
 if(kind==='suite'){
  const rows=shuffle([0,1,2,3,4],rand).slice(0,count)
  return rows.map((j,i)=>{
   const side=(i%2?1:-1)
   return {x:4*side,z:-12.85+j*6.3,number:map.level*100+j*2+(side===1?2:1)}
  })
 }
 if(map.canal){
  const d=rand()<.5?-1:1
  const zs=count===3?[-20,-1,22]:[-20,-11,6,23]
  return zs.map((z,i)=>({x:d*(i%2?-5.7:5.7),z:z+rand()*2-1}))
 }
 const pts=[],d=rand()<.5?-1:1
 const pool=nav.space.filter(({x,z})=>Math.abs(x)<w-1&&Math.abs(z)<l-1&&
  [0,1,2,3].every(i=>map.open(x+.48*Math.cos(i*Math.PI/2),z+.48*Math.sin(i*Math.PI/2))))
 for(let i=0;i<count;i++){
  const goal={x:(i%2?d:-d)*w*(.25+rand()*.46),z:l*(-.77+1.46*(i+rand()*.28)/(count-.7))}
  let best=Infinity,p
  for(const v of pool){
   if(distance(v,start)<3||pts.some(u=>Math.abs(u.z-v.z)<2.6))continue
   const dist=distance(v,goal)
   if(dist<best){p=v;best=dist}
  }
  if(!p)throw Error('No open case position')
  pts.push({...p})
 }
 return pts
}
export function indexWalls(m){
 const {walls,w,l}=m
 if(m.canal||walls.length<8)return
 const ix=x=>Math.floor((x+w)/4),iz=z=>Math.floor((z+l)/4)
 const cols=ix(w)+1,boxes=Array.from({length:cols*(iz(l)+1)},()=>[])
 for(const [a,b,c,d] of walls){
  const box=[a-.26,b-.26,c+.26,d+.26]
  for(let i=Math.max(0,ix(box[0]));i<=Math.min(ix(box[2]),ix(w));i++)
   for(let j=Math.max(0,iz(box[1]));j<=Math.min(iz(box[3]),iz(l));j++)boxes[i+j*cols].push(box)
 }
 m.open=(x,z)=>{
  if(Math.abs(x)>w-.36||Math.abs(z)>l-.38)return false
  for(const b of boxes[ix(x)+iz(z)*cols])if(x>b[0]&&x<b[2]&&z>b[1]&&z<b[3])return false
  return true
 }
}

export function prepare(job,index,map){
 indexWalls(map)
 const rand=rng(job.legs[index].seed)
 const start=map.kind==='suite'?{x:0,z:14,yaw:0,pitch:0}:{...map.spawn}
 const nav=navigation(map,start)
 const last=index===job.legs.length-1
 const exit=map.canal?{x:4.8,z:-33}:{x:0,z:map.l-1.2}
 // A portal can move to the closest reachable point on a furnished floor.
 const end=nav.path(start,exit).at(-1)
 const drop={x:end.x,z:end.z,id:last?'OUT':'LIFT'}
 const cases=shuffle(placements(map,nav,job.risk?4:3,rand,start),rand)
 cases.forEach((c,i)=>{c.id='ABCD'[i]})
 const {target,clue}=clueFor(cases,map,rand)
 const hazards=devices(map,job.risk,rand,cases,start,drop)
 return {map,nav,start,cases,drop,target,clue,hazards,last,index}
}

export function run(job){
 const s={job,index:0,phase:'search',alarms:0,hints:0,time:0,meters:0,scans:0,freeze:0,leg:null}
 function load(leg){
  s.index=leg.index;s.leg=leg;s.phase='search';s.route=[];s.p={...leg.start}
  s.hinted=false;s.freeze=0;s.notice='';s.foundAt=-Infinity;cancel()
 }
 function tell(text,seconds=2.8){
  s.notice=text;s.until=s.time+seconds
 }
 function cancel(){s.route=[];s.planned=null;s.hold=null;s.crossing=null}
 function cross(){
  if(!s.hold)return
  s.crossing=s.hold;s.hold=null
 }
 // Stop a planned walk just short of a live pulse. The player can wait,
 // commit to the crossing or pick a different route. Manual movement is free.
 function approach(p,next){
  for(const beam of s.leg.hazards){
   if(beam.type!=='pulse')continue
   if(Math.abs(beam.z-p.z)>1.5){
    if(s.crossing===beam)s.crossing=null
    continue
   }
   if(s.crossing===beam||Math.abs(p.z-beam.z)<.33||p.z===next.z)continue
   const q=(beam.z-p.z)/(next.z-p.z)
   if(q<0||q>1)continue
   const x=p.x+q*(next.x-p.x)
   if(!beam.spans.some(([a,b])=>x>=a-.24&&x<=b+.24))continue
   const wait=sample(beam,s.time,s.phase==='carry')
   if(wait.hot||wait.remaining<.42){s.hold=beam;return}
   s.crossing=beam
  }
 }
 function select(p){
  if(!s.leg||s.freeze>0||!['search','carry'].includes(s.phase))return
  const candidates=s.phase==='search'?s.leg.cases:[s.leg.drop]
  const mark=candidates.find(c=>c===p)
  const route=s.leg.nav.path(s.p,p)
  if(!route.length)return
  cancel();s.route=route;s.planned=mark;s.notice=''
 }
 function nearby(){
  const candidates=s.phase==='search'?s.leg.cases:[s.leg.drop]
  return candidates.find(c=>!c.empty&&distance(c,s.p)<=1.95&&s.leg.nav.clear(c,s.p))
 }
 function alarm(text){
  if(s.freeze>0)return
  s.alarms++;s.freeze=1.15
  cancel();tell(text+'  ·  '+s.alarms+' / 3 alarms')
  if(s.alarms===3)s.phase='caught'
 }
 function miss(){
  if(s.phase!=='transfer')return
  if(++s.alarms>=3)s.phase='caught'
 }
 function hint(){
  if(s.phase!=='search'||s.hinted)return
  s.hinted=true;s.hints++;tell('Case '+s.leg.target.id+' is marked on the plan.')
 }
 function use(){
  if(s.freeze>0||!['search','carry'].includes(s.phase))return
  const c=nearby()
  if(!c)return
  cancel();s.notice=''
  if(c===s.leg.drop){
   s.phase=s.leg.last?'won':'transfer'
  }else if(c!==s.leg.target){
   c.empty=true;alarm('Decoy case')
  }else{
   s.scans++;s.foundAt=s.time;s.phase='carry'
   tell(s.leg.last?'Prize secured. Reach OUT.':'Pass found. Reach the lift.')
  }
 }
 function step(dt,x=0,z=0){
  if(!s.leg||!['search','carry'].includes(s.phase))return
  if(x||z)cancel()
  const {p,leg}=s
  while(dt>1e-6){
   const h=Math.min(dt,.024)
   dt-=h;s.time+=h
   if(s.until<=s.time)s.notice=''
   s.freeze=Math.max(0,s.freeze-h)
   const pos={x:p.x,z:p.z}
   if(s.freeze===0&&!s.hold&&s.route.length)approach(p,s.route[0])
   if(s.freeze===0&&!s.hold){
    if(s.route.length){
     const v=s.route[0],d=distance(v,p),step=Math.min(d,5.6*h)
     if(d>.00001){
      const angle=Math.atan2(v.x-p.x,p.z-v.z)
      p.yaw+=Math.atan2(Math.sin(angle-p.yaw),Math.cos(angle-p.yaw))*Math.min(h*10,1)
      p.x+=(v.x-p.x)*step/d;p.z+=(v.z-p.z)*step/d
      p.pitch*=1-5*h
     }
     if(d<=step+.0001)s.route.shift()
     if(s.planned&&distance(s.planned,p)<1.32&&leg.nav.clear(s.planned,p))cancel()
     if(!s.route.length)s.planned=null
    }else{
     const scale=h/Math.max(1,Math.hypot(x,z))
     const dx=(x*Math.cos(p.yaw)+z*Math.sin(p.yaw))*scale*5.6
     const dz=(x*Math.sin(p.yaw)-z*Math.cos(p.yaw))*scale*5.6
     if(leg.map.open(p.x+dx,p.z))p.x+=dx
     if(leg.map.open(p.x,p.z+dz))p.z+=dz
    }
    s.meters+=distance(p,pos)
   }
   for(const device of leg.hazards){
    const event=detect(device,s,h)
    if(event)alarm(event)
   }
   if(s.phase==='caught')return
  }
 }
 return {s,load,select,cancel,cross,hint,miss,nearby,use,step}
}

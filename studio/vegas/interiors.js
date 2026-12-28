// One surveyed address per door. The two faces share an address, never a lap.
export const twins=k=>k==='venetian'||k==='palazzo'
export const doors=(sites,k)=>sites.find(r=>r.key===k)||sites.find(r=>r.key==='venetian')
export const outside=(r,lap,roof=false)=>'./?door='+r.key+(roof?'&terrace':'')+(lap===2?'&lap=2':'')
export const indoor=(key,lap=1,level=1)=>'inside.html?hotel='+key+'&floor='+level+(lap===2?'&lap=2':'')
export const initial=r=>twins(r.key)?2:1
export const roofId=(site,lap)=>lap===2?(site?.top?.other??site?.top?.id):site?.top?.id
export function closest(sites,s,x,roof,lap=1){
 let best=roof?Infinity:22,hit
 for(const r of sites){
  if(roof&&roofId(r,lap)!==roof.id)continue
  const p=roof?r.top:r
  const d=Math.hypot(s-p.s,x-p.x)
  if(d<best){best=d;hit=r}
 }
 return hit
}
export const titles={resort:'Hotel',shop:'Shop',cafe:'Café',mall:'Shops',garage:'Parking',office:'Offices',expo:'Events',chapel:'Chapel',theater:'Theater',hangar:'Hangar',home:'Residence',arcade:'Pinball arcade',station:'Station platform'}
const atria={bellagio:'Conservatory',luxor:'Pyramid atrium',paris:'Le Boulevard',caesars:'Roman court',flamingo:'Garden promenade',wynn:'Floral atrium',encore:'Garden court',mgm:'Grand arcade',ny:'Village streets',cosmo:'Chandelier lounge',strat:'Observation lounge'}
export function floors(site){
 const {key,type,levels}=site
 if(type==='resort'){
  const list=['Lobby & casino',twins(key)?'Grand Canal Shoppes':atria[key]||'Shopping arcade']
  for(let i=3;i<=levels;i++)list.push('Guest suites')
  return list
 }
 if(type==='garage')return Array.from({length:Math.min(levels,9)},(_,i)=>'Parking '+(i+1))
 if(key==='fashion')return ['Fashion Show','Upper gallery','Food court']
 if(key==='convention')return ['Beach level','Casino level','Conference level','Upper meeting rooms']
 if(key==='expo')return ['Exhibit halls','Expo halls','Ballrooms','Meeting rooms','Conference suites']
 if(key==='sphere'||key==='arena')return ['Main concourse','Auditorium']
 return [titles[type]]
}
export function floorKind(site,level){
 if(site.type==='resort')return level>2?'suite':level===2?twins(site.key)?'canal':'gallery':'casino'
 return site.type
}
export function propertyAt(key,level,z){
 return twins(key)&&level<=2?(z<-15?'palazzo':'venetian'):key
}
export function zone(site,level,z){
 if(twins(site.key)&&level<=2){
  if(level===1)return z<-15?'Palazzo casino':z<8?'Restaurant Row':'Venetian casino'
  return z<-15?'Waterfall Atrium':z<7?'St. Mark’s Square':'Grand Canal'
 }
 return floors(site)[level-1]
}
export const bridges=[16,-7]
export const onBridge=z=>bridges.some(b=>Math.abs(z-b)<=1.48)
export const arch=x=>Math.abs(x)>=5.4?0:1.94*Math.cos(x*Math.PI/10.8)**2
export const altitude=(x,z)=>onBridge(z)?arch(x):0
// All visible furniture registers its collision footprint with the active floor.
export function plan(site,level,unit){
 if(unit)site={...site,name:unit.name,dims:unit.dims,type:site.type==='mall'?'shop':'expo'}
 const kind=floorKind(site,level),canal=kind==='canal',shared=twins(site.key)&&level<=2
 const small=['home','shop','cafe','office','chapel'].includes(kind)
 const wide=['hangar','garage','expo','theater','arcade','station'].includes(kind)
 const clamp=(n,min,max)=>Math.max(min,Math.min(n,max))
 const w=unit?clamp(unit.dims[0]/2,kind==='expo'?7.5:5.5,35):canal?11:kind==='suite'?10:small?clamp(site.dims[0]/2,5,10):wide?15:clamp(site.dims[0]/2,9,14)
 const l=unit?clamp(unit.dims[1]/2,7,60):shared?38:kind==='suite'?17:small?clamp(site.dims[1]/2,7,15):wide?24:clamp(site.dims[1]/2,13,26)
 const walls=[],points=[]
 const block=(x,z,dx,dz)=>walls.push([x-dx/2,z-dz/2,x+dx/2,z+dz/2])
 const spot=(x,z,name,action,yaw=0,r=2.6)=>points.push({x,z,name,action,yaw,r})
 function open(x,z){
  if(Math.abs(x)>w-.36||Math.abs(z)>l-.38)return false
  if(canal){
   if(onBridge(z)){
    if(Math.abs(x)<5.43&&bridges.every(b=>Math.abs(z-b)>1.22))return false
   }else if(Math.abs(x)<4.14&&z>-14.5&&z<30.5)return false
   if(Math.hypot(x,z+27.5)<3.22)return false
  }
  return !walls.some(([a,b,c,d])=>x>a-.26&&x<c+.26&&z>b-.26&&z<d+.26)
 }
 const end=site.key==='palazzo'&&shared?-1:1
 const spawn={x:canal&&end<0?4.7:0,z:end*(l-(canal?4.1:3.6)),yaw:end===1?0:Math.PI,pitch:canal?.045:0}
 if(kind==='suite')Object.assign(spawn,{x:0,z:13,yaw:0})
 return {site,level,kind,unit,canal,shared,w,l,walls,points,block,spot,open,spawn}
}
export function walkFloor(map,p,dx,dz){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.13))
 for(let i=0;i<n;i++){
  if(map.open(p.x+dx/n,p.z))p.x+=dx/n
  if(map.open(p.x,p.z+dz/n))p.z+=dz/n
 }
}
export const links=[['venetian','palazzo'],['venetian','expo'],['expo','sphere'],['wynn','encore'],['wynn','palazzo'],['ti','fashion'],['ti','venetian'],['mandalay','convention'],['mandalay','luxor'],['luxor','excalibur'],['excalibur','ny'],['ny','mgm'],['ny','park'],['park','aria'],['aria','crystals'],['aria','vdara'],['vdara','bellagio'],['bellagio','cosmo'],['bellagio','caesars'],['caesars','shops'],['paris','horseshoe'],['flamingo','linq'],['linq','harrahs']]
export const connected=key=>links.filter(v=>v.includes(key)).map(([a,b])=>a===key?b:a)

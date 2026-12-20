import {section,recess,inTract,tractName,UPSTREAM,OUTLET} from './tract.js';
import {Vector3} from 'three';
export const stations=[
 [0,0,10],[0,0,1],[0,0,-5],[0,0,-13],[-6,-1,-19],[-7,1,-26],[-2,2,-33],[3,1,-36],
 [6,1.5,-18],[7,2,-24],[3,-1,-30],[-11,-3,-23],[-12,-3.5,-29],[12,0,-29],[11,-1,-34],
 [8,2,-40],[7,3,-45],[-2,-1,-42],[-5,-1,-48],[0,1,-54],[0,1,-60],[-8,1,-40]
].map(a=>new Vector3(...a));
export const routes=[[0,1,2,3,4,5,6,7,17,18,19,20],[3,8,9,10,7],[4,11,12],[9,13,14],[7,15,16],[17,21]];
// The original 22 indices belong to saved swims and the proof. Add the
// lumen as a separate survey. The mine ends at 20, facing across the gut.
const station=v=>stations.push(new Vector3(...v))-1;
const axis=x=>{const a=section(x);return station([x,a.y,a.z])};
export const junction=axis(0);
export const upstream=[junction],downstream=[junction];
for(let x=-3;x>=UPSTREAM+3;x-=3)upstream.push(axis(x));
for(let x=3;x<=OUTLET;x+=3)downstream.push(axis(x));
export const outlet=downstream.at(-1);
const pocket=station(recess);
export const tractRoutes=[[20,station([0,1,-66]),junction,pocket],upstream,downstream];
export const goals=[
 {at:junction,name:'Junction',detail:'Signal home in the open current'},
 {at:upstream.at(-1),name:'Ileum',detail:'Upstream · living algae'},
 {at:pocket,name:'Cecum',detail:'Blind sac · still water'},
 {at:downstream[11],name:'Colon',detail:'Downstream · the long bend'},
 {at:outlet,name:'Outlet',detail:'Through the rectum to sea'},
 {at:1,name:'Ancestown',detail:'Back through the mines'}
];
const edges=[];

for(let r of [...routes,...tractRoutes])for(let i=1;i<r.length;i++){
 const a=r[i-1],b=r[i];edges.push([a,b,stations[a].distanceTo(stations[b])]);
}
export const lamps=[
 {at:12,name:'Ada',cut:'Widow’s pocket',line:'My sister knows this flash. Ada used to mind us while our mothers moulted.'},
 {at:14,name:'Molt',cut:'The blind sac',line:'Molt scratched a tally on her lamp. One notch for each roof she cut from a friend.'},
 {at:21,name:'Rill',cut:'The old nursery',line:'Rill kept the nursery warm. There are still eggs clinging to his wick.'},
 {at:16,name:'Veer',cut:'The false dawn',line:'Veer died facing the light. It was his own reflection in a blister.'}
];
export const marks=[...lamps,...goals];
const distances=new Map();
for(const goal of [20,...marks.map(l=>l.at)]){
 const dist=stations.map(()=>1e8);dist[goal]=0;
 for(let k=0;k<stations.length;k++)for(let [a,b,d] of edges){
 dist[a]=Math.min(dist[a],dist[b]+d);dist[b]=Math.min(dist[b],dist[a]+d)
 }
 distances.set(goal,dist);
}
// Find the closest cut, then walk 3.7 body lengths along the shortest
// route to the selected destination. In the lumen the swimmer can read the tide.
export function route(p,goal=outlet){
 const dist=distances.get(goal);
 let min=Infinity,foot,to,remain=Infinity;
 for(let [i,j,d] of edges){
   let a=stations[i], b=stations[j];
   let prog=Math.max(0,Math.min(1,p.clone().sub(a).dot(b.clone().sub(a))/(d*d)));
   let pt=a.clone().lerp(b,prog),r=p.distanceTo(pt);
   let l1=prog*d+dist[i],l2=(1.-prog)*d+dist[j];
   if(r<min-.02||Math.abs(min-r)<.02&&Math.min(l1,l2)<remain){
    min=r;foot=pt;remain=Math.min(l1,l2);to=l1<l2?i:j;
   }
 }
 let target=stations[to],l=foot.distanceTo(target),reach=Math.max(1.25,3.8-min*.82);
 if(l<reach&&to!==goal){
  let pick=-1,best=1e8;
  for(let [i,j,d] of edges){
   if(i!==to&&j!==to)continue;
   let other=i===to?j:i;
   if(dist[other]+d<best){pick=other;best=dist[other]+d}
  }
  return {p:target.clone().lerp(stations[pick],Math.min(1,(reach-l)/target.distanceTo(stations[pick]))),remain};
 }
 return {p:foot.lerp(target,Math.min(1,reach/Math.max(.001,l))),remain}
}
export function location(p){
 if(inTract(p))return tractName(p);
 if(p.z> -4)return 'Ancestown';
 if(p.z> -12)return 'The windward teeth';
 if(p.z> -17)return 'The cleft';
 if(p.x < -9)return 'Widow’s pocket';
 if(p.x >9)return 'The blind sac';
 if(p.z > -33)return p.x<0?'The suture':'The gullet mine';
 if(p.z > -38)return 'The second throat';
 if(p.x>4)return 'The false dawn';
 if(p.x< -5.5&&p.z> -44)return 'The old nursery';
 if(p.z> -51)return 'The pilgrim cut';
 return 'The mine mouth';
}

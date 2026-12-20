import {V} from './world.js';
export const stations=[
 [0,0,11],[0,0,1],[0,0,-5],[0,0,-13],[-6,-1,-19],[-7,1,-26],[-2,2,-33],[3,1,-36],
 [6,1.5,-18],[7,2,-24],[3,-1,-30],[-11,-3,-23],[-12,-3.5,-29],[12,0,-29],[11,-1,-34],
 [8,2,-40],[7,3,-45],[-2,-1,-42],[-5,-1,-48],[0,1,-54],[0,1,-60],[-8,1,-40]
].map(a=>V(...a));
export const routes=[[0,1,2,3,4,5,6,7,17,18,19,20],[3,8,9,10,7],[4,11,12],[9,13,14],[7,15,16],[17,21]];
const edges=[];
const dist=stations.map(()=>1e8);dist[20]=0;
for(let r of routes)for(let i=1;i<r.length;i++){
 const a=r[i-1],b=r[i];edges.push([a,b,stations[a].distanceTo(stations[b])]);
}
for(let k=0;k<stations.length;k++)for(let [a,b,d] of edges){
 dist[a]=Math.min(dist[a],dist[b]+d);dist[b]=Math.min(dist[b],dist[a]+d)
}
// Find the closest cut, then walk 3.7 body lengths along the shortest
// route to the vent. Only a hired pilot reveals this to the swimmer.
export function route(p){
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
 if(l<reach&&to!==20){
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
 if(p.z> -4)return 'Ancestown';
 if(p.z> -12)return 'The windward teeth';
 if(p.z> -17)return 'The cleft';
 if(p.x < -9)return 'Widow’s pocket';
 if(p.x >9)return 'The blind sac';
 if(p.z > -33)return p.x<0?'The suture':'The gullet mine';
 if(p.z > -38)return 'The second throat';
 if(p.x>4)return 'The false dawn';
 if(p.z> -51)return 'The pilgrim cut';
 return 'The salt vent';
}

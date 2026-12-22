// Genealogy and trait descriptions shared by the browser and archived exports.
export const keys='id parent generation vent patch children shift breadth valve threshold coat modules carbon reserve packets oxygen calcite temp exposures'.split(' ');
export const reefKeys='generation vent settlers live oxygen calcite packets heat outlet'.split(' ');
export const cases={
 diverse:{title:'Six vents',caption:'Different temperatures, limited exchange.'},
 reversal:{title:'Reverse the vents',caption:'The six environments swap ends after generation 42.',pulse:1},
 mixed:{title:'Open currents',caption:'Half the settlement slots draw from the global pool.',migration:.5},
 uniform:{title:'Identical habitats',caption:'All six sites use the environment of vent D.',uniform:1},
 neutral:{title:'Neutral drift',caption:'Mutations pass to offspring, while all express the founder traits.',blind:1},
 fixed:{title:'No mutation',caption:'Every colony inherits an unchanged copy of the founder.',mutation:0}
};
export const defaults={seed:976,mutation:.24,migration:.025,blind:0,uniform:0,cycles:84,pulse:0,days:16};
export const vents=['A','B','C','D','E','F'];
export const water=[123,152,181,192,202,209];
export const colors=['#6ca7ff','#48dee1','#92edab','#e6da72','#ff9759','#ff5f77'];
export const traits={
 shift:['Thermal shift',-16,16,'°C'],breadth:['Thermal breadth',0,1,''],valve:['Valve strength',0,1,''],
 threshold:['Valve threshold',16,46,'°C'],coat:['Mineral secretion',.15,1.85,'×']
};
export const format=(x,d=1)=>Number(x.toFixed(d)).toLocaleString('en-US',{maximumFractionDigits:d});
export const temp=(node,p)=>node.vent<0?197.24:water[p.uniform?3:p.pulse&&node.generation>p.cycles/2?5-node.vent:node.vent];
const tau=2*Math.PI;
const thermal=['#628bff','#58c7ff','#42efdc','#83f1bd','#dddc91','#ffb066','#fa7958','#ff5b81','#ff82a7'];
function mix(stops,z){
  const t=Math.min(1,Math.max(0,z))*(stops.length-1),i=Math.min(stops.length-2,Math.floor(t));
  return '#'+[1,3,5].map(k=>{
    const val=j=>parseInt(stops[j].slice(k,k+2),16);
    return Math.round(val(i)+(val(i+1)-val(i))*(t-i)).toString(16).padStart(2,'0')
  }).join('')
}
export const palette=Array.from({length:257},(_,i)=>mix(thermal,i/256));
export function color(n,mode='shift'){
  if(!n.generation)return '#fff2c6';
  if(mode==='vent')return colors[n.vent];
  if(mode==='family')return 'hsl('+Math.round((n.family*137.508+114)%360)+',79%,68%)';
  const [,lo,hi]=traits[mode];
  return palette[Math.max(0,Math.min(256,Math.round((n[mode]-lo)*256/(hi-lo))))];
}
export function unpack(raw,count=raw.length/keys.length){
  // Rows stay in birth order. 'kids' always contains the true recorded offspring.
  const nodes=[],levels=[];
  for(let i=0;i<count;i++){
    const k=i*keys.length;
    const item={kids:[],family:0};
    for(let j=0;j<keys.length;j++)item[keys[j]]=raw[k+j];
    if(item.id!==i||item.parent>=i)throw Error('Invalid branch index');
    if(i){
      const parent=nodes[item.parent];parent.kids.push(item);
      item.family=parent.generation?parent.family:i;
    }
    nodes.push(item);(levels[item.generation]??=[]).push(item)
  }
  return {nodes,levels}
}
export function lineage(n,data){
  const path=[];for(let z=n;z;z=data.nodes[z.parent])path.push(z);return path
}
export function formatId(n){return n.id?'C'+String(n.id).padStart(4,'0'):'Founder'}
export function asCSV(arr,columns=keys){
  return [columns.join(','),...arr.map(n=>columns.map(k=>n[k]).join(','))].join('\n')+'\n'
}
export function toNewick(root,g,living=false){
  function sub(n){
    const kids=n.generation<g?n.kids.map(sub).filter(Boolean):[];
    if(living&&!kids.length&&(n.generation!==g||!n.modules))return '';
    return (kids.length?'('+kids.join(',')+')':'')+formatId(n)+(n.id?':1':'')
  }
  const s=sub(root);return s?s+';':''
}
// Per-generation ordering by descent avoids crossings. Dead twigs retain space.
// The radial coordinate is elapsed generations. Azimuth has no physical units.
// Choose the geometry once per completed history. Playback reveals that same tree
// without spinning whole subtrees each time a family loses its last descendant.
function geometry(data,all){
  const g=data.levels.length-1;
  const {levels,nodes}=data;
  const last=levels[g]||[],end=last.at(-1)?.id??nodes.length-1;
  for(let i=end;i>=0;i--){
    const a=nodes[i];a.total=1;
    a.tips=a.generation===g&&a.modules>0?1:0;
    if(a.generation<g)for(const child of a.kids){
      a.tips+=child.tips;a.total+=child.total;
    }
  }
  const rings=[[nodes[0]]];
  for(let j=1;j<=g;j++){
    const ring=[];
    for(const parent of rings[j-1]){
      const ordered=parent.kids.slice().sort((a,b)=>(b.tips-a.tips)||(b.total-a.total)||(a.id-b.id));
      // Keep the longest continuation near the middle of its sisters.
      const block=[];
      for(let k=0;k<ordered.length;k++){
        if(k%2)block.unshift(ordered[k]);else block.push(ordered[k]);
      }
      ring.push(...block);
    }
    rings.push(ring)
  }
  const horizon=84;
  for(const [j,ring] of rings.entries()){
    const r=j/horizon;
    let total=0;
    for(const n of ring){
      n.w=all?1:(n.tips?1.0+1.85*Math.pow(n.tips,.72):.34);
      total+=n.w
    }
    let cur=0;
    for(const n of ring){
      n.xf=(cur+n.w/2)/total;cur+=n.w;
      n.radius=j===0?0:14+394*(.54*r+.46*r**3);
      n.angle=tau*n.xf-Math.PI/2+.085*Math.sin(6*r);
    }
  }
  // Smooth the angles along the tree in both time directions. The radius
  // of each settlement stays fixed. The sibling order is inherited at each split.
  for(let j=g-1;j>=1;j--)for(const n of rings[j]){
    const k=n.kids;
    if(!k.length)continue;
    let sum=0,d=0;
    for(const c of k){const w=n.tips?c.tips:c.total;sum+=c.angle*w;d+=w}
    n.angle=.45*n.angle+.55*sum/d;
  }
  for(let j=1;j<=g;j++){
    // Enforce monotonic sibling order by pooling adjacent angular inversions.
    const blocks=[];
    for(const n of rings[j]){
      const mass=n.tips?10:1;
      let b={angle:n.angle,mass,count:1};
      while(blocks.length&&blocks.at(-1).angle>b.angle){
        const q=blocks.pop();
        b={angle:(b.angle*b.mass+q.angle*q.mass)/(b.mass+q.mass),mass:b.mass+q.mass,count:b.count+q.count};
      }
      blocks.push(b);
    }
    let i=0;
    for(const b of blocks)for(let k=0;k<b.count;k++){
      const n=rings[j][i++];n.angle=.9*b.angle+.1*(tau*n.xf-Math.PI/2);
    }
  }
  for(let j=1;j<=g;j++)for(const n of rings[j]){
    const a=nodes[n.parent],t=j/84;
    const inertia=j<2?0:.85-.57*t**7;
    n.angle=inertia*a.angle+(1-inertia)*n.angle;
    n.angle+=.012*Math.sin(j*.28+3.1*n.angle)*Math.sin(3.14159*t);
    n.x=n.radius*Math.cos(n.angle);n.y=n.radius*Math.sin(n.angle)
  }
  nodes[0].x=nodes[0].y=0;
  return {rings,all}
}
export function layout(data,g,all=false){
  const {nodes}=data;
  if(data.geometry?.all!==all)data.geometry=geometry(data,all);
  const rings=data.geometry.rings.slice(0,g+1);
  const end=data.levels[g]?.at(-1)?.id??nodes.length-1;
  for(let i=end;i>=0;i--){
    const n=nodes[i];
    n.tips=Number(n.generation===g&&n.modules>0);
    if(n.generation<g)for(const c of n.kids)n.tips+=c.tips;
  }
  return {rings,g,tips:nodes[0].tips,clades:rings[1]?.filter(n=>n.tips).length||0,end,all}
}

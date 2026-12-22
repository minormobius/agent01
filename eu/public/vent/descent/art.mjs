import {color,colors,traits,palette,lineage} from './lineage.mjs';
const tau=Math.PI*2,cs=Math.cos,sn=Math.sin;
export const dot=(r,a)=>[r*cs(a),r*sn(a)];
const f=n=>n.toFixed(2);
// A shared vector vocabulary keeps the downloadable print and on-screen geometry aligned.
export function pen(ctx,out=null){
  function path(pts,c,width,opacity=1,fill=false){
    if(!opacity)return;
    if(out){
      const d='M'+pts.map((p,i)=>(i&&p.length===6?'C':'')+p.map(f).join(' ')).join(' ')+(fill?'Z':'');
      out.push('<path d="'+d+'" '+(fill?'fill="'+c+'"':'stroke="'+c+'" stroke-width="'+f(width)+'"')+' opacity="'+f(opacity)+'"/>');return;
    }
    ctx.globalAlpha=opacity;ctx.beginPath();ctx.moveTo(...pts[0]);
    for(let j=1;j<pts.length;j++)if(pts[j].length===2)ctx.lineTo(...pts[j]);else ctx.bezierCurveTo(...pts[j]);
    if(fill){ctx.fillStyle=c;ctx.fill()}else{ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke()}
  }
  function circle(x,y,r,c,alpha=1,width=0){
    if(out){
      out.push('<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" opacity="'+f(alpha)+'" '+(width?'stroke="'+c+'" stroke-width="'+f(width)+'"':'fill="'+c+'"')+'/>');return;
    }
    ctx.globalAlpha=alpha;ctx.beginPath();ctx.arc(x,y,r,0,tau);
    if(width){ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke()}else{ctx.fillStyle=c;ctx.fill()}
  }
  return {path,circle}
}
function edge(a,b){
  const d=(b.radius-a.radius)*.53;
  return [[a.x,a.y],[...dot(a.radius+d,a.angle),...dot(b.radius-d,b.angle),b.x,b.y]]
}
function twig(P,n,c,mode){
  // Fringe length encodes terminal colony size. The outer bead identifies the vent.
  const a=n.angle,len=9+Math.sqrt(n.modules)*1.9,r=n.radius;
  const u=dot(r+len,a);
  P.path([[n.x,n.y],u],c,1.75,.91);
  for(const dir of [-1,1]){
    const m=dir*(.005+n.breadth*.010);
    P.path([dot(r+len*.12,a),[...dot(r+len*.60,a+m*.2),...dot(r+len*.52,a+m),...dot(r+len*.93,a+m)]],c,1.1,.9);
  }
  P.circle(...u,2.5,c);
  P.circle(...dot(r+54,a),3.45,colors[n.vent]||c,.96);
}
export function art(P,data,scene,mode,selected=null,focus=false){
  const {rings,g,all}=scene;
  const chosen=selected&&selected.generation<=g?selected:null;
  const ancestry=chosen?new Set(lineage(chosen,data).map(z=>z.id)):new Set();
  const inside=new Set();
  if(chosen){
    const queue=[chosen];
    while(queue.length){
      const n=queue.pop();inside.add(n.id);if(n.generation<g)queue.push(...n.kids);
    }
  }
  for(let j=1;j<=6;j++){
    const r=14+394*(.54*j/6+.46*(j/6)**3);
    P.circle(0,0,r,'#95bdba',j===6?.28:.17,j===6?1.05:.76);
  }
  for(let i=0;i<168;i++){
    const a=i/168*tau;
    P.path([dot(473,a),dot(i%7?477:485,a)],'#91b9bc',i%7?.85:1.65,i%7?.42:.72)
  }
  P.circle(0,0,473,'#679392',.23,.9);
  let tipCount=0;
  for(const kind of [0,1,2]){
    for(let j=1;j<=g;j++)for(const n of rings[j]){
      const alive=n.tips>0,active=ancestry.has(n.id)||inside.has(n.id);
      if((active?2:alive?1:0)!==kind)continue;
      const p=data.nodes[n.parent];
      const w=alive?1.4+Math.min(6,Math.sqrt(n.tips)*1.12):all?1.55:1.25;
      const c=color(n,mode);
      let a=active?1:alive?.98:all?.68:.38;
      if(focus&&!active)a*=.16;
      const curve=edge(p,n);
      if(alive||active)P.path(curve,c,w*2.3,a*.075);
      P.path(curve,c,active?w+1.35:w,a);
      if(active&&ancestry.has(n.id))P.path(curve,'#fff9de',1.25,.94);
      if(alive&&n.kids.length>=2&&j<g)P.circle(n.x,n.y,w*.8,c,a);
      if(j===g&&n.modules){
        tipCount++;
        if(j>=14&&(active||!focus))twig(P,n,c,mode);
        P.circle(n.x,n.y,active?4.7:3.4,c,a);
      }
    }
  }
  P.circle(0,0,14,'#091b21');P.circle(0,0,12,'#ffdc98',.95,1.7);
  P.circle(0,0,6.2,'#ffdf9d');
  if(chosen){
    P.circle(chosen.x,chosen.y,12,'#051a20',.75,4);
    P.circle(chosen.x,chosen.y,11,'#ffffff',1,2);
    P.circle(chosen.x,chosen.y,5,'#fffcee')
  }
  return tipCount;
}
export function svgTree(data,scene,mode,name){
  const out=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1390" width="1800" height="2085"><rect width="1200" height="1390" fill="#06171e"/>',
    '<g transform="translate(600,702) scale(1.13)" stroke-linecap="round" fill="none">'];
  art(pen(null,out),data,scene,mode);
  const label=traits[mode]?.[0]||(mode==='family'?'Founding family':'Vent');
  const legend=traits[mode]?palette.filter((_,i)=>!(i%4)).map((c,i)=>'<rect x="'+(775+i*4)+'" y="1298" width="4.1" height="8" fill="'+c+'"/>').join('')+
    '<text x="763" y="1308" font-size="18" text-anchor="end">'+traits[mode][1]+traits[mode][3]+'</text><text x="1048" y="1308" font-size="18">'+traits[mode][2]+traits[mode][3]+'</text>':'';
  const beads=scene.g<14?'':colors.map((c,i)=>'<circle cx="'+(855+51*i)+'" cy="1345" r="6" fill="'+c+'"/><text x="'+(867+51*i)+'" y="1350" font-size="16">'+String.fromCharCode(65+i)+'</text>').join('');
  out.push('</g><g font-family="sans-serif" fill="#f0f7ed"><text x="50" y="55" font-size="17" letter-spacing="3" fill="#8edec4">EUROPA 976   /   SPECULATIVE EVOLUTION</text>',
    '<text x="48" y="116" font-family="serif" font-size="54">The vent tree</text><text x="1150" y="101" text-anchor="end" font-size="23">'+name+'</text>',
    '<text x="50" y="1304" font-size="23">'+(scene.end+1).toLocaleString('en-US')+' settlements   ·   '+scene.tips+' living colonies   ·   '+scene.clades+' founding families</text>',legend,beads,
    '<text x="50" y="1350" font-size="17" fill="#a2c2c3">Generation '+scene.g+' / 84   ·   Rings every 14 generations   ·   '+label+'</text></g></svg>');
  return out.join('')
}
// Illustrated portrait. The construction is deterministic given the five expressed traits.
// It is a glyph, not a reconstruction of measured anatomy.
export function specimen(ctx,x,ink,scale=1){
  const {breadth:b,valve:v,threshold:t,coat:m}=x;
  const g=ctx;
  g.save();g.scale(scale,scale);
  const P=pen(g),cream='#efd3a3',white='#fff8cf';
  function leaf(a,len,w,bright,offset=0){
    const T=(r,q)=>[r*sn(a)+q*cs(a)+offset,-r*cs(a)+q*sn(a)];
    const bend=(a*4+sn(13*a))*2;
    const l=T(len,bend);
    const rib=[T(0,0),[...T(len*.34,-bend-w),...T(len*.66,bend-w),...l],[...T(len*.71,bend+w),...T(len*.23,-bend+w),...T(0,0)]];
    P.path(rib,ink,0,bright*.27,true);P.path(rib,ink,.53,bright);
    P.path([T(0,0),[...T(len*.27,-bend),...T(len*.65,bend),...l]],white,.43,bright*.6);
    for(let k=2;k<9;k++){
      const f=k/10;
      P.path([T(len*f,bend*(f-.25)),T(len*(f+.08),bend*(f-.25)+(k%2?-1:1)*w*.95)],ink,.61,bright*.9)
    }
    P.circle(...l,1.45,white,bright);
  }
  for(const s of [-1,1])for(let k=0;k<7;k++){
    const y=15+5*k,d=(1+m)*8+3*cs(k);
    P.path([[s*6,y],[s*d,y-5],[s*(d+3),y-12-k%2*5],[s*d*.69,y-4],[s*6,y+5]],cream,.6,.68)
  }
  const tube=[[-10,0],[-15,20,-6,40,-11,59],[0,64],[12,59],[7,39,18,25,10,0]];
  P.path(tube,cream,0,.16,true);P.path(tube,cream,1.2,.96);
  for(let k=0;k<11;k++){
    const y=3+k*5.1,w=(10+sn(k*.47)*2);
    P.path([[-w,y],[-w*.3,y+6,w*.3,y+6,w,y]],cream,.65,.84);
  }
  const count=10+Math.floor((t-16)/2.8),spread=.69+.72*b;
  for(let j=0;j<count;j++){
    const a=(2*j/(count-1)-1)*spread;
    leaf(a,(48+9*cs(2*a)+7*sn(j*5))*(1-.11*cs(a*7)),2.9+b*2.2,.83);
  }
  for(let k=-5;k<=5;k++)leaf(k*(.21+.07*v),30+9*cs(k*.88),4.2+v*2,.92);
  P.circle(0,0,8.5,'#0b2a30');P.circle(0,0,8.5,cream,1,1.2);P.circle(0,0,3+3*v,ink);
  g.restore()
}

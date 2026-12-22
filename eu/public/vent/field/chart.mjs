import {height,labels,code} from './field.mjs';
import {colors} from './reef.mjs';
const {abs,cos,sin,max,min,round,PI}=Math;
const tau=2*PI;
function relief(seed){
 const m=document.createElement('canvas');m.width=1200;m.height=400;
 const ctx=m.getContext('2d'),pixels=ctx.createImageData(1200,400),d=pixels.data;
 let heights=new Float32Array(1200*400);
 for(let j=0,k=0;j<400;j++)for(let i=0;i<1200;i++,k++)heights[k]=height(i*.5-300,j*.5-100,seed);
 for(let stride of [1,1200,1,1200,1,1200]){
   const tmp=heights.slice();
   for(let i=stride;i<heights.length-stride;i++)tmp[i]=(heights[i-stride]+2*heights[i]+heights[i+stride])*.25;
   heights=tmp
 }
 for(let k=0;k<heights.length;k++){
   const h=heights[k],a=(heights[k+1]??h)-h,b=(heights[k+1200]??h)-h;
   const light=.88+.74*(a+b)/Math.sqrt(.5+a*a+b*b),ds=(h+33)/38;
   const l=(.25+.8*ds)*light+.19*(Math.floor(h/5)!==Math.floor((h+a)/5));
   d[4*k]=l*106;d[4*k+1]=24+130*l;d[4*k+2]=37+117*l;d[4*k+3]=255
 }
 ctx.putImageData(pixels,0,0);return m
}
export function chart(canvas,pick){
 const c=canvas.getContext('2d');let w,h,back,run,seed,spots=[];
 canvas.addEventListener('click',e=>{
   if(canvas.dataset.history)return;
   const rect=canvas.getBoundingClientRect();
   const d=p=>Math.hypot(p[0]-e.clientX+rect.left,p[1]-e.clientY+rect.top);
   const best=spots.reduce((i,p,k)=>d(p)<d(spots[i])?k:i,0);
   if(spots.length&&d(spots[best])<24)pick(best,false)
 });
 const circle=(x,y,r,col,stroke=null)=>{c.beginPath();c.arc(x,y,r,0,tau);if(col){c.fillStyle=col;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke()}};
 function lab(x,y,t,col='#e3f5ef',size=11,align='center'){
   c.font=size+'px Plex,monospace';c.fillStyle=col;c.textAlign=align;c.fillText(t,x,y)
 }
 function line(x,y,X,Y,color,width=1){
   c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 function resize(){
   const dpr=min(devicePixelRatio,2);w=canvas.clientWidth;h=canvas.clientHeight;
   canvas.width=w*dpr;canvas.height=h*dpr;c.setTransform(dpr,0,0,dpr,0,0)
 }
 function set(r){
   run=r;if(back&&seed===r.o.seed)return;
   seed=r.o.seed;back=relief(seed)
 }
 function paint(year,selected,layer,time){
   if(!back||!w||!h)return;
   const flow=layer==='flow',F=run.frames[year],S=run.R.sites,wide=w>620;
   const pad=wide?30:12,scale=min((w-pad*2)/600,(h-100)/(flow?365:255)),k=max(.2,scale);
   const left=(w-k*600)/2,top=max(70,(h-200*k-(flow?113:33))*.5),end=top+200*k;
   const xx=x=>w/2+x*k,zz=z=>top+(100+z)*k;
   spots=S.map(s=>[xx(s.x),zz(s.z)]);
   c.clearRect(0,0,w,h);
   c.drawImage(back,left,top,600*k,200*k);
   c.fillStyle=flow?'#04121db0':'#01172744';c.fillRect(left,top,600*k,200*k);
   function flux(x,y,X,Y,v,clr){
     line(x,y,X,Y,clr+'a0',.8+v*1.4);
     if(v<=0)return;
     const u=(time*.58)%1;circle(x+(X-x)*u,y+(Y-y)*u,1.2+v,clr)
   }
   const junc=run.R.rock.map(s=>[xx(s.x),end+35]);
   const sink=j=>F.slice(16*j,16*j+16).reduce((n,b)=>n+b.q,0);
   if(flow){
     const blue='#58d2fa',gold='#ffbb78',shared=run.o.plumbing==='shared';
     if(shared)for(let j=0;j<5;j++){
       const dp=F[16*j].P-F[16*j+16].P;
       const a=junc[j],b=junc[j+1];
       flux(...(dp>0?a:b),...(dp>0?b:a),min(1.7,abs(dp)*run.R.edges[j]*4),gold)
     }
     S.forEach(s=>{if(F[s.i].q>0)flux(...junc[s.j],...spots[s.i],min(1,F[s.i].q/130),s.diffuse?'#61e3d2':gold)});
     junc.forEach(([x,y],j)=>{
       const q=sink(j),r=shared?(1-F[16*j].P)*run.R.supply[j]*run.R.unit:q;
       flux(x-14,y,x-14,y+28,r/1050,blue);flux(x-14,y+28,x,y+28,r/1050,gold);flux(x,y+28,x,y,r/1050,gold);
       circle(x,y,4,'#0c2233',gold);lab(x,y+45,(q*.001).toFixed(2),gold,wide?12:10);
     });
     if(end+101<h-26)lab(w/2,end+101,'Recharge ↓   /   Heated return ↑   /   Outlet sum in kg/s','#9bcad0',wide?12:10)
   }else{
     for(const b of run.births)if(b.y&&year>=b.y&&year-b.y<4){
       const [x,y]=spots[b.parent],[X,Y]=spots[b.i];
       const col=colors[b.k];line(x,y,X,Y,col+'94',1.2);circle(X,Y,6+(year-b.y)*1.5,null,col+'8f')
     }
     const z=end+21;line(left,z,left+100*k,z,'#bcdfd9',2);lab(left+100*k+5,z+4,'100 m','#bcdfd9',11,'left');
     lab(w-left,z+4,'5 m contours','#bcdfd9',11,'right');
   }
   for(let j=0;j<6;j++){
     const [x]=junc[j];
     lab(x,top-11,wide?labels[j]:String.fromCharCode(65+j),j===S[selected].j?'#ffd188':'#c6dee1',wide?12:11);
     if(j)line(xx(-300+j*100),top,xx(-300+j*100),end,'#89b8c638')
   }
   function draw(i){
     const [x,y]=spots[i],b=F[i],size=wide?1:.72;
     const col=flow?(b.q<.01?'#47717a':b.t>100?'#ffaf5b':b.t>55?'#ffda9a':'#83d3eb'):b.strain>=0?colors[b.strain]:b.ever||S[i].ruin?'#97a3a6':'#4d777b';
     const r=(flow?2+Math.sqrt(b.q*.16):b.strain<0?3:3.4+2.5*b.cover)*size;
     if(!flow&&b.shoal>1){
       const ring=r+Math.min(12,1+.23*Math.sqrt(b.shoal))*size;
       circle(x,y,ring,'#ff85612a','#ff9375b8')
     }
     circle(x,y,r,col,'#041b24');
     if(i===selected){
       circle(x,y,r+4,null,'#fff');const dx=x>w-80?-33:30,dy=y<top+44?31:-26;
       line(x,y,x+dx,y+dy,'#fff');c.fillStyle='#08222f';c.fillRect(x+dx-18,y+dy-11,36,19);lab(x+dx,y+dy+3,code(i),'#fff',11)
     }
   }
   for(let i=0;i<S.length;i++)if(i!==selected)draw(i);draw(selected);
   const birth=F[selected].parent;if(birth>=0&&!flow)line(...spots[birth],...spots[selected],colors[F[selected].strain],2)
 }
 return {set,resize,paint}
}

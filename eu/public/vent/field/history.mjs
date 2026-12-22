// One row per mouth, sorted within each cluster by distance along the terrace.
import {labels,code} from './field.mjs';
import {colors} from './reef.mjs';
export function history(canvas,visit){
 const c=canvas.getContext('2d');
 let field,image,rows,box;
 function build(run){
   field=run;
   rows=run.R.sites.slice().sort((a,b)=>a.j-b.j||a.x-b.x);
   image=document.createElement('canvas');image.width=301;image.height=96;
   const cx=image.getContext('2d');
   run.frames.forEach((frame,t)=>rows.forEach(({i},j)=>{
     const v=frame[i];cx.fillStyle=v.strain<0?(v.t>=55&&v.feed>=.01?'#23404b':'#0c232c'):colors[v.strain];
     cx.globalAlpha=v.strain<0?1:.4+.6*v.cover;cx.fillRect(t,j,1,1)
   }))
 }
 canvas.addEventListener('click',e=>{
   if(!box||!canvas.dataset.history)return;
   const {l,t,x,y}=box;
   const index=Math.floor((e.offsetY-t)/y),year=Math.floor((e.offsetX-l)/x);
   if(rows[index]&&year>=0&&year<=300)visit(rows[index].i,year)
 });
 return function draw(run,year,site){
   if(field!==run)build(run);
   const w=canvas.clientWidth,h=canvas.clientHeight,small=w<621;
   const l=small?28:116,t=small?83:112,x=(w-l-(small?14:32))/301,y=(h-t-(small?76:105))/96;
   box={l,t,x,y};
   c.clearRect(0,0,w,h);c.imageSmoothingEnabled=false;
   c.font=(small?11:13)+'px Plex,monospace';c.fillStyle='#e9f2e9';c.textAlign='left';
   c.fillText('Patch history  /  '+code(site),l,t-12);
   c.drawImage(image,l,t,301*x,96*y);
   c.textAlign='right';
   labels.forEach((s,i)=>{
     c.fillStyle='#07151d';c.fillRect(l,t+16*i*y,301*x,1.6);
     c.fillStyle='#c1d6d7';c.fillText(small?String.fromCharCode(65+i):s,l-8,t+(i*16+8)*y+4)
   });
   for(let j=0;j<=300;j+=50){
     const z=l+j*x;
     c.fillStyle='#d1f7e928';c.fillRect(z,t,1,96*y);c.fillStyle='#9cbabe';
     c.textAlign=!j?'left':j===300?'right':'center';c.fillText(j,z,t+96*y+18)
   }
   c.strokeStyle='#fff7d9';c.lineWidth=1.1;
   c.strokeRect(l,t+y*rows.findIndex(s=>s.i===site),301*x,y);
   c.fillStyle='#fffce5';c.fillRect(l+year*x,t-4,1.5,96*y+6)
 }
}

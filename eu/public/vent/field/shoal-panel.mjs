import {ration} from './grazing.mjs';
import {code} from './field.mjs';
const $=s=>document.getElementById(s),write=(id,v)=>$(id).textContent=v;
const n=x=>Math.round(x).toLocaleString('en-US'),kg=x=>(x/1000).toFixed(1),pct=f=>(100*f).toFixed(1)+'%';
const knobs=[['access','Surplus within reach',0,1,.01],['oxygen','Oxygen retained',0,1,.01],['activity','Metabolic cost',1,4,.25],['mix','Quarterly movement',0,1,.05]];
export const bounds={krill:[0,100000],release:[0,295],...Object.fromEntries(knobs.map(([k,t,a,b])=>[k,[a,b]]))};
export function consumerUI(setup,locate,jump){
 $('grazeControls').innerHTML=knobs.map(([k,label,lo,hi,step])=>
   '<label for="'+k+'">'+label+'<output id="v'+k+'"></output></label><input id="'+k+'" type="range" min="'+lo+'" max="'+hi+'" step="'+step+'">').join('');
 function readings(){
   const budget=ration(+$('activity').value);
   for(const [k] of knobs)write('v'+k,k==='activity'?+$('activity').value+'× basal':Math.round(100*$(k).value)+'%');
   write('ration','Each 1 g adult needs '+budget.food.toFixed(2)+' g of food carbon and '+budget.gas.toFixed(2)+' g of oxygen per year, including replacement of losses.')
 }
 for(const [k] of knobs)$(k).oninput=readings;
 $('introduce').onclick=()=>{
   const v={krill:Math.max(1,Math.min(100000,Math.round(+$('founders').value))),release:Math.max(0,Math.min(295,Math.round(+$('release').value)))};
   for(const [k] of knobs)v[k]=+$(k).value;
   setup(v)
 };
 $('remove').onclick=()=>setup({krill:0});
 $('find').onclick=locate;
 $('biomass').onclick=e=>jump(e.offsetX*300/($('biomass').clientWidth-29));
 function populate(o){
   $('founders').value=o.krill||2000;$('release').value=o.release;
   for(const [k] of knobs)$(k).value=o[k];readings();
   $('remove').hidden=!o.krill;
   write('introduce',o.krill?'Run again':'Release krill');
 }
 function draw(run,year){
   const canvas=$('biomass'),w=canvas.clientWidth,h=canvas.clientHeight;
   if(!w||!run)return;
   const ctx=canvas.getContext('2d'),d=Math.min(devicePixelRatio,2);
   canvas.width=w*d;canvas.height=h*d;ctx.scale(d,d);
   const ceiling=Math.max(1000,Math.ceil(Math.max(...run.sample.map(s=>Math.max(s.krill,s.localLimit)))/2000)*2000);
   const X=y=>y*(w-29)/300,Y=k=>h-17-k*(h-27)/ceiling;
   ctx.font='10px Plex,monospace';ctx.fillStyle='#9ebfc2';
   for(const f of [0,.5,1]){
     const y=Y(ceiling*f);ctx.fillText(ceiling*f/1000,w-23,y+3);ctx.fillRect(0,y,w-28,.4)
   }
   for(const t of [0,100,200,300])ctx.fillText(t,X(t)-(t?9:0),h-2);
   for(const [key,col] of [['localLimit','#85efce'],['krill','#ff9375']]){
     ctx.beginPath();ctx.lineWidth=1.7;ctx.strokeStyle=col;
     run.sample.forEach(r=>ctx.lineTo(X(r.y),Y(r[key])));ctx.stroke()
   }
   ctx.fillStyle='#fffbe1';ctx.fillRect(X(year),4,1.2,h-16);
 }
 function summary(run){
   const mean=(arr,k)=>arr.reduce((a,r)=>a+r[k],0)/arr.length;
   const a=run.sample.slice(100,300),ref=run.ungrazed?.slice(100,300);
   const base=ref?mean(ref,'cover'):mean(a,'cover');
   const cover=mean(a,'cover');
   write('scenario',run.o.krill?n(run.o.krill)+' introduced in year '+run.o.release:'No krill introduced');
   write('seasonal',run.o.krill?'The swarm averaged '+kg(mean(a,'meanKrill'))+' kg wet mass and ate '+kg(mean(a,'eatenC'))+' kg C/yr. '+(base?'Forest cover was '+pct(cover/base)+' of the matched ungrazed run.':'No forest in the control.'):'The ungrazed field produced '+kg(mean(a,'surplusC'))+' kg of spare carbon per year. Release a swarm to see what it can eat.');
 }
 function show(run,y,site){
   const r=run.sample[y],flux=run.sample[Math.min(299,y)],b=run.frames[y][site];
   write('herd',n(r.krill));write('wet',kg(r.krill)+' kg');write('capacity',kg(r.localLimit)+' kg');
   const here=run.frames[y].some(b=>b.shoal>.4);
   $('find').disabled=!here;
   write('find',here?'Find swarm':run.o.krill&&y<run.o.release?'Pre-release':'No swarm');
   write('patch',code(site)+' · '+n(b.shoal)+' feeding');
   const frac=flux.surplusC?flux.eatenC/flux.surplusC:0;
   const limit=flux.localLimit<1?'No viable ration':flux.oxygenLimit<flux.foodLimit?'O₂ limited':'Food limited';
   write('budgetYear','Year '+flux.y+' → '+(flux.y+1));
   write('limiter',limit);
   $('budget').innerHTML=[
     ['Outlet heat',(flux.output/1e6).toFixed(2)+' MW'],
     ['Carbon fixed',kg(flux.grossC)+' kg C'],
     ['Builder surplus',kg(flux.surplusC)+' kg C'],
     ['Ingested',kg(flux.eatenC)+' kg C · '+pct(frac)],
     ['O₂ used / accessible',kg(flux.spentO2)+' / '+kg(flux.netO2*run.o.oxygen)+' kg'],
     ['New krill tissue',kg(flux.newC*10)+' kg wet']
   ].map(([k,v])=>'<div class="line"><span>'+k+'</span><b>'+v+'</b></div>').join('');
   draw(run,y)
 }
 return {populate,draw,summary,show}
}

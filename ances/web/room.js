import room from './room.html';
import {movements} from '../music/perform.js';
import {startWorker,audition,choose,desk,performanceState,singBack,volume} from './orchestra.js';

document.body.insertAdjacentHTML('beforeend',room);
const $=id=>document.getElementById(id);
const dialog=$('song'),canvas=$('songArt'),play=$('songPlay');
const voices=['piano','guitar','whale'],colors=['#97ffed','#ffca7b','#ff9a91'];
const lines=[
 'Miri knocks twice, then holds the third light. The piano knows her by heart.',
 'In the cuts, the tune drops an octave. The teeth keep ringing after the miners go.',
 'The strings fall quiet between strokes. Out here you can hear the whale breathe.'
];
const g=canvas.getContext('2d'),still=document.createElement('canvas');
still.width=canvas.width;still.height=canvas.height;
let frame,illustrated=false;
function stroke(c,d,color,width=1){
 c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(d));
}
function glow(c,x,y,r,color){
 const light=c.createRadialGradient(x,y,0,x,y,r);
 light.addColorStop(0,color);light.addColorStop(1,color.slice(0,7)+'00');
 c.fillStyle=light;c.fillRect(x-r,y-r,r*2,r*2);
}
function dot(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();
}
function engrave(){
 const c=still.getContext('2d');
 c.scale(2,2);
 let seed=154;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 glow(c,300,176,314,'#13878477');
 for(let i=0;i<27;i++)stroke(c,'M-14 '+(212+i*4)+'Q145 '+(100+i*6)+' 307 '+(192+i*3)+'T670 '+(114+i*5),'#67c9cc35',.74);
 for(let i=0;i<860;i++)dot(c,640*rnd(),270*rnd(),rnd()**3*1.45+.22,i%6?'#c8fff574':'#ffc58f85');
 const shape=new Path2D($('animal').getAttribute('d'));
 c.translate(20,17);c.scale(.94,.94);
 const hide=c.createLinearGradient(0,61,8,186);
 hide.addColorStop(0,'#5ab6ab');hide.addColorStop(.18,'#184550');hide.addColorStop(.54,'#061b2b');hide.addColorStop(.84,'#1c3940');hide.addColorStop(1,'#f59c71');
 c.fillStyle=hide;c.fill(shape);c.strokeStyle='#b8f0d6';c.lineWidth=1.6;c.stroke(shape);
 c.save();c.clip(shape);
 for(let i=0;i<8;i++)stroke(c,'M15 '+(126+i*3)+'Q117 '+(127+i*9)+' 179 '+(159+i*4)+'T530 '+(117+i*7),'#ffdd9a85',.82);
 for(let i=0;i<18;i++)stroke(c,'M115 '+(93+i*2)+'Q203 '+(56+i*3)+' 356 '+(79+i*2)+'T589 '+(87+i*2),'#acf9de53',.64);
 glow(c,291,135,104,'#ce614652');
 const gut=$('gut').getAttribute('d');
 stroke(c,gut,'#ff987d30',10);stroke(c,gut,'#ff997d70',3);
 for(let i=0;i<3200;i++)dot(c,640*rnd(),190*rnd(),rnd()**3*1.28+.11,'#cbecdc62');
 c.restore();
 const fin=new Path2D('M164 147Q202 200 274 213Q227 181 210 151');
 c.fillStyle='#113138';c.fill(fin);c.strokeStyle='#8ccabe';c.stroke(fin);
 for(let i=0;i<8;i++)stroke(c,'M'+(168+5*i)+' 152Q215 195 268 210','#96f0da68',.88);
 glow(c,125,136,16,'#ffdf868c');dot(c,125,136,3.7,'#ffda92');dot(c,125,136,1.9,'#071825');
}
function draw({time,notes,levels}){
 g.clearRect(0,0,canvas.width,canvas.height);g.drawImage(still,0,0);
 g.save();g.scale(2,2);g.lineCap='round';
 const pitch=m=>177-(m-30)*1.81;
 const hz=f=>pitch(69+12*Math.log2(f/440));
 for(const n of notes){
  const age=time-n.at;
  if(age<0||age>8||!levels[voices[n.inst]])continue;
  const hue=colors[n.inst],x=180+age*61;
  g.globalAlpha=Math.max(0,1-age/7.5);
  if(n.inst===2){
   stroke(g,'M'+x+' '+hz(n.hz)+'L'+(x-61*n.dur)+' '+hz(n.end),hue,3);
   if(age<.075)glow(g,x,hz(n.hz),26,hue+'cc');
  }else{
   const y=pitch(n.midi),w=Math.min(age,n.dur)*61;
   stroke(g,'M'+x+' '+y+'h'+(-w),hue,1.7);
   glow(g,x,y,15,hue+'90');dot(g,x,y,age<.22?5:3.2,hue);
  }
 }
 g.restore();
}
function repaint(){
 cancelAnimationFrame(frame);
 if(!dialog.open)return;
 const state=performanceState(),{preview,arrangement,fault,time,ready}=state;
 draw(state);
 const label=preview?'Pause':'Play';
 if(play.textContent!==label){play.textContent=label;play.dataset.playing=preview}
 const info=fault||lines[arrangement];
 if($('songInfo').textContent!==info)$('songInfo').textContent=info;
 const bar=ready?'Bar '+(Math.floor(time/3.5)%16+1)+'/16':preview?'Tuning…':'7/8';
 if($('songBar').textContent!==bar)$('songBar').textContent=bar;
 if(preview)frame=requestAnimationFrame(repaint);
}
movements.forEach((name,i)=>{
 const b=document.createElement('button');
 b.textContent=name;b.setAttribute('aria-pressed',i===0);
 b.onclick=()=>{
  if(performanceState().arrangement!==i)resetTake();
  choose(i);
  for(const child of $('places').children)child.setAttribute('aria-pressed',child===b);
  repaint();
 };
 $('places').append(b);
});
voices.forEach((key,i)=>{
 const row=document.createElement('label');
 row.style.setProperty('--ink',colors[i]);
 const name=key[0].toUpperCase()+key.slice(1);
 row.innerHTML='<span>'+name+'</span><input type="range" min="0" max="100" aria-label="'+name+' volume"><output></output>';
 const input=row.querySelector('input'),out=row.querySelector('output');
 input.value=Math.round(100*performanceState().levels[key]);out.value=input.value+'%';
 input.oninput=()=>{resetTake();volume(key,Number(input.value)/100);out.value=input.value+'%';repaint()};
 $('faders').append(row);
});
// Render on a separate clock so saving a mix never moves the playhead.
const save=$('downloadTake'),bounce=$('bounce');
let printer;
function resetTake(){
 printer?.terminate();printer=null;
 if(!save.hidden)URL.revokeObjectURL(save.href);
 save.hidden=true;save.removeAttribute('href');bounce.hidden=false;
 bounce.textContent='Render mix ↓';
}
function failed(){resetTake();bounce.textContent='Retry render'}
bounce.onclick=()=>{
 if(printer)return resetTake();
 const {arrangement,levels}=performanceState();
 try{
  printer=startWorker();
  printer.onerror=failed;
  printer.onmessage=({data})=>{
   if(data.wav){
    printer.terminate();printer=null;
    save.href=URL.createObjectURL(new Blob([data.wav],{type:'audio/wav'}));
    save.download='The Other Bank - '+movements[arrangement]+'.wav';
    bounce.hidden=true;save.hidden=false;save.focus({preventScroll:true});
   }else bounce.textContent='Cancel · '+data.percent+'%';
  };
  bounce.textContent='Cancel · 0%';
  printer.postMessage({take:{scene:arrangement,levels}});
 }catch{failed()}
};
play.onclick=()=>{audition(!performanceState().preview);repaint()};
$('songCall').onclick=()=>{audition(true);singBack();repaint()};
$('songClose').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{
 cancelAnimationFrame(frame);resetTake();desk(false);
 if(location.hash==='#song')history.replaceState(null,'',location.pathname+location.search);
});
function open(){
 if(dialog.open)return;
 if(!illustrated){engrave();illustrated=true}
 desk(true);dialog.showModal();dialog.scrollTop=0;repaint();
}
$('musicBtn').onclick=open;
addEventListener('hashchange',()=>{if(location.hash==='#song')open();else if(dialog.open)dialog.close()});
if(location.hash==='#song')open();

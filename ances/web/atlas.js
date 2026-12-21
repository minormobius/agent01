import {survey} from './survey.js';
import {inTract} from './tract.js';
import {stations,routes,lamps,marks,location as place,route} from './navigation.js';
const $=id=>document.getElementById(id);
const point=p=>[170+p.x*8.6,22+(p.z+60)*4.48];
const xy=i=>point(stations[i]);
const spark='M0 -7L2 -2L7 0L2 2L0 7L-2 2L-7 0L-2 -2Z';
function chart({pos,yaw,visited,found,target,tide,sim}){
 const lines=routes.map(path=>path.map(xy).join(' '));
 let svg='<g stroke-linecap="round" fill="none" stroke-linejoin="round">';
 for(const [stroke,width] of [['#653339',23],['#38151e',21],['#57212b',17],['#34111c',12]]){
  for(const line of lines)svg+='<polyline stroke="'+stroke+'" stroke-width="'+width+'" points="'+line+'"/>';
 }
 for(const path of routes){
  for(let k=1;k<path.length;k++){
   const a=path[k-1],b=path[k],v=visited.has(a)&&visited.has(b);
   const z=(stations[a].z+stations[b].z)*.5,stress=tide.pressure(sim,z)*tide.exposure(z);
   if(stress>.06)svg+='<path d="M'+xy(a)+' L'+xy(b)+'" stroke="#ed4c46" opacity="'+stress*.88+'" stroke-width="15"/>';
   svg+='<path d="M'+xy(a)+' L'+xy(b)+'" stroke="'+(v?'#e8c68c':'#c58375')+'" stroke-width="'+(v?2:1.25)+'" '+(v?'':'stroke-dasharray="1 4"')+'/>';
  }
 }
 for(let i of [3,4,7,9,17])svg+='<circle cx="'+xy(i)[0]+'" cy="'+xy(i)[1]+'" r="3" fill="#ffd393"/>';
 svg+='</g><g class="mapType"><text x="194" y="25" fill="#93ffeb">Bowel →</text><text x="193" y="332">Ancestown</text><text x="187" y="234">First fork</text><text x="39" y="304">10 BL</text><path d="M30 279h-5v45h5" stroke="#dfaf85" fill="none"/></g>';
 for(const [i,l] of lamps.entries()){
  const [x,y]=xy(l.at),color=found.has(i)?'#97ffe9':'#ff96c0',offset=[-29,29,-30,29][i];
  svg+='<g data-lamp="'+i+'" transform="translate('+x+' '+y+')"><circle r="20" fill="transparent"/><circle r="13"  fill="#1d0e16" stroke="'+color+'"/><path d="'+spark+'" fill="'+color+'"/><text text-anchor="middle" x="'+offset+'" y="4" fill="'+color+'">'+(i+1)+'</text>';
  if(i===target)svg+='<circle r="18" stroke="#fff3cb" fill="none" stroke-dasharray="3 2"/>';
  svg+='</g>';
 }
 const [x,y]=inTract(pos)?xy(20):point(pos);
 svg+='<g transform="translate('+x+' '+y+') rotate('+yaw*180/Math.PI+')"><circle r="12" stroke="#95ffe7" fill="#081817"/><path d="M0 -10L7 7L0 4L-7 7Z" fill="#97ffe9"/></g>';
 $('tunnels').innerHTML=svg;
 const eta=((10.85-tide.phase(sim,pos.z)+14)%14).toFixed(1);
 $('squeeze').textContent=inTract(pos)?'You are in the tract':pos.z< -56.8?'Mine mouth':tide.pressure(sim,pos.z)>.5?'Squeezing now':'Peak in '+eta+' s';
}
export function atlas({state,checkpoint,freeze,thaw,select,archive,rideLine}){
 const d=$('atlas'),tabs=['cuts','tract','whale','saves'];
 function render(){
  const s=state();
  chart(s);
  $('here').textContent=place(s.pos);
  $('lampStory').textContent=s.called?'Your signal reached home. Swim up to the other lamps to bring back their names.':'Four miners went into the wall. Swim up to their pink lamps. Each one saves six light on the signal home.';
  $('tally').textContent=s.found.size+' / 4 recovered';
  $('memory').hidden=true;
  $('lamps').replaceChildren(...lamps.map((l,i)=>{
   const b=document.createElement('button'),lit=s.found.has(i);
   b.innerHTML='<span>'+(i+1)+'</span><div>'+l.name+'<small>'+l.cut+'</small></div><em>'+(lit?'Lit':s.target===i?'Clear':Math.ceil(route(s.pos,l.at).remain)+' BL')+'</em>';
   b.disabled=!lit&&s.finished;b.setAttribute('aria-pressed',String(i===s.target));
   b.onclick=()=>{
    if(lit){$('memory').textContent=l.line;$('memory').hidden=false;return}
    select(i===s.target?-1:i);render();
   };
   return b;
  }));
  $('directions').textContent=s.finished?'The tide has turned. Swim again to make another search.':
   s.target>=4?'Marked on the tract chart · '+marks[s.target].name+'.':
   s.called?'They saw your light. Every lost lamp still has a name.':
   s.found.size===4?'Four lamps lit. It costs just 12 light to signal home, plus any debt.':
   s.target<0?'Pick a lamp to mark it. BL = body lengths. Red cuts are contracting.':
   (s.paid?'Pip will lead you to ':'You marked ')+lamps[s.target].cut+'. '+(s.paid?'Use Face Pip and swim.':'Hire Pip at home for directions.');
 }
 function drawSurvey(){survey(state(),i=>{select(i);drawSurvey()})}
 $('river').onclick=e=>{
  const g=e.target.closest('[data-course]');
  if(g)$('courses').children[Number(g.dataset.course)].click();
 };
 $('line').onclick=()=>{d.close();rideLine()};
 function open(tab){
  if(!d.open){checkpoint();freeze();d.showModal()}
  for(let key of tabs){
   $(key).hidden=key!==tab;
   $(key+'Tab').setAttribute('aria-pressed',String(tab===key));
  }
  if(tab==='cuts')render();
  if(tab==='tract')drawSurvey();
  if(tab==='saves')archive.refresh();
  $('pages').scrollTop=0;
 }
 $('tunnels').onclick=e=>{
  const dot=e.target.closest('[data-lamp]');
  if(dot)$('lamps').children[Number(dot.dataset.lamp)].click();
 };
 for(const key of tabs)$(key+'Tab').onclick=()=>open(key);
 $('toCuts').onclick=()=>open('cuts');
 $('toTract').onclick=$('fromWhale').onclick=()=>open('tract');
 $('mapBtn').onclick=()=>open(inTract(state().pos)||state().target>=4?'tract':'cuts');
 $('saveBtn').onclick=()=>open('saves');
 $('fold').onclick=()=>d.close();
 d.onclose=()=>{
  if(tabs.includes(location.hash.slice(1)))history.replaceState(null,'',location.pathname+location.search);
  thaw();
 };
 function link(){
  const tab=location.hash.slice(1);
  if(tabs.includes(tab))open(tab);
 }
 addEventListener('hashchange',link);link();
}

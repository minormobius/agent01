import {section,inTract,sample,UPSTREAM,OUTLET} from './tract.js';
import {stations,junction,route,goals,marks,location} from './navigation.js';
const $=id=>document.getElementById(id);
const x=u=>165+2.93*u,y=z=>145+4.8*(z+76);
const xy=p=>[x(p.x),y(p.z)];
// A flattened plan, widened across the current to resolve the blind sac.
// Both banks follow the same centreline and Rattle clock as the swim.
function diagram(s){
 const {pos,sim,tide,visited,target,yaw}=s;
 const top=[],bottom=[],line=[];
 let ribs='',motion='',dots='';
 for(let i=UPSTREAM;i<=OUTLET;i++){
  const a=section(i),phase=tide.lumenPhase(sim,i),press=tide.pulse(phase);
  const cx=x(i),cy=y(a.z),r=(a.r-tide.pinch(phase,a.r))*4.15;
  top.push([cx,cy-r]);bottom.unshift([cx,cy+r]);line.push([cx,cy]);
  if(i%2===0){
   const skew=3*Math.sin(i*.39);
   ribs+='<path d="M'+cx+' '+(cy-r)+'q'+(skew-6)+' '+(r*.54)+' 0 '+(r*1.98)+'" fill="none" stroke="#ffd19e" opacity=".37"/>';
  }
  if(press>.09)motion+='<path d="M'+cx+' '+(cy-r)+'v'+2*r+'" stroke="#ff4e37" stroke-width="3.5" opacity="'+press*.75+'"/>';
  if(i%14===0&&i!==0){
   const angle=Math.atan2(y(section(i+1).z)-y(section(i-1).z),5.86);
   motion+='<path transform="translate('+cx+' '+cy+') rotate('+angle*180/Math.PI+')" d="M-4 -4L2 0L-4 4" stroke="#ffd9a4" fill="none" stroke-width="1.8"/>';
  }
 }
 const path='M'+line.join('L');
 let art=`<defs>
 <linearGradient id="lining" x2="0" y2="1"><stop stop-color="#ef9a76"/><stop offset=".45" stop-color="#742139"/><stop offset=".76" stop-color="#b83d43"/><stop offset="1" stop-color="#431729"/></linearGradient>
 <radialGradient id="caecal"><stop stop-color="#3a101b"/><stop offset=".74" stop-color="#a54046"/><stop offset="1" stop-color="#eb9275"/></radialGradient>
 </defs>
 <path d="M${top.join('L')}L${bottom.join('L')}Z" fill="url(#lining)" stroke="#f4ad7b" stroke-width="2"/>
 ${ribs}
 <path d="M145 142Q147 107 133 83C100 24 184 8 177 79L180 140" fill="url(#caecal)" stroke="#f19f75" stroke-width="2"/>
 <path d="M149 158L155 225L175 225L183 158" fill="url(#lining)" stroke="#dc926e" stroke-width="2"/>
 <path d="${path}" fill="none" stroke="#350e21" stroke-width="11" opacity=".72" stroke-linecap="round"/>
 <path d="${path}M165 222L165 145L156 73" fill="none" stroke="#ffd5af" stroke-width="1.4" stroke-dasharray="2 5"/>
 ${motion}
 <g stroke="#e6ab84" fill="none"><path d="M116 51H77M65 160V83H33M245 77V42H293M332 224V251H396M171 150L209 195H237M394 138V93H361M165 224V264H107"/></g>
 <g fill="#ffe0b0" font-size="17.5" font-family="Georgia,serif">
 <text x="39" y="44">Cecum</text><text x="15" y="76">Ileum</text>
 <text x="242" y="34">Colon</text><text x="326" y="271">Rectum</text>
 <text x="207" y="215">Junction</text><text x="358" y="85" fill="#8fffea">Sea</text>
 <text x="41" y="284" fill="#8fffea">Wall mines</text></g>`;
 for(const [i,g] of goals.entries()){
  const p=stations[g.at];
  const [cx,cy]=i===5?[165,222]:xy(p);
  const fill=visited.has(g.at)?'#92f9db':'#ffd292';
  dots+='<g data-course="'+i+'" transform="translate('+cx+' '+cy+')"><circle r="19" fill="transparent"/><circle r="7" fill="#2c111a" stroke="'+fill+'" stroke-width="1.8"/><circle r="3" fill="'+fill+'"/>'+(target===i+4?'<circle r="14" stroke="#96fcff" fill="none" stroke-width="2"/>':'')+'</g>';
 }
 if(inTract(pos)){
  const [a,b]=xy(pos);
  dots+='<g transform="translate('+a+' '+b+') rotate('+yaw*180/Math.PI+')"><circle r="14" fill="#061b22" stroke="#98ffea"/><path fill="#99ffec" d="M0 -12L8 9L0 5L-8 9Z"/></g>';
 }
 $('river').innerHTML=art+dots;
}
export function survey(s,mark){
 const {pos,sim,tide,finished,target,called}=s,inside=inTract(pos);
 diagram(s);
 $('tractPlace').textContent=location(pos);
 $('line').hidden=finished||!(pos.z>=-4||inside&&pos.distanceTo(stations[junction])<=12);
 $('line').textContent=inside?'Ride the line home →':'Ride the miners’ line to the junction →';
 const h=sample(tide,sim,inside?pos:stations[junction]);
 const eta=((10.85-h.phase+14)%14).toFixed(1);
 $('riverClock').textContent=(inside?'Here':'Junction')+' · '+(h.shelter>.8?'Sheltered':h.pressure>.55?'Squeezing now':'Peak in '+eta+' s');
 $('courses').replaceChildren(...goals.map((g,i)=>{
  const b=document.createElement('button'),key=i+4;
  b.disabled=finished;
  b.setAttribute('aria-pressed',String(target===key));
  const dist=Math.ceil(route(pos,g.at).remain);
  b.innerHTML='<strong>'+g.name+'</strong><span>'+(target===key?'Clear':dist+' BL')+'</span>';
  b.onclick=()=>mark(target===key?-1:key);
  return b;
 }));
 $('courseNote').textContent=finished?'Swim again to explore the bowel.':
  target>=4?marks[target].detail+'. '+(inside||s.paid?'Use '+(s.paid?'Face Pip':'Face mark')+' and swim forward.':'Ride the line or hire Pip to reach the junction.'):
  'Pick a destination. The arrows follow the current. Distances are in body lengths.';
 $('riverStory').textContent=called?'Your signal reached home. You can stay inside or leave at the outlet.':
  'Our sky is a river. Swim against it for algae or follow it to sea. You can signal home here and keep swimming.';
}

import {view,layers} from '../view.mjs';
import {N,H} from '../shape.mjs';
import {format,formatId,vents} from './lineage.mjs';
import {wallEngine} from './wall.mjs';

const $=id=>document.getElementById(id);
const paint=['#51f1d7','#ff7975','#ffd777','#93a5ff','#b2f581','#ed89df','#5dc8ff','#ffab64',
  '#ebe4b6','#91e5ad','#c49bff','#f54e90','#a8e2ff','#e2c853','#ffb5b9','#4ab599'];
function fieldColor(c,mode){
  const ramp=layers[mode].colors;
  const x=mode==='heat'?(c.T-4)/100:mode==='flow'?c.ratio/2:mode==='oxygen'?c.oxygen*4/7:c.omega/2;
  return ramp[Math.round(Math.min(1,Math.max(0,x))*(ramp.length-1))]
}

// The same 1,008 sites are selectable on a cylinder or a chart with the seam opened.
function sheet(canvas,pick){
  const ctx=canvas.getContext('2d');
  let x,y,d;
  function draw(wall,layer,probe){
    const ratio=Math.min(devicePixelRatio,2);
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
    }
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
    const top=h<330?51:h<460?86:110;
    d=Math.min((w-24)/N,(h-top-46)/H);if(d<=0)return;
    x=(w-N*d)/2;y=top+(h-top-46-H*d)/2;
    for(let i=0;i<wall.cells.length;i++){
      const a=x+i%N*d,b=y+(H-1-Math.floor(i/N))*d,c=wall.cells[i];
      ctx.fillStyle=layer==='life'?'#334853':fieldColor(c,layer);
      ctx.fillRect(a,b,d-.5,d-.5);
      if(layer==='life'){
        ctx.fillStyle='#ffe2ad';ctx.globalAlpha=Math.min(.94,Math.sqrt(c.mm)*3.3);
        ctx.fillRect(a,b,d-.8,d-.8);ctx.globalAlpha=1;
        if(c.owner){
          ctx.fillStyle=c.tint;ctx.beginPath();
          ctx.arc(a+d*.48,b+d*.48,d*(.18+.29*Math.sqrt(c.carbon/18)),0,2*Math.PI);ctx.fill()
        }
      }
      if(i===probe){ctx.strokeStyle='white';ctx.lineWidth=2;ctx.strokeRect(a,b,d-1,d-1)}
    }
  }
  canvas.onclick=e=>{
    const a=Math.floor((e.offsetX-x)/d),b=H-1-Math.floor((e.offsetY-y)/d);
    if(a>=0&&a<N&&b>=0&&b<H)pick(b*N+a)
  };
  return draw
}
export function life(module,{pause,inspect,changeSite}){
  const model=wallEngine(module);
  let gen=0,site=0,wall,season,probe=-1,marked=null,layer='life',flat=false,cut=false,roster=[],legend;
  const map=sheet($('unrolled'),pick);
  let mesh;
  try{
    if($('chimney').getContext('webgl2',{antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'}))mesh=view($('chimney'),pick);
  }catch(e){console.warn('Showing the unrolled wall',e)}
  if(!mesh){flat=true;$('flat').hidden=true}
  new ResizeObserver(()=>{if(flat&&wall)map(wall,layer,probe)}).observe($('unrolled'));
  function pick(i){
    pause();probe=i;marked=wall.cells[i].owner?.id??null;render()
  }
  function begin(cfg,g,v,rows,watch){
    gen=g;site=g?v:0;probe=-1;marked=watch?.id??null;
    season=model.begin(cfg,gen,site,rows);
    const {p,nodes,end}=season;
    $('where').replaceChildren();
    if(!gen)$('where').add(new Option('Nursery','-1'));
    for(const [i,name] of vents.entries())$('where').add(new Option('Vent '+name,i));
    $('where').value=gen?site:-1;
    $('day').max=end;
    $('localName').textContent=gen?'Vent '+vents[site]+' · G'+gen:'Founder nursery';
    $('climate').textContent=format(p.hot)+' °C · '+format(p.flow,2)+' cm/s';
    $('population').replaceChildren();
    roster=nodes.map((n,i)=>{
      const b=document.createElement('button');b.style.setProperty('--accent',paint[i]);
      b.append(formatId(n));const count=document.createElement('span');b.append(count);
      b.onclick=()=>{
        pause();if(marked===n.id){marked=null;probe=-1;render();return}
        marked=n.id;probe=n.patch-1;
        if(cut){cut=false;$('cut').setAttribute('aria-pressed','false')}
        if(wall.step<0)seek(0);
        render();mesh?.face(probe)
      };
      $('population').appendChild(b);
      return {n,b,count,ink:paint[i]}
    });
    if(!nodes.length)$('population').textContent='No arrivals this generation.';
    if(watch){cut=false;probe=watch.patch-1;mesh?.face(probe)}
    if(gen===0)mesh?.focus();
    return end
  }
  function render(){
    if(!wall)return;
    const {step,state:r,sizes,cells,nodes,end}=wall;
    const bare=step<0,last=step===end;
    $('day').value=step;
    $('dayLabel').textContent=bare?'Bare wall':'Day '+format(step/4,2);
    $('day').setAttribute('aria-valuetext',$('dayLabel').textContent);
    const phase=bare?'Fresh wall':last?'Turnover':!nodes.length?'No settlers':!step?'Settlement':
      !r.live?'Local extinction':!r.firstBud?'Establishing':'Growth';
    $('phase').textContent=phase;
    $('count').textContent=format(r.live)+' module'+(r.live===1?'':'s');
    $('live').textContent=format(r.live);
    $('surviving').textContent=sizes.size;
    $('stone').textContent=format(r.calciteMg,2);
    $('birthCount').textContent=format(r.births-(bare?0:nodes.length))+' buds';
    $('deathCount').textContent=format(r.deaths)+' lost';
    $('gas').textContent=format(r.oxygenMg,2)+' mg O₂';
    $('bar').replaceChildren();
    for(const {n,b,count,ink} of roster){
      const number=sizes.get(n.id)||0;
      count.textContent=number;
      b.setAttribute('aria-pressed',String(marked===n.id));
      if(number){
        const strip=document.createElement('div');strip.style.width=number*100/r.live+'%';strip.style.background=ink;
        $('bar').appendChild(strip)
      }
    }
    const packets=nodes.reduce((s,n)=>s+n.packets,0);
    const arrival=gen===0?'One founder lands on patch 254.':nodes.length+' settlers share this wall.';
    $('story').textContent=last?format(packets)+' carbon packets produced. '+(gen===84?'End of the experiment.':'The next generation starts on fresh rock.'):
      !nodes.length?'No packets reached this wall. Only mineral exchange continues.':
      bare?'A bare 48 mm chimney. '+arrival:arrival+' '+(!r.firstBud?'Each bud needs carbon and a free neighbor.':'First bud on day '+format(r.firstBud,2)+'.')+' Select a patch to trace its colony.';
    for(const cell of cells)if(cell.owner){
      const tint=paint[nodes.indexOf(cell.owner)];
      cell.tint=marked!==null&&cell.owner.id!==marked?'#345663':tint
    }
    $('probe').hidden=probe<0;
    if(probe>=0){
      const c=cells[probe];
      $('sample').innerHTML='Patch '+(probe+1)+' · '+format(c.T)+' °C<br>'+format(c.mm*1000,2)+' µm calcite<br>'+(c.owner?formatId(c.owner)+' · '+format(c.carbon,2)+' µmol C':'Unoccupied');
      const owner=nodes.find(n=>n.id===marked)??c.owner;
      $('inspectOwner').hidden=!owner;
      if(owner){
        $('inspectOwner').textContent='Trace '+formatId(owner)+' on tree →';
        $('inspectOwner').onclick=()=>inspect(owner.id)
      }
    }
    $('scale').hidden=flat||layer!=='life';
    $('wallKey').hidden=layer==='life';
    if(legend!==layer&&layer!=='life'){
      const l=layers[layer];legend=layer;
      $('wallKey').innerHTML=l.label+'<i style="background:linear-gradient(90deg,'+l.colors.join(',')+')"></i><div class="row"><span>'+l.min+'</span><span>'+l.max+'</span></div>'
    }
    $('cut').hidden=$('fit').hidden=flat;
    $('cut').setAttribute('aria-pressed',String(cut));
    $('flat').textContent=flat?'3D view':'Unroll';
    $('chimney').hidden=flat;$('unrolled').hidden=!flat;
    if(flat)map(wall,layer,probe);else mesh.update(wall,layer,cut,probe,probe>=0)
  }
  function seek(step){wall=model.seek(step);render()}
  $('where').onchange=e=>changeSite(+e.target.value);
  $('dismiss').onclick=()=>{probe=-1;marked=null;render()};
  $('layer').onchange=e=>{layer=e.target.value;render()};
  $('cut').onclick=()=>{cut=!cut;render()};
  $('fit').onclick=()=>mesh?.focus();
  $('flat').onclick=()=>{flat=!flat;render()};
  return {begin,seek,get step(){return wall?.step??-1},get end(){return season?.end??0}}
}

import {pen,art} from './art.mjs';
import {formatId,format,vents} from './lineage.mjs';
export function viewport(canvas,tooltip,select){
  const ctx=canvas.getContext('2d');
  let state,offsetX=0,offsetY=0,scale=1,s=1,cx=0,cy=0,w=0,h=0,hover=null;
  const pointers=new Map();
  let gesture=null;
  function paint(){
    if(!state)return;
    const {data,scene,mode,node,focus}=state;
    const ratio=Math.min(devicePixelRatio,2.5);
    w=canvas.clientWidth;h=canvas.clientHeight;
    const W=Math.round(w*ratio),H=Math.round(h*ratio);
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,w,h);
    const narrow=w<620;
    const pad=narrow?61:w/h<1.22?83:12;
    s=Math.min(w-8,h-pad)/1000*scale;cx=w/2+offsetX;cy=h/2+offsetY;
    if(s<=0)return;
    ctx.translate(cx,cy);ctx.scale(s,s);ctx.lineCap='round';ctx.lineJoin='round';
    art(pen(ctx),data,scene,mode,node,focus);
    ctx.globalAlpha=1;
  }
  function local(e){
    const rect=canvas.getBoundingClientRect();
    return [e.clientX-rect.left,e.clientY-rect.top]
  }
  function nearest(x,y){
    if(!state||!s)return;
    const {data,scene}=state;
    x=(x-cx)/s;y=(y-cy)/s;
    const r=Math.hypot(x,y);
    let best=(Math.max(8,10/s))**2,n=null;
    const rim=scene.rings.at(-1)?.[0]?.radius;
    if(r>rim+3&&r<rim+68&&scene.g>=14){
      let z=Infinity;
      for(const a of scene.rings.at(-1))if(a.modules){
        const d=(x-r*Math.cos(a.angle))**2+(y-r*Math.sin(a.angle))**2;
        if(d<z){z=d;n=a}
      }
      if(z>Math.max(15,12/s)**2)n=null;
    }else for(let i=0;i<=scene.end;i++){
      const a=data.nodes[i];let d=(a.x-x)**2+(a.y-y)**2;
      if(!a.tips&&!scene.all)d*=2;
      if(d<best){best=d;n=a}
    }
    return n
  }
  function zoom(k,x=w/2,y=h/2){
    const next=Math.max(1,Math.min(9,scale*k));
    offsetX=(x-w/2)-(x-cx)*next/scale;offsetY=(y-h/2)-(y-cy)*next/scale;scale=next;
    if(scale===1)offsetX=offsetY=0;
    paint();
  }
  function mouseover(e){
    const [x,y]=local(e);
    if(!pointers.size&&e.pointerType==='mouse'){
      const n=nearest(x,y);
      if(n!==hover){
        hover=n;
        tooltip.hidden=!n;
        if(n)tooltip.innerHTML=formatId(n)+' · G'+n.generation+(n.vent<0?'':' · Vent '+vents[n.vent])+'<br>'+n.modules+' modules · '+(n.shift>0?'+':'')+format(n.shift)+' °C';
      }
      if(n){
        tooltip.style.left=Math.max(2,Math.min(w-tooltip.offsetWidth-8,x+14))+'px';
        tooltip.style.top=Math.max(2,y-tooltip.offsetHeight-10)+'px';
      }
      return
    }
    if(!pointers.has(e.pointerId))return;
    const [xx,yy]=pointers.get(e.pointerId);
    pointers.set(e.pointerId,[x,y]);
    if(!gesture)return;
    if(pointers.size>1){
      const [a,b]=pointers.values(),d=Math.hypot(a[0]-b[0],a[1]-b[1]);
      if(gesture.dist>0)zoom(d/gesture.dist,(a[0]+b[0])/2,(a[1]+b[1])/2);
      gesture.dist=d;gesture.drag=true;return;
    }
    if(Math.hypot(x-gesture.x,y-gesture.y)>5)gesture.drag=true;
    if(gesture.drag&&scale>1){
      const bound=480*s;
      offsetX=Math.max(-bound,Math.min(bound,offsetX+x-xx));
      offsetY=Math.max(-bound,Math.min(bound,offsetY+y-yy));paint();
    }
  }
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);const [x,y]=local(e);
    pointers.set(e.pointerId,[x,y]);hover=null;tooltip.hidden=true;
    gesture={x,y,drag:pointers.size>1,dist:0};
  };
  canvas.onpointermove=mouseover;
  canvas.onpointerup=e=>{
    pointers.delete(e.pointerId);
    if(gesture&&!gesture.drag)select(nearest(...local(e)));
    if(!pointers.size)gesture=null;
  };
  canvas.onpointercancel=e=>{pointers.delete(e.pointerId);gesture=null};
  canvas.onpointerleave=()=>{hover=null;tooltip.hidden=true};
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();tooltip.hidden=true;zoom(Math.exp(-Math.max(-180,Math.min(180,e.deltaY))*.002),...local(e));
  },{passive:false});
  new ResizeObserver(paint).observe(canvas);
  return {render(data,scene,mode,node,focus){state={data,scene,mode,node,focus};paint()},zoom,
    reset(){scale=1;offsetX=offsetY=0;paint()}};
}

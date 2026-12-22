// Draw one connected sleeve per conduit. Junctions are schematic blends of the
// cylindrical control volumes. The numerical solver never uses this display mesh.
import * as T from '../../lib/three.mjs';
import {OrbitControls} from '../../lib/orbit.mjs';
import {random} from '../../model.mjs';
import {maxBands} from './network.mjs';
const pi=Math.PI,tau=2*pi,clamp=x=>Math.min(1,Math.max(0,x));
const vec=(...a)=>new T.Vector3(...a),up=vec(0,1,0),color=x=>new T.Color(x);
const warm=['#253e76','#2aa8ce','#5aebb9','#fce86c','#ff8e3e','#ee4256'];
function ramp(t){
  const x=clamp(t)*4.9999,i=Math.floor(x);
  return color(warm[i]).lerp(color(warm[i+1]),x-i)
}
function mineral(){
  const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:19,specular:0x486970});
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 stone;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstone=position;');
    shader.fragmentShader=`
    varying vec3 stone;
    float noise3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zxy+33.3);return fract((p.x+p.y)*p.z);}
    float grit(vec3 p){
      vec3 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
      return mix(mix(mix(noise3(i),noise3(i+vec3(1,0,0)),u.x),mix(noise3(i+vec3(0,1,0)),noise3(i+vec3(1,1,0)),u.x),u.y),
        mix(mix(noise3(i+vec3(0,0,1)),noise3(i+vec3(1,0,1)),u.x),mix(noise3(i+vec3(0,1,1)),noise3(i+vec3(1)),u.x),u.y),u.z);
    }
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float v=grit(stone*1.7)+.38*grit(stone*6.)+.16*grit(stone*19.);
      float grain=sin(stone.y*8.+v*2.6+sin(stone.x*2.));
      diffuseColor.rgb*=.42+.83*v+.11*grain;
      diffuseColor.rgb+=vec3(.13,.08,.036)*smoothstep(1.04,1.33,v);
    `);
  };
  return mat
}
function plumes(){
  const xyz=[],rgb=[];
  for(let j=0;j<9;j++){
    const angle=j*2.39996,r=.38+.049*j;
    const v=(k,sign)=>{
      const h=[0,.33,.72,1][k],w=sign*[.072,.142,.12,.002][k],x=r*(.19+h*h);
      return [x*Math.cos(angle)-w*Math.sin(angle),h*(1.12-.33*r),x*Math.sin(angle)+w*Math.cos(angle)]
    };
    for(let k=0;k<3;k++)for(const [d,e] of [[0,-1],[1,-1],[1,1],[1,1],[0,1],[0,-1]]){
      xyz.push(...v(k+d,e));rgb.push(...[[.06,.13,.15],[.32,.62,.6],[.85,.95,.94],[1,1,1]][k+d])
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();return g
}
function base(){
  const g=new T.IcosahedronGeometry(1,6),p=g.attributes.position,arr=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),y=p.getY(i),a=Math.atan2(z,x);
    const hash=Math.sin(x*32+4*z)*Math.sin(y*29+x*8)+.7*Math.cos(12*y-4*z);
    const r=12*(1+.09*Math.sin(5*a)+.07*Math.cos(9*a)+.055*hash);
    p.setXYZ(i,x*r,3.9*y-3.35+.43*hash,z*r);
    arr.push(...color('#354654').lerp(color('#9f815f'),.23*clamp(.7*hash)).multiplyScalar(.92+.24*hash).toArray())
  }
  g.computeVertexNormals();g.setAttribute('color',new T.Float32BufferAttribute(arr,3));
  return new T.Mesh(g,mineral())
}
function glow(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=48;
  const g=canvas.getContext('2d'),grad=g.createRadialGradient(24,24,0,24,24,24);
  grad.addColorStop(0,'#fff');grad.addColorStop(.24,'#ffffffbb');grad.addColorStop(1,'#ffffff00');
  g.fillStyle=grad;g.fillRect(0,0,48,48);
  return new T.CanvasTexture(canvas)
}
export function reef(canvas,onPick){
  if(!canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true}))return flatView(canvas,onPick);
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});
  const camera=new T.PerspectiveCamera(31,1,.1,2200),scene=new T.Scene();
  const controls=new OrbitControls(camera,canvas);
  controls.enableDamping=true;controls.dampingFactor=.14;controls.minDistance=8;controls.maxDistance=1900;controls.maxPolarAngle=pi*.8;
  scene.add(new T.HemisphereLight(0xcbdfff,0x47628b,1.34));
  function light(c,x,y,z,a){
    const l=new T.DirectionalLight(c,a);l.position.set(x,y,z);scene.add(l)
  }
  light('#ffddbc',-32,52,31,2.5);light('#55e9ff',44,12,-23,3.65);light('#ff9e62',-26,15,-30,2);
  const bed=base();scene.add(bed);
  let data,layer,selected,extent,aim,follow=true,dirty=true,w,h,angle=.42;
  function fit(reset=false){
    if(!data)return;
    const bounds=new T.Box3().setFromPoints([vec(-7,-4,-7),vec(7,0,7)]);
    for(const s of data.bands)bounds.expandByPoint(vec(...s.b));
    aim=bounds.getCenter(vec());const d=bounds.getSize(vec());
    extent=Math.max(d.y+9,(Math.max(d.x,d.z)+9)/camera.aspect);
    const zoom=extent*((data.links?2.36:2.15)+Math.min(.37,Math.max(0,1-camera.aspect)*.38));
    if(reset){
      controls.target.copy(aim);
      const viewAngle=data.links?1.1:angle;
      camera.position.copy(aim).add(vec(Math.sin(viewAngle),data.links?.46:.32,Math.cos(viewAngle)).normalize().multiplyScalar(zoom));
    }else if(follow){
      const look=camera.position.clone().sub(controls.target).normalize();
      controls.target.copy(aim);camera.position.copy(aim).addScaledVector(look,zoom)
    }
    controls.update();dirty=true
  }
  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.setSize(w,h,false);
    camera.aspect=w/h;camera.updateProjectionMatrix();fit();dirty=true
  }
  new ResizeObserver(resize).observe(canvas);resize();
  const obj=new T.Object3D();
  const objects=[];
  function inst(geometry,n,material){
    const m=new T.InstancedMesh(geometry,material,n);m.count=0;m.frustumCulled=false;
    m.userData.pick=[];scene.add(m);objects.push(m);return m
  }
  const living=inst(plumes(),maxBands*24,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x042427,shininess:25}));
  const shard=inst(new T.ConeGeometry(1,1,5),maxBands*38,new T.MeshPhongMaterial({flatShading:true,shininess:38}));
  const channels=inst(new T.CylinderGeometry(1,1,1,24),maxBands,new T.MeshBasicMaterial());
  const core=inst(new T.SphereGeometry(1,14,8),maxBands,new T.MeshBasicMaterial());
  const weld=inst(new T.CylinderGeometry(1,1,1,14),maxBands,new T.MeshBasicMaterial());
  const pins=inst(new T.SphereGeometry(1,10,6),maxBands*2,new T.MeshBasicMaterial());
  const wallMat=mineral(),simple=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const idx=[];
  let body=null,points,swirl=[];
  function place(m,id,center,axis,r,len,c,spin=0){
    obj.position.copy(center);obj.quaternion.setFromUnitVectors(up,axis);obj.rotateY(spin);
    obj.scale.set(r,len,r);obj.updateMatrix();
    const k=m.count++;m.setMatrixAt(k,obj.matrix);m.setColorAt(k,c);m.userData.pick[k]=id
  }
  const halo=glow();
  const motes=new T.BufferGeometry();
  const cloud=new T.Points(motes,new T.PointsMaterial({map:halo,transparent:true,vertexColors:true,opacity:.74,
    depthWrite:false,blending:T.AdditiveBlending,size:.7}));
  cloud.frustumCulled=false;scene.add(cloud);
  const ring=new T.Mesh(new T.TorusGeometry(1,.028,5,56),new T.MeshBasicMaterial({color:'#fff6bf',depthTest:false}));
  ring.renderOrder=5;scene.add(ring);
  function update(next,which,id,reset=false){
    data=next;layer=which;selected=id;
    const bands=data.bands,xray=layer==='channel'||layer==='joins',coated=layer==='living';

    idx.length=0;swirl=[];ring.visible=false;
    for(const m of objects)m.count=0;
    if(body){scene.remove(body);body.geometry.dispose()}
    const coords=[],rgb=[],tri=[],basis=[],dots=[],tints=[];
    const n=24;
    function connect(a,b,i){
      for(let j=0;j<n;j++){
        const k=(j+1)%n;
        tri.push(a+j,a+k,b+k,b+k,b+j,a+j);idx.push(i,i)
      }
    }
    for(const s of bands){
      const i=s.i,tip=!s.kids.length,parent=bands[s.parent];
      const a=vec(...s.a),b=vec(...s.b),dir=vec(...s.dir),mid=a.clone().lerp(b,.5);
      const start=parent?basis[parent.i].normal:dir;
      const end=tip||s.kids.length>1?dir:dir.clone().add(vec(...bands[s.kids[0]].dir)).normalize();
      const ref=parent?basis[parent.i].u:vec(1,0,0);
      const u=ref.clone().addScaledVector(end,-ref.dot(end)).normalize(),v=end.clone().cross(u);
      basis[i]={normal:end,u,v};
      const dye=layer==='stress'?ramp(s.load/data.strength):layer==='heat'?ramp((s.T-4)/75):!s.carbon?color('#677988'):
        color('#958568').lerp(color('#dfc797'),.51+.31*Math.cos(i*3.14));
      const internal=color('#882d24').lerp(color('#ffba53'),clamp((s.inlet-4)/195));
      if(xray){
        const tint=layer==='joins'?color(!s.carbon?'#415460':'#408c93'):ramp((s.inlet-4)/195);
        const width=layer==='joins'?s.r*.54:s.r;
        place(channels,i,mid,dir,width,3.02,tint);
        place(core,i,a,dir,width,width,tint);
      }else{
        // Parallel transport of a fluted cross-section makes adjacent ends meet.
        let last;
        const border=(f,r,c,outer)=>{
          const anchor=coords.length/3;
          const normal=start.clone().lerp(end,f).normalize();
          const ex=ref.clone().addScaledVector(normal,-ref.dot(normal)).normalize(),ez=normal.clone().cross(ex);
          const center=a.clone().lerp(b,f);
          for(let j=0;j<n;j++){
            const theta=tau*j/n,flute=.057*Math.cos(6*theta)+.034*Math.sin(4*theta+.19*(s.level||b.y));
            const radius=r*(1+(outer?flute+.021*Math.sin(theta*7+center.y*2):flute*.19));
            const q=center.clone().addScaledVector(ex,radius*Math.cos(theta)).addScaledVector(ez,radius*Math.sin(theta));
            coords.push(...q.toArray());rgb.push(...c.toArray())
          }
          if(last!==undefined)connect(last,anchor,i);last=anchor
        };
        const prev=parent?(parent.R+s.R)*.5:s.R;
        const nextR=tip||s.kids.length>1?s.R:.5*(s.R+bands[s.kids[0]].R);
        border(0,prev,dye.clone().multiplyScalar(coated?.52:1),true);
        border(.18,s.R*1.04,dye,true);border(.82,s.R*1.025,dye,true);
        border(1,nextR,dye.clone().multiplyScalar(coated?.73:1),true);
        if(tip){
          border(1,s.r+.09,color('#ffe2a4'),false);border(1,s.r,internal,false);
          border(.52,s.r,internal.clone().multiplyScalar(.35),false);
          place(channels,i,mid,dir,s.r*1.04,.15,internal)
        }
        if(!parent){last=undefined;border(0,prev,dye,true);border(0,s.r,internal,false)}
      }
      if(coated){
        for(let j=0;j<23;j++){
          const dice=k=>random(s.key,j,k),theta=j*2.39996+dice(2)*.5;
          const side=u.clone().multiplyScalar(Math.cos(theta)).addScaledVector(v,Math.sin(theta));
          const normal=side.clone().multiplyScalar(.35+.64*dice(3)).addScaledVector(dir,.6+dice(4)).normalize();
          const root=a.clone().lerp(b,dice(1)*.97).addScaledVector(side,s.R*.94);
          const height=.55+dice(5)*1.83;
          const chalk=color('#8f8873').lerp(color('#fff2d4'),dice(6));
          place(shard,i,root.clone().addScaledVector(normal,height*.35),normal,.22+dice(7)*.34,height,	chalk,theta);
          if(!s.carbon||dice(8)>.73)continue;
          const c=color('#34c8bb').lerp(color('#9bebaf'),clamp((s.T-34)/24)).lerp(color('#ff8f51'),clamp((s.T-48)/19));
          c.multiplyScalar(.59+.76*dice(9));
          const scale=(.36+dice(10)*.61)*Math.min(1,Math.sqrt(s.carbon/100));
          place(living,i,root.clone().addScaledVector(normal,height*.36),normal,scale,scale*1.63,c,theta)
        }
      }
      if(layer!=='joins'&&(tip||xray)){
        const count=tip?28:3;
        for(let k=0;k<count;k++){
          const key=i*341+k;
          const speed=clamp(Math.sqrt(s.flow)*1.8);
          const c=tip?internal:color('#fff7d2');
          dots.push(0,0,0);tints.push(...c.toArray());
          swirl.push({b:s.reverse?a:b,dir:s.reverse?dir.clone().negate():dir,tip,speed,key,r:s.r,phi:random(key,12)*tau,t:random(key,13)})
        }
      }
      if(id===i){
        ring.position.copy(mid);ring.quaternion.setFromUnitVectors(vec(0,0,1),dir);
        ring.scale.setScalar((xray?s.r:s.R)+.57);ring.visible=true
      }
    }
    for(const l of data.links||[]){
      const a=vec(...bands[l.a].b),b=vec(...bands[l.b].b);
      const axis=b.clone().sub(a).normalize(),mid=a.clone().lerp(b,.5);
      const focus=id===l.a||id===l.b;
      const hue=focus?color('#fffbd3'):layer==='stress'?ramp(l.load/data.strength):color('#ffab4a');
      const radius=layer==='joins'?Math.max(.57,l.r*.8):xray?l.r:l.R;
      place(weld,l.a,mid,axis,radius,l.span,hue);
      if(layer==='joins'||focus){
        for(const [at,i] of [[a,l.a],[b,l.b]]){
          const r=Math.max(radius*1.28,bands[i].r*.64);
          place(pins,i,at,axis,r,r,hue)
        }
      }
      if(xray){
        const start=l.reverse?b:a,end=l.reverse?a:b;
        for(let j=0;j<7;j++){
          dots.push(0,0,0);tints.push(1,.97,.58);
          swirl.push({start,end,t:j/7,speed:clamp(Math.sqrt(l.flow)*11)})
        }
      }
    }
    for(const m of objects){
      m.boundingSphere=null;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geo.setIndex(tri);geo.computeVertexNormals();body=new T.Mesh(geo,coated?wallMat:simple);
    body.visible=!xray;scene.add(body);
    cloud.geometry.dispose();cloud.geometry=new T.BufferGeometry();
    points=new T.Float32BufferAttribute(dots,3);cloud.geometry.setAttribute('position',points);cloud.geometry.setAttribute('color',new T.Float32BufferAttribute(tints,3));
    if(reset)follow=true;
    fit(reset);cloud.material.size=Math.max(.35,extent/85);
    dirty=true
  }
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let prior=0;
  function paint(ms){
    if(!data||!w||document.hidden)return;
    controls.update();
    if(!dirty&&(reduced||ms-prior<45))return;
    prior=ms;
    for(let i=0;i<swirl.length;i++){
      const {b,dir,tip,speed,r,phi,t}=swirl[i];
      const f=(t+(reduced?0:ms)*.00045*speed)%1;
      if(swirl[i].start){
        const {start,end}=swirl[i];
        points.setXYZ(i,start.x*(1-f)+end.x*f,start.y*(1-f)+end.y*f,start.z*(1-f)+end.z*f);
        continue
      }
      const x=tip?f*5:-3*(1-f),rad=tip?r*(.88-f*.62):r*1.012;
      const a=phi+f*1.4;
      points.setXYZ(i,b.x+dir.x*x+Math.cos(a)*rad,b.y+dir.y*x+(tip?f*f*3:0),b.z+dir.z*x+Math.sin(a)*rad)
    }
    points.needsUpdate=true;
    renderer.render(scene,camera);dirty=false
  }
  renderer.setAnimationLoop(paint);
  controls.addEventListener('start',()=>follow=false);
  controls.addEventListener('change',()=>dirty=true);
  const ray=new T.Raycaster();let down;
  canvas.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
  canvas.addEventListener('pointerup',e=>{
    if(!down||!body||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;
    const rect=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2((e.clientX-rect.left)*2/w-1,1-(e.clientY-rect.top)*2/h),camera);
    const hit=ray.intersectObjects(body.visible?[body,...objects]:objects)[0];
    onPick(hit?(hit.object===body?idx[hit.faceIndex]:hit.object.userData.pick[hit.instanceId]):-1)
  });
  return {update,fit(){follow=true;fit(true)},spin(on){controls.autoRotate=on;controls.autoRotateSpeed=.94;dirty=true}}
}

// Orthographic fallback with interactive rotation when WebGL is disabled.
function flatView(canvas,onPick){
  const ctx=canvas.getContext('2d');let turn=.42,frame,mode,id,hit=[],down,spin=false;
  function draw(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!frame||!w||!h)return;
    canvas.width=w*2;canvas.height=h*2;ctx.scale(2,2);
    const c=Math.cos(turn),s=Math.sin(turn),P=v=>[c*v[0]-s*v[2],.3*(s*v[0]+c*v[2])-v[1],s*v[0]+c*v[2]];
    const nodes=frame.bands.map(b=>({...b,x:P(b.a),y:P(b.b)})).sort((a,b)=>a.y[2]-b.y[2]);
    const scale=Math.min(w/(Math.max(9,...nodes.map(b=>Math.abs(b.y[0])))*2+10),h/(Math.max(9,...nodes.map(b=>-b.y[1]))+18));
    hit=[];ctx.translate(w/2,h-scale*7);ctx.scale(scale,scale);ctx.lineCap='round';
    for(const b of nodes){
      const tint=mode==='stress'?ramp(b.load/frame.strength):mode==='joins'?color('#408c93'):mode==='channel'?ramp((b.inlet-4)/195):mode==='heat'?ramp((b.T-4)/75):color(b.carbon?'#74c8ae':'#5d7682');
      const R=mode==='joins'?b.r*.54:mode==='channel'?b.r:b.R;
      for(const [f,x] of [[1.02,b.i===id?'#fff4ab':'#091820'],[.96,'#'+tint.getHexString()],[.46,'#ffffff38']]){
        ctx.strokeStyle=x;ctx.lineWidth=R*2*f;ctx.beginPath();ctx.moveTo(...b.x.slice(0,2));ctx.lineTo(...b.y.slice(0,2));ctx.stroke()
      }
      if(!b.kids.length){ctx.fillStyle='#ff9151';ctx.beginPath();ctx.arc(b.y[0],b.y[1],b.r,0,tau);ctx.fill()}
      hit.push([w/2+b.y[0]*scale,h-scale*7+b.y[1]*scale,b.i])
    }
    for(const l of frame.links||[]){
      const a=P(frame.bands[l.a].b),b=P(frame.bands[l.b].b);
      ctx.lineWidth=2*(mode==='joins'?l.r:l.R);
      ctx.strokeStyle=mode==='stress'?'#'+ramp(l.load/frame.strength).getHexString():id===l.a||id===l.b?'#fffbd3':'#ffab4a';
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()
    }
  }
  canvas.onpointerdown=e=>{down=[e.clientX,turn];canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{if(down){turn=down[1]+(e.clientX-down[0])*.014;draw()}};
  canvas.onpointerup=e=>{
    if(down&&Math.abs(e.clientX-down[0])<5){
      const distance=a=>Math.hypot(a[0]-e.offsetX,a[1]-e.offsetY);
      const nearest=hit.sort((a,b)=>distance(a)-distance(b))[0];
      onPick(nearest&&distance(nearest)<44?nearest[2]:-1)
    }
    down=null
  };
  canvas.onpointercancel=()=>down=null;
  new ResizeObserver(draw).observe(canvas);
  setInterval(()=>{if(spin&&!document.hidden){turn+=.012;draw()}},50);
  return {update(f,l,i){frame=f;mode=l;id=i;draw()},fit(){turn=.42;draw()},spin(a){spin=a}}
}

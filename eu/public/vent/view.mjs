import * as T from './lib/three.mjs';
import {OrbitControls} from './lib/orbit.mjs';
import {solid,bore,N,H,sites,index,size,point,tau} from './shape.mjs';
import {random} from './model.mjs';
const V=(...v)=>new T.Vector3(...v),C=s=>new T.Color(s);
const pos=([x,y,z])=>V(x,z,-y);
const sat=t=>Math.min(1,Math.max(0,t));
const sea=['#253c63','#19a8bc','#98dca7','#f2c357','#ed6239','#a42345'];
export const layers={
 life:{label:'Organism'},
 heat:{label:'Wall temperature',min:'4°C',max:'104°C+',colors:sea},
 mineral:{label:'Calcite saturation Ω',min:'0',max:'2+',colors:['#323451','#66568e','#b4afaf','#70d6ab','#fff4b6']},
 flow:{label:'Received / initial pore flow',min:'0',max:'2×+',colors:['#753519','#d4844c','#8ba4a6','#27cebb','#acfceb']},
 oxygen:{label:'O₂ export · µmol / day',min:'0',max:'7+',colors:['#19283b','#295995','#18afb2','#9cf9cc','#f6f399']},
};
const ramps=Object.fromEntries(Object.entries(layers).filter(([,v])=>v.colors).map(([k,v])=>[k,v.colors.map(C)]));
function color(m,i,mode){
  const f=m.fields[i];
  const u=sat(mode==='heat'?(f.T-4)/100:mode==='mineral'?f.omega/2:mode==='flow'?f.ratio/2:f.oxygen*4/7),r=ramps[mode];
  const p=u*(r.length-1),a=Math.min(r.length-2,Math.floor(p));
  return r[a].clone().lerp(r[a+1],p-a)
}
function makeGeometry(coords,colors){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  if(colors)geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  return geo
}
function stem(kind){
  const coords=[],colors=[];
  function tri(a,b,c,ca,cb=ca,cc=ca){
    coords.push(...a,...b,...c);colors.push(...ca,...cb,...cc)
  }
  const tube=kind==='tube';
  // A mesh glyph is drawn per occupied site. Its geometry is not an extra birth.
  const profile=tube?[[0,.65],[.46,.58],[.81,.44],[.91,.48],[1,.34]]:[[0,.71],[.64,.98],[.82,.93],[1,.25]];
  const vals=tube?[.14,.5,.92,.82,1]:[.28,.76,1,.95];
  const n=6;
  function pt(i,j){
    const a=i/n*tau,r=profile[j][1],t=profile[j][0];
    return [r*Math.cos(a)+.25*t*t,t,r*Math.sin(a)]
  }
  for(let j=0;j<profile.length-1;j++)for(let i=0;i<n;i++){
    let a=pt(i,j),b=pt(i,j+1),c=pt(i+1,j+1),d=pt(i+1,j);
    let g=vals[j],h=vals[j+1],lo=[g*.76,g*.9,g],hi=[h*.95,h,h];
    tri(a,b,c,lo,hi,hi);tri(c,d,a,hi,lo,lo)
  }
  for(let i=0;i<n;i++)tri(pt(i,profile.length-1),[.25,1,0],pt(i+1,profile.length-1),[1,1,1]);
  return makeGeometry(coords,colors)
}
function fronds(){
  const xyz=[],col=[];
  for(let j=0;j<11;j++){
    const a=j*2.39996,radius=.39+j*.052;
    const leaf=(k,sign)=>{
      const d=[0,.18,.56,1][k],w=sign*[.04,.125,.095,.002][k],r=radius*(.16+.96*d);
      return [Math.cos(a)*r-w*Math.sin(a),d*(1.25-radius*.54)+.08*Math.sin(d*Math.PI),Math.sin(a)*r+w*Math.cos(a)];
    };
    const shade=[[.045,.19,.18],[.32,.55,.53],[.86,.98,.94],[1,1,.72]];
    for(let k=0;k<3;k++)for(const [s,e] of [[0,-1],[1,-1],[0,1],[0,1],[1,-1],[1,1]]){
      xyz.push(...leaf(k+s,e));col.push(...shade[k+s])
    }
  }
  return makeGeometry(xyz,col)
}
function stoneMaterial(){
  const m=new T.MeshPhongMaterial({vertexColors:true,shininess:14,specular:0x374351});
  m.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 pp;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npp = position;');
    shader.fragmentShader=`
      varying vec3 pp;
      float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+33.33);return fract((p.x+p.y)*p.z);}
      float grit(vec3 p){vec3 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
        return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),u.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),u.x),u.y),
        mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),u.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1)),u.x),u.y),u.z);}
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float f=grit(pp*.43)+.46*grit(pp*2.9)+.19*grit(pp*9.);
      float bed=sin(pp.y*5.+f*9.+.1*pp.x);
      diffuseColor.rgb*=.41+1.0*f+.18*bed;
      diffuseColor.rgb+=vec3(.18,.122,.067)*smoothstep(.956,1.,bed)*smoothstep(.6,1.1,f);
    `);
  };
  return m
}
function rockBase(){
  const pts=[],colors=[];
  const n=78;
  const rings=[[9,-.85],[14,1],[18,1.6],[22,1.3],[26,.35],[28,-.5],[26,-2.5],[21,-4.2],[14,-5]];
  function v(i,k){
    i=(i+n)%n;
    const a=i*tau/n,r=rings[k][0]+2*Math.sin(a*3)+1.38*Math.cos(a*7)+random(78,i,k)*1.8;
    return [r*Math.sin(a),rings[k][1]+1.65*random(798,i,k)-.9+.32*Math.sin(a*5),r*Math.cos(a)]
  }
  for(let i=0;i<n;i++)for(let k=0;k<rings.length-1;k++){
    const a=v(i,k),b=v(i+1,k),c=v(i+1,k+1),d=v(i,k+1);
    let tint=C('#43545d').multiplyScalar((.34+random(89,i,k)*.9)*(k<4?1:.6));
    for(const t of [a,d,b,b,d,c]){pts.push(...t);colors.push(...tint.toArray())}
  }
  const m=new T.Mesh(makeGeometry(pts,colors),stoneMaterial());m.material.side=T.DoubleSide;
  return m
}
export function view(canvas,onPick){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(1.65,devicePixelRatio));
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.4,390);
  const controls=new OrbitControls(cam,canvas);
  controls.enableDamping=true;controls.dampingFactor=.11;controls.maxPolarAngle=Math.PI*.60;
  controls.minDistance=21;controls.maxDistance=238;controls.enablePan=true;
  scene.add(new T.HemisphereLight(0xbde4fc,0x705744,1.3));
  function sun(color,p,k){let l=new T.DirectionalLight(color,k);l.position.set(...p);scene.add(l)}
  sun(0xffe6c5,[-40,55,24],2.25);sun(0x5ce4fb,[26,24,-22],3.6);
  const fire=new T.PointLight(0xff7633,160,33,1.4);fire.position.set(0,49,0);scene.add(fire);
  const base=rockBase();scene.add(base);
  let current,mode='life',cut=false,viewW=0,viewH=0,picked=-1,showPick=false,dirty=true;
  const pointer=new T.Vector2(),caster=new T.Raycaster(),targets=[];
  let down;
  function focus(){
    const z=Math.max(116,114/cam.aspect);
    controls.target.set(0,21.5,0);
    cam.position.set(z*.22,21.5+z*.37,z*.91);
    controls.update();dirty=true
  }
  function face(id){
    const s=sites[id];
    const z=Math.max(116,114/cam.aspect);
    controls.target.set(0,21.5,0);
    cam.position.set(z*.94*Math.sin(s.a),21.5+z*.23,z*.94*Math.cos(s.a));
    controls.update();dirty=true;
  }
  function sizeView(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(w&&h&&(w!==viewW||h!==viewH)){
      const first=!viewW;
      viewW=w;viewH=h;
      renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(first)focus();dirty=true
    }
  }
  new ResizeObserver(sizeView).observe(canvas);sizeView();
  const axis=V(0,1,0),obj=new T.Object3D();
  function inst(geometry,max,mat={}){
    const s=new T.InstancedMesh(geometry,new T.MeshPhongMaterial({vertexColors:true,shininess:30,...mat}),max);
    s.frustumCulled=false;s.userData.pick=[];targets.push(s);scene.add(s);return s
  }
  const shells=inst(stem('crystal'),size*2);
  const stems=inst(stem('tube'),size);
  const fans=inst(fronds(),size,{side:T.DoubleSide,shininess:10,emissive:0x033331});
  const marker=new T.Mesh(new T.TorusGeometry(1.35,.10,6,32),new T.MeshBasicMaterial({color:0xffed98,depthTest:false}));
  marker.renderOrder=3;marker.visible=false;scene.add(marker);

  const rock=stoneMaterial(), heatMat=new T.MeshBasicMaterial({vertexColors:true}), cutMat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide});
  let body,surface,wires,indices,boreRadius=bore;
  function wall(){
    if(surface){
      for(const o of [surface,body,wires]){scene.remove(o);o.geometry.dispose()}
      wires.material.dispose();
    }
    const sh=cut?solid(5,32):solid();
    if(boreRadius!==bore)for(const v of sh.points){
      if(Math.abs(Math.hypot(v[0],v[1])-bore)<.00001){v[0]*=boreRadius/bore;v[1]*=boreRadius/bore}
    }
    const pt=[],co=[],rest=[],rc=[],edges=[];indices=[];
    let n=0;
    for(let k=0;k<sh.faces.length;k++){
      const face=sh.faces[k],kind=sh.kind[k];
      if(kind==='wall'){
        const i=(cut?5:0)+Math.floor(n/(2*H)),j=Math.floor(n/2)%H;
        n++;indices.push(index(i,j));
        for(const v of face){pt.push(...pos(sh.points[v]).toArray());co.push(1,1,1)}
        if(n%2===1)for(const [a,b] of [[point(i,j),point(i+1,j)],[point(i,j),point(i,j+1)]])edges.push(...pos(a).toArray(),...pos(b).toArray());
      }else for(const v of face){
        const q=pos(sh.points[v]);rest.push(...q.toArray());
        let c=C(kind==='bore'?'#fd692c':kind==='lip'?'#b1aa94':'#dfae71');
        if(kind==='cut')c.lerp(C('#fff1d3'),sat((Math.hypot(q.x,q.z)-boreRadius)/6));
        rc.push(...c.toArray())
      }
    }
    surface=new T.Mesh(makeGeometry(pt,co),rock);body=new T.Mesh(makeGeometry(rest,rc),cutMat);
    wires=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(edges,3)),new T.LineBasicMaterial({color:0x061421,transparent:true,opacity:.35}));
    wires.scale.x=wires.scale.z=1.002;scene.add(surface,body,wires);
  }
  wall();
  function put(mesh,i,p,v,width,len,color,spin){
    obj.position.copy(p);obj.quaternion.setFromUnitVectors(axis,v);obj.rotateY(spin);
    obj.scale.set(width,len,width);obj.updateMatrix();const k=mesh.count++;
    mesh.setMatrixAt(k,obj.matrix);mesh.setColorAt(k,color);mesh.userData.pick[k]=i;
  }
  const layersColor=sites.map(s=>C('#53616a').lerp(C('#ab845d'),random(45,s.id)*.52).multiplyScalar(.47+.58*random(43,s.id)));
  function update(m,layer=mode,section=cut,selected=picked,probe=showPick){
    current=m;mode=layer;
    const aperture=m.p.bore??bore;
    if(cut!==section||boreRadius!==aperture){boreRadius=aperture;cut=section;wall();if(cut)focus()}
    picked=selected;showPick=probe;
    const organism=mode==='life';
    base.visible=!cut;wires.visible=!organism;
    surface.material=organism?rock:heatMat;
    const cols=surface.geometry.attributes.color;
    cutMat.color.set('#ffffff');
    const tint=C('#607b88').lerp(C('#fd692c'),sat((m.p.hot-4)/190));
    if(body.userData.interior===undefined)body.userData.interior=body.geometry.attributes.color.array.slice();
    const inner=body.geometry.attributes.color;
    for(let i=0;i<inner.count;i++){
      const raw=body.userData.interior;
      if(raw[3*i+1]<.15&&raw[3*i]>.9)inner.setXYZ(i,tint.r,tint.g,tint.b);
    }
    inner.needsUpdate=true;
    for(let k=0;k<indices.length;k+=2){
      const i=indices[k],col=organism?layersColor[i]:color(m,i,mode);
      for(let j=0;j<6;j++)cols.setXYZ(3*k+j,col.r,col.g,col.b)
    }
    cols.needsUpdate=true;
    for(const o of targets)o.count=0;
    marker.visible=false;
    for(const s of sites){
      if(cut&&(s.i<5||s.i>=37))continue;
      const i=s.id,c=m.cells[i],f=m.fields[i];
      if(!organism||(!c.carbon&&!c.stone)){if(!probe||i!==picked)continue}
      const a=s.a,rnd=random(m.p.seed,i,0,39),u=V(Math.sin(a),0,Math.cos(a)),p=V(s.x,s.z,-s.y);
      const direction=u.clone().multiplyScalar(.76+.35*rnd).add(V((rnd-.5)*.47,.52+.58*random(14,i),.07)).normalize();
      const sleeve=Math.min(5,Math.sqrt(f.mm)*6.1);
      let tip=p.clone().addScaledVector(u,.15);
      if(organism&&sleeve>.04){
        const q=C('#e4d7ae').lerp(C('#fafaf3'),rnd);
        put(shells,i,p.clone().addScaledVector(u,-.12),direction,.68+.32*rnd,sleeve+.14,q,rnd*6);
        if(sleeve>.9)put(shells,i,p.clone().addScaledVector(V(Math.cos(a),0,-Math.sin(a)),.59),u.clone().addScaledVector(axis,.25).normalize(),.47,sleeve*.72,q,.1+rnd*3);
        tip=p.clone().addScaledVector(direction,sleeve)
      }
      if(organism&&c.carbon){
        const b=Math.sqrt(c.carbon/18),l=(1.05+2.5*rnd)*b+.48;
        const foot=p.clone().addScaledVector(direction,Math.max(-.1,sleeve-.32));
        const shaft=C('#d3ede7').lerp(C('#f2bf94'),.22+rnd*.45);
        if(c.tint)shaft.lerp(C(c.tint),.49);
        put(stems,i,foot,direction,.48+b*.34,l,shaft,rnd*5);
        tip=foot.clone().addScaledVector(direction,l-.12);
        const warmth=sat((f.T-36)/21);
        const tint=c.tint?C(c.tint):C('#3ed9c4').lerp(C('#d2f5ad'),warmth*.88).lerp(C('#ff8155'),sat(c.stress*1.3));
        tint.multiplyScalar(c.tint?1.03+.70*rnd:.55+.7*rnd);
        put(fans,i,tip,direction,b*(.77+.54*rnd),b*(1.26+rnd),tint,rnd*6);
        tip.addScaledVector(direction,b)
      }
      if(probe&&i===picked){
        marker.position.copy(tip);marker.quaternion.copy(cam.quaternion);marker.visible=true
      }
    }
    for(const o of targets){
      o.boundingSphere=null;o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true
    }
    fire.intensity=Math.max(0,m.p.hot-4)*.85;
    dirty=true
  }
  // Tracers are illustrative. Their speed is not the growth clock.
  const dustGeo=new T.BufferGeometry(),dust=new Float32Array(3*980),dc=[];
  for(let i=0;i<980;i++)dc.push(...C(i<160?'#ff9453':'#77cfdb').multiplyScalar(.3+random(4,i)*.65).toArray());
  dustGeo.setAttribute('position',new T.BufferAttribute(dust,3));dustGeo.setAttribute('color',new T.Float32BufferAttribute(dc,3));
  const dots=new T.Points(dustGeo,new T.PointsMaterial({vertexColors:true,transparent:true,size:.22,opacity:.65,depthWrite:false,blending:T.AdditiveBlending}));
  dots.frustumCulled=false;scene.add(dots);
  const scale=canvas.parentElement.querySelector('[data-ruler]');
  function render(time){
    marker.quaternion.copy(cam.quaternion);
    if(scale)scale.style.width=(10*viewH/(2*Math.tan(cam.fov*Math.PI/360)*cam.position.distanceTo(controls.target)))+'px';
    for(let i=0;i<980;i++){
      const x=random(29,i),y=random(36,i),z=random(71,i);
      if(i<160){
        const h=(y*85+time*.012)%85;
        dust[i*3]=Math.cos(x*tau)*(1+z*4)+Math.max(0,h-48)*(.1+.12*Math.sin(h*.22+z));
        dust[i*3+1]=current?.p.hot>4?h:-100;dust[i*3+2]=Math.sin(x*tau)*(1+z*4);
      }else{
        dust[i*3]=(x*124+time*.001*(current?.p.flow||0)*4)%124-62;
        dust[i*3+1]=y*88-20;dust[i*3+2]=z*94-50;
      }
    }
    dustGeo.attributes.position.needsUpdate=true;
    renderer.render(scene,cam); dirty=false;
  }
  let last=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  controls.addEventListener('change',()=>dirty=true);
  renderer.setAnimationLoop(t=>{
    if(!canvas.clientWidth||!canvas.clientHeight)return;
    controls.update();
    if(dirty||(!reduced&&t-last>50)){last=t;render(reduced?0:t)}
  });
  canvas.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
  canvas.addEventListener('pointerup',e=>{
    if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;
    const b=canvas.getBoundingClientRect();
    pointer.set(2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height);
    caster.setFromCamera(pointer,cam);
    const hit=caster.intersectObjects([surface,body,...targets])[0];
    if(!hit||hit.object===body)return;
    onPick(hit.object===surface?indices[hit.faceIndex]:hit.object.userData.pick[hit.instanceId])
  });
  function png(){
    render(performance.now());
    const out=document.createElement('canvas');
    const w=out.width=canvas.width,h=out.height=canvas.height;
    const ctx=out.getContext('2d');
    ctx.scale(w,h);
    const bg=ctx.createRadialGradient(.53,.40,0,.53,.40,.8);
    for(const [k,t] of [[0,'#113340'],[.39,'#0b202c'],[.76,'#060f19'],[1,'#050c11']])bg.addColorStop(k,t);
    ctx.fillStyle=bg;ctx.fillRect(0,0,1,1);
    ctx.drawImage(canvas,0,0,1,1);
    return out.toDataURL('image/png')
  }
  return {update,focus,face,png};
}

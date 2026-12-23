import * as T from '../lib/three.mjs';
import {random} from '../model.mjs';

// A visual sample of the swarm. Local +X is the head. Coordinates are
// relative to carapace length and explicitly exaggerated in the reef view.
export function krillShape(){
  const points=[],triangles=[],colors=[];
  const C=hex=>new T.Color(hex);
  const vertex=(x,y,z,c)=>{points.push(x,y,z);colors.push(c.r,c.g,c.b)};
  function shell(x,y,z,l,h,w,tint,tilt=0,steps=6){
    const start=points.length/3;
    for(let j=0;j<=4;j++){
      const t=Math.PI*j/4,r=Math.sin(t),u=Math.cos(t);
      for(let k=0;k<steps;k++){
        const a=k*Math.PI*2/steps,s=Math.sin(a),cc=tint.clone().multiplyScalar(.73+.27*s);
        vertex(x+u*l,y+u*tilt+h*r*s,z+w*r*Math.cos(a),cc);
        const i=start+j*steps+k,b=start+j*steps+(k+1)%steps;
        if(j<4)triangles.push(i,b,i+steps,b,b+steps,i+steps)
      }
    }
  }
  function filament(a,b,tint,w){
    const n=points.length/3;
    for(const dx of [-1,1])vertex(a[0]+dx*w,a[1]-dx*w,a[2],tint);
    vertex(...b,tint);triangles.push(n,n+1,n+2)
  }
  const coral=C('#ff815f'),rose=C('#ffab84'),cream=C('#ffe4be'),ruby=C('#ef503d');
  shell(.205,.068,0,.274,.106,.098,coral,.018,9);
  shell(.19,.118,0,.251,.041,.079,cream,.017);
  shell(.433,.096,0,.131,.056,.049,rose,.041);
  for(let j=0;j<6;j++){
    const u=j/6;
    shell(-.016-.083*j,.067-.165*u*u,0,.069,.087-.032*u,.087-.036*u,j%2?rose:coral,.032*u);
    shell(-.045-.083*j,.113-.167*u*u,0,.027,.032-.012*u,.057,cream,.014*u);
  }
  for(const side of [-1,1]){
    shell(.427,.134,.058*side,.051,.054,.04,C('#301b32'));
    shell(.44,.159,.085*side,.015,.017,.012,cream);
    for(let j=0;j<5;j++){
      const x=.31-.061*j;
      filament([x,.008,.032*side],[x-.086,-.187+.012*j,.096*side],cream,.017)
    }
    for(let j=0;j<4;j++){
      const x=-.06-.091*j;
      filament([x,.002,.046*side],[x-.11,-.144-j*.014,.074*side],rose,.027)
    }
    filament([.41,.108,.023*side],[.94,.22,.128*side],cream,.008);
    filament([.4,.065,.042*side],[.84,-.11,.186*side],rose,.009);
    shell(-.56,-.11,.048*side,.106,.041,.041,ruby,.064);
  }
  shell(-.565,-.09,0,.119,.031,.055,cream,.03);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(triangles);g.computeVertexNormals();
  return g
}
export function swarm(scene){
  const timer={value:0};
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  mat.onBeforeCompile=s=>{
    s.uniforms.clock=timer;
    s.vertexShader='uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    vec3 transformed=vec3(position);
    float beat=clock*9.+instanceMatrix[3].x;
    float tail=max(0.,-position.x);
    transformed.y+=sin(beat+tail*4.)*tail*tail*.31;
    if(position.y<-.10&&position.x>-.45)
      transformed.x+=.027*sin(beat*1.8+position.x*21.);
    `)
  };
  const mesh=new T.InstancedMesh(krillShape(),mat,128);
  mesh.frustumCulled=false;mesh.count=0;mesh.visible=false;scene.add(mesh);
  const obj=new T.Object3D(),dir=new T.Vector3();
  return (time,sites,frame,camera)=>{
    timer.value=time;
    let n=0;
    const dist=s=>(s.x-camera.position.x)**2+(s.z-camera.position.z)**2;
    for(const s of sites.filter(s=>frame[s.i].shoal>.4&&dist(s)<58**2).sort((a,b)=>dist(a)-dist(b))){
      const a=frame[s.i],amount=Math.min(24,Math.ceil(.68*Math.sqrt(a.shoal)));
      for(let j=0;j<amount&&n<128;j++){
        const r=k=>random(s.i+380,j,k);
        const t=time*(.26+.16*r(0))+r(1)*Math.PI*2;
        const R=1.3+r(2)*2.15;
        obj.position.set(s.x+R*Math.cos(t),s.y+a.height+.63+r(3)*1.86+.27*Math.sin(t*2.7),s.z+R*.73*Math.sin(t));
        dir.set(-Math.sin(t),.16*Math.cos(t*2.7),.73*Math.cos(t)).normalize();
        obj.rotation.set(0,-Math.atan2(dir.z,dir.x),Math.asin(dir.y),"YXZ");
        obj.scale.setScalar(.58+.5*r(4));obj.updateMatrix();mesh.setMatrixAt(n++,obj.matrix)
      }
    }
    mesh.visible=n>0;mesh.count=n;mesh.instanceMatrix.needsUpdate=true
  }
}

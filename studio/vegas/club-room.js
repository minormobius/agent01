import * as T from './three.js'
import {kit,ink,brass,ivory,lamp,hot,wine,aqua} from './club-kit.js'
import {tau} from './knot.js'
const {sin,cos,PI:pi}=Math
const V=T.Vector3
const radial=(a,r,y)=>new V(r*sin(a),y,r*cos(a))
const pass=`
 varying vec3 p;
 void main(){
  vec4 w=modelMatrix*vec4(position,1.);
  p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
 }`
const velvet=`
 varying vec3 p;
 void main(){
  float a=atan(p.x,p.z),y=p.y;
  float hem=pow(abs(sin(a*8.)),1.6);
  float pleat=150.*a+.34*cos(a*48.+y*.75);
  float b=.52+.46*sin(pleat);
  float shine=pow(b,3.);
  vec3 cloth=vec3(.115,.009,.048)+vec3(.24,.009,.076)*b+vec3(.13,.024,.043)*shine;
  cloth*=.34+.64*pow(.5-.5*cos(a*16.),2.)+.25*sin(y*1.45);
  cloth+=vec3(.035,.015,.074)*(.6+.4*cos(a*8.));
  float trim=y-(13.2-2.8*hem);
  if(trim>0.)cloth*=.78+.27*sin(trim*(5.+hem*6.));
  cloth+=vec3(.68,.33,.09)*(1.-smoothstep(.018,.06,min(abs(trim),abs(trim-.22))));
  gl_FragColor=vec4(cloth,1.);
 }`
const polished=`
 varying vec3 p;
 uniform sampler2D reflection;
 uniform vec2 resolution;
 void main(){
  vec2 uv=gl_FragCoord.xy/resolution;
  float r=length(p.xz);
  float a=atan(p.x,p.z);
  float grating=sin(5.*r+sin(47.*a))*.001;
  vec2 offset=vec2(.001,.004)*(1.+smoothstep(4.,13.,r));
  vec2 q=uv+vec2(0.,grating);
  vec3 reflected=texture2D(reflection,q).rgb*.42;
  reflected+=.145*(texture2D(reflection,q+offset).rgb+texture2D(reflection,q-offset).rgb
              +texture2D(reflection,q+offset.yx).rgb+texture2D(reflection,q-offset.yx).rgb);
  float inlay=smoothstep(.992,1.,sin(4.71239*r));
  float tiles=smoothstep(.997,1.,cos(36.*a));
  float pool=pow(max(0.,cos(a*16.)),10.)*exp(-abs(r-12.));
  vec3 color=mix(vec3(.072,.024,.081),vec3(.19,.036,.079),smoothstep(5.,14.,r));
  color+=vec3(.46,.15,.056)*pool+.065*(inlay+tiles);
  color+=reflected*vec3(.52,.39,.49);
  gl_FragColor=vec4(color,1.);
 }`

function beams(group){
 const lamps=[]
 const shader=new T.ShaderMaterial({vertexShader:`
  varying vec2 tex;
  void main(){
   tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`
  varying vec2 tex;
  uniform vec3 tint;
  void main(){
   float d=abs(tex.x-.5)*2./(.08+.92*tex.y);
   float k=pow(max(0.,1.-d*d),2.)*pow(1.-tex.y,1.5);
   gl_FragColor=vec4(tint,k*.52);
  }`,transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false})
 const plane=new T.PlaneGeometry(1,1)
 for(let i=0;i<10;i++){
  const a=tau*i/10+.29
  const m=shader.clone()
  m.uniforms.tint={value:new T.Vector3(...(i%2?[.3,.53,1]:[1,.31,.42]))}
  const mesh=new T.Mesh(plane,m)
  group.add(mesh)
  lamps.push({mesh,a,from:radial(a,7.6,12.55)})
 }
 const basis=new T.Matrix4()
 return (camera,t)=>{
  for(const {mesh,a,from} of lamps){
   const target=radial(a+.63*sin(t*2+3*a),1.1+1.45*sin(4*t+a),1.2)
   const y=target.clone().sub(from),len=y.length()
   y.normalize()
   const z=camera.position.clone().sub(from).normalize()
   const x=y.clone().cross(z).normalize()
   mesh.position.copy(from).lerp(target,.5)
   mesh.quaternion.setFromRotationMatrix(basis.makeBasis(x,y,x.clone().cross(y)))
   mesh.scale.set(4.8,len,1)
  }
 }
}

// Club furniture is outside the walking ring. Dark and luminous parts
// share instance buffers but keep their own patina and brightness.
export function club(room){
 const kitRoom=kit(room,.39),{part,ball,rod,ring}=kitRoom
 const disc=(y,r,h,c,f=0)=>part('disc',[0,y,0],[r,h,r],c,f)
 const band=(r,y,w,c=brass,f=.88)=>ring([0,y,0],r,w,c,f,undefined,144)
 const walls=new T.Mesh(new T.CylinderGeometry(16,16,17,144,1,true),new T.ShaderMaterial({
  vertexShader:pass,fragmentShader:velvet,side:T.BackSide}))
 walls.position.y=8.5;room.add(walls)
 disc(16.4,16.4,.31,ink)
 for(const y of [.22,3.1,3.37,4.96,5.09,14,14.15,15.84])band(15.75,y,.08,brass,1)
 for(let i=0;i<32;i++){
  const a=i*tau/32
  const p=(r,y,delta=0)=>radial(a+delta,r,y)
  if(i%2===0){
   part('cyl',p(15.71,7.5),[.47,15,.47],ink,.3)
   for(let j=-2;j<=2;j++)rod(p(15.21,1,j*.013),p(15.21,13.62,j*.013),.04,brass,.92)
   for(const y of [.3,.46,4.1,4.23,12.38,13.5])part('cyl',p(15.65,y),[.68,.09,.68],brass,.9)
   for(const d of [-1,1]){
    rod(p(15.08,6.1),p(15.08,8.7,d*.052),.029,lamp,1.67)
    rod(p(15.08,11.3),p(15.08,8.7,d*.052),.029,lamp,1.67)
   }
   part('gem',p(15,8.7),[.23,.83,.23],lamp,2.09)
   part('gem',p(15,6.44),[.11,.5,.11],hot,2.)
  }
  // Upholstered banquettes with a lit cocktail table, coupe and lamp.
  if(i%2&&i!==1){
   for(let j=-3;j<=3;j++){
    const b=a+j*.047
    part('sphere',radial(b,13.74,1.02),[.49,.84,.28],wine,.12,[-.2,b,0])
    part('box',radial(b,13.27,.42),[.676,.75,1.05],wine,.09,[0,b,0])
    ball(radial(b,13.49,1.16),.051,brass,.9)
   }
   const b=p(12,.5)
   part('cyl',b,[.075,1,.075],brass,.95)
   part('cyl',p(12,.064),[.44,.1,.44],ink,.35)
   part('cyl',p(12,1),[.74,.09,.74],brass,.93)
   part('cyl',p(12,1.05),[.72,.031,.72],ink,.4)
   rod(p(12,1.07),p(12,1.47),.039,brass,1)
   part('cone',p(12,1.54),[.241,.25,.241],0xff9354,2.18)
   ball(p(12,1.71),.049,brass,1)
   for(const d of [-1,1]){
    const u=d*.037
    rod(p(12,1.07,u),p(12,1.24,u),.011,ivory,.65)
    part('cone',p(12,1.28,u),[.109,.093,.109],0xffb691,.81,[pi,0,0])
   }
  }
  // Scalloped gold bead swags around the balcony.
  for(let k=0;k<14;k++){
   const x=(k/14-.5)*tau/32
   ball(p(15.39,4.8-.56*sin(k*pi/14),x),.046,lamp,1.78)
  }
 }
 // Suspended concentric chandelier and the illuminated stage dais.
 for(const r of [2.8,3.35,4.15,5.45,7.65,8.2,11.8]){
  band(r,12.95,.09,ink)
  band(r,12.86,.022,lamp,1.88)
 }
 for(let i=0;i<144;i++){
  const a=tau*i/144
  const b=radial(a,4.1,12.88),end=radial(a,4.1,12.39-.45*sin(6*a))
  rod(b,end,.011,brass,.8)
  part('gem',end,[.062,.24,.062],lamp,1.98)
  if(i%6===0)rod(radial(a,2.8,12.96),radial(a,13.9,14),.036,brass,.94)
 }
 for(let i=0;i<10;i++){
  const a=tau*i/10+.29
  part('cyl',radial(a,7.6,12.83),[.34,.52,.34],ink,.75)
  part('sphere',radial(a,7.6,12.55),[.28,.105,.28],i%2?aqua:hot,2.4)
 }
 for(let i=0;i<3;i++){
  const r=5.96-i*.36,y=.09+i*.18
  disc(y,r,.18,i===2?ink:wine,.54)
  band(r,y+.07,.024,i===2?hot:lamp,2.05)
  band(r,y-.04,.016,brass)
 }
 for(let i=0;i<120;i++){
  const a=tau*i/120
  ball(radial(a,5.09,.565),.044,lamp,2.66)
  if(i%5===0){
   rod(radial(a,4.77,.545),radial(a+.123,3.46,.545),.018,brass,1)
   rod(radial(a,4.77,.545),radial(a-.123,3.46,.545),.018,brass,1)
  }
 }
 for(const r of [1.3,1.42,3.45,4.79,4.9,6.23,10.98,11.06])band(r,r>6?.012:.551,.017,brass,1.88)
 kitRoom.end()
 const rays=beams(room)
 const dust=new T.BufferGeometry(),pos=[]
 for(let i=0;i<1200;i++)pos.push(...radial(i*2.39996,3+((i*17.51)%10),.7+i*1.371%11).toArray())
 dust.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 const stars=new T.Points(dust,new T.PointsMaterial({color:0xffc68a,size:.028,transparent:true,opacity:.45,blending:T.AdditiveBlending,depthWrite:false}))
 room.add(stars)
 const uniforms={reflection:{value:null},resolution:{value:new T.Vector2()}}
 const floor=new T.Mesh(new T.PlaneGeometry(34,34),new T.ShaderMaterial({vertexShader:pass,fragmentShader:polished,uniforms}))
 floor.rotation.x=-pi/2
 return {floor,uniforms,update(camera,t){stars.rotation.y=t;rays(camera,t)}}
}

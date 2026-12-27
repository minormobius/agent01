import * as T from './three.js'
import {length} from './ribbon.js'
export const uniforms={paint:{value:null},tile:{value:new T.Vector2()},time:{value:0},sun:{value:0},street:{value:0},motor:{value:0},rush:{value:0}}
export function material(map){
return new T.ShaderMaterial({
 uniforms:{...uniforms,ground:{value:map}},side:T.DoubleSide,
 vertexShader:`
 attribute vec3 tint;
 attribute vec3 info;
 varying vec3 ink,v,world;
 varying vec2 st;
 void main(){
  ink=tint;v=info;st=uv;world=position;
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`
 uniform float time,sun,street,motor;
 uniform sampler2D ground,paint;
 uniform vec2 tile;
 varying vec3 ink,v,world;
 varying vec2 st;
 float hash(vec2 a){
  vec3 k=fract(a.xyx*.1031);
  k+=dot(k,k.yzx+33.33);
  return fract((k.x+k.y)*k.z);
 }
 float line(float y,float r){return 1.-smoothstep(r,r+max(.02,fwidth(y)*.75),abs(y));}
 void main(){
  float kind=v.x,h=v.y,r=v.z;
  vec3 c=ink;
  float night=1.-sun;
  if(kind<.5){ // facade
   vec3 normal=normalize(cross(dFdx(world),dFdy(world)));
   float shade=.52+.37*dot(normal,normalize(vec3(1.,1.,-.45)));
   float x=st.x,y=st.y;
   float hotel=step(27.,h);
   float am=clamp(y/h,.0,1.);
   vec2 p=st/vec2(mix(2.5,4.6,r),mix(3.4,4.5,r));
   vec2 f=abs(fract(p)-.5);
   float lit=hash(floor(p)+floor(ink.xy*200.+.5));
   float spread=max(fwidth(p.x),fwidth(p.y));
   float glass=(1.-smoothstep(.26,.37,f.y))*(1.-smoothstep(.26,.39,f.x));
   float b=step(.40+r*.29,lit)*(.62+.55*lit);
   float windows=mix(glass*b,.17*hash(floor(p*.5))+.05,smoothstep(.55,2.,spread));
   vec3 base=mix(vec3(.055,.043,.12),ink*.39+.08,shade*.62)*(.6+.56*am);
   vec3 light=mix(ink,vec3(1.,.77,.48),.29+r*.47);
   c=base+.11*ink*(.2+.8*shade)+windows*light*(.64+hotel*.76);
   float top=line(h-y,1.25);
   float cols=pow(max(0.,cos(x*.38)),14.);
   float bands=step(.61,r)*line(mod(y+1.8,3.6)-1.8,.27);
   c+=ink*(top*(.54+hotel)+hotel*.45*bands+(.14+hotel*.23)*cols);
   c+=ink*(.18+.26*sin(x*.41))*exp(-y*.046);
   if(y<5.&&r>.28)c+=light*.4*step(.32,fract(x/6.));
   vec3 pale=mix(vec3(.6,.51,.56),ink,.32)*(.53+.68*shade);
   c=mix(c,pale*(1.-glass*.42)+vec3(.13,.22,.29)*glass+ink*top*.21,sun);
  }else if(kind<1.5){ // roof
   vec2 p=st.xy;
   float plant=step(.78,hash(floor(p*.14)));
   c=vec3(.093,.071,.145)+ink*(.125+.07*r)+plant*.052;
   c+=.042*hash(floor(p*.4));
   c=mix(c,c*1.35+.23,sun);
  }else if(kind<2.5){ // lit trim, signs and trusses
   c*=1.-.3*sun;
  }else if(kind<3.5){ // canvas map
   c=texture2D(ground,vec2(.5+st.x/2000.,st.y/${length}.0)).rgb;
   c=mix(c,c*1.25+vec3(.32,.24,.24),sun);
   c+=vec3(.9,.33,.13)*.35*exp(-abs(st.x)*.017)*night;
  }else if(kind<4.5){ // boulevard, lane dividers, moving traffic
   float x=abs(st.x),s=st.y;
   c=mix(vec3(.095,.08,.15),vec3(.27,.25,.32),sun);
   float lane=floor((x-2.)/3.7);
   float dx=mod(x-2.,3.7)-1.85;
   float side=sign(st.x);
   c+=line(abs(x-2.),.16)*vec3(1.,.65,.24);
   if(x<2.)c=vec3(.21,.20,.18);
   if(x>20.5)c=vec3(.24,.19,.29)+sun*.3;
   c+=line(x-20.5,.24)*vec3(.99,.8,.5);
   c+=line(x-23.85,.74)*vec3(1.2,.73,.16);
   if(x>2.&&x<20.5){
    float dash=line(abs(dx)-1.85,.09)*step(.57,fract(s/9.));
    c+=vec3(.51,.46,.42)*dash;
    if(motor>.5){
     vec2 uv=vec2(st.x,s);
     float grit=hash(floor(uv*vec2(24.,9.)));
     float lamp=mod(s-14.+15.325,30.65)-15.325;
     float pool=exp(-abs(lamp)*.3-abs(19.-x)*.19);
     float glow=pow(max(0.,cos(x*.47+sin(s*.12))*.41+.59),3.);
     vec3 neon=side>0.?vec3(1.,.09,.34):vec3(.04,.52,1.);
     c+=vec3(.51,.34,.24)*pool+neon*(.07+glow*.22)*(.33+.55*grit)*night;
     float stripe=hash(floor(vec2(15.*st.x,s*.61)));
     c+=.053*(grit-.5)+.039*(stripe-.5);
     c*=1.-.23*pow(abs(sin(dx*1.7)),7.);
    }else{
    float z=s-side*time*(9.+lane*.55)+lane*29.;
    float cycle=43.7+6.*lane, k=hash(vec2(lane,floor(z/cycle)));
    float u=mod(z,cycle)-.5*cycle;
    vec3 lamp=side>0.?vec3(1.,.1,.05):vec3(1.,.89,.58);
    c+=night*lamp*(.24*exp(-.06*abs(u))+.09);
    if(k>.15){
     if(abs(dx)<1.1&&abs(u)<2.4)c=vec3(.09,.075,.135)+.22*k;
     c+=lamp*line(abs(dx)-.72,.24)*line(u+side*2.,.65)*1.75;
     c+=lamp*exp(-abs(u+side*2.)*.35)*night*.56;
    }
    }
   }
   c+=vec3(.7,.35,.16)*night*exp(-abs(x-20.)*.25)*(.55+.45*cos(s*.205));
  }else if(kind<5.5){ // Sphere
   float phase=8.*st.y+2.6*sin(4.*st.x+time*.22)+time*.3;
   c=.56+.55*cos(phase+vec3(.3,1.4,2.85));
   c+=.47*pow(abs(sin(phase*.67)),4.);
  }else if(kind<6.5){ // fountain
   c*=.77+.23*sin(st.x*4.+time*2.);
  }
  if(kind>2.5&&kind<4.5&&street>.5&&abs(st.x)>19.9){
   vec2 uv=(st-tile)/320.;
   vec2 edge=abs(uv-.5);
   vec3 coat=texture2D(paint,uv).rgb;
   float fade=1.-smoothstep(.4,.5,max(edge.x,edge.y));
   float grit=hash(floor(st*15.));
   float pool=pow(.5+.5*cos(st.x*.22+st.y*.25),4.);
   vec3 asphalt=vec3(.091,.079,.142)+.058*grit+sun*.21;
   asphalt+=night*(vec3(.33,.14,.05)*pool+vec3(.025,.068,.11)*(.5+.5*sin(st.y*.34)));
   asphalt+=coat.g*vec3(1.1,.64,.25)+coat.b*vec3(.83,.79,.68);
   if(abs(st.x)>22.7&&abs(st.x)<25.8&&mod(st.y,1.35)<.59)asphalt+=vec3(.47,.45,.43);
   c=mix(c,asphalt,fade*coat.r);
  }
  float d=length(cameraPosition-world);
  float fog=street*smoothstep(140.,2900.,d)*.73;
  c=mix(c,mix(vec3(.25,.105,.34),vec3(.92,.58,.62),sun),fog);
  gl_FragColor=vec4(c,1.);
 }`
})
}

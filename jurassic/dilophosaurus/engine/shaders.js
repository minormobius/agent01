// All the GLSL. One shared block carries the light, the air and the noise, so a
// tree, a mudflat and an animal standing on it are lit by the same sun.

const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow;
uniform vec3 uEye, uSun, uSunC, uSkyZ, uSkyH, uBounce; uniform float uFog, uTime, uWater, uGreen, uDry, uExposure;
`;
const LIGHT = `
uniform sampler2DShadow uShadow; uniform mat4 uShadowVP; uniform float uShadowR; uniform vec3 uShadowC;
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec2 h22(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y); }
float fb(vec2 p){ return vn(p)*.53+vn(p*2.03+7.1)*.27+vn(p*4.1-3.7)*.13+vn(p*8.3+1.9)*.07; }
float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float vn3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+1.),f.x),f.y),f.z); }
vec3 sky(vec3 d){ float t=max(d.y,0.); vec3 c=mix(uSkyH,uSkyZ,1.-exp(-t*3.2)); float s=max(dot(d,uSun),0.); return c+uSunC*(pow(s,5.)*.055+pow(s,48.)*.10); }
float shadow(vec3 w){
  vec4 q=uShadowVP*vec4(w,1.); vec3 p=q.xyz*.5+.5; if(any(lessThan(p.xy,vec2(.002)))||any(greaterThan(p.xy,vec2(.998)))||p.z>1.) return 1.;
  float e=1.1/float(textureSize(uShadow,0).x), s=0.; p.z-=.0006;
  s+=texture(uShadow,p+vec3(-e,-e*.4,0)); s+=texture(uShadow,p+vec3(e*.4,-e,0)); s+=texture(uShadow,p+vec3(e,e*.4,0)); s+=texture(uShadow,p+vec3(-e*.4,e,0)); s+=texture(uShadow,p);
  float edge=smoothstep(.82,1.,distance(w.xz,uShadowC.xz)/uShadowR); return mix(s*.2,1.,edge); }
vec3 lit(vec3 alb,vec3 n,vec3 w,float ao,float gloss,float spec,float wrap){
  vec3 v=normalize(uEye-w); float nl=dot(n,uSun), sh=shadow(w+n*.03);
  float d=clamp((nl+wrap)/(1.+wrap),0.,1.)*sh; vec3 h=normalize(v+uSun); float nv=max(dot(n,v),0.);
  vec3 amb=mix(uBounce,uSkyZ*.75+uSkyH*.45,n.y*.5+.5)*ao;
  vec3 c=alb*(uSunC*d+amb); float fr=pow(1.-nv,5.);
  c+=uSunC*spec*pow(max(dot(n,h),0.),gloss)*(gloss+8.)*.04*sh*max(nl,0.)+sky(reflect(-v,n))*spec*(.04+.6*fr)*ao; return c; }
vec3 bump(vec3 n,vec3 w,float h){ vec3 dx=dFdx(w),dy=dFdy(w); vec3 r1=cross(dy,n),r2=cross(n,dx); float det=dot(dx,r1); vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2); return normalize(abs(det)*n-g); }
vec3 air(vec3 c,vec3 w){ vec3 d=w-uEye; float l=length(d); vec3 r=d/l; float b=uFog*exp(-max(uEye.y,0.)*.018); float ry=abs(r.y)<1e-3?1e-3:r.y; float o=b*(1.-exp(-l*ry*.018))/(ry*.018); 
  float a=1.-exp(-o); vec3 f=mix(uSkyH,uSkyZ,.12)+uSunC*pow(max(dot(r,uSun),0.),6.)*.16; return mix(c,f,clamp(a,0.,1.)); }
vec3 film(vec3 c){ c*=uExposure; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.),vec3(1./2.2)); }
out vec4 O;
`;

export const TERRAIN = [COMMON + `
layout(location=0) in float aH; layout(location=1) in vec4 aN; uniform mat4 uVP; uniform int uN; uniform float uHalf,uCell;
out vec3 vW,vN; out vec2 vK;
void main(){ int i=gl_VertexID%uN,j=gl_VertexID/uN; vW=vec3(float(i)*uCell-uHalf,aH,float(j)*uCell-uHalf);
  vec2 n=aN.xy*2.-1.; vN=vec3(n.x,sqrt(max(.02,1.-dot(n,n))),n.y); vK=aN.zw; gl_Position=uVP*vec4(vW,1.); }`,
COMMON + LIGHT + `
in vec3 vW,vN; in vec2 vK; uniform vec4 uTracks;
vec2 cell(vec2 p){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y); float d=length(g+h22(i+g)*.9-f); if(d<a){b=a;a=d;}else b=min(b,d);} return vec2(a,b-a); }
float spots(vec2 p,out float r){ vec2 i=floor(p),f=fract(p); float m=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),o=h22(i+g+31.); float R=.03+.16*pow(h21(i+g+7.),3.); if(h21(i+g+3.)>.55) m=max(m,smoothstep(R,R*.75,length(g+o-f))); } r=m; return m; }
void main(){
  vec3 n=normalize(vN),w=vW; vec2 p=w.xz; float dist=length(uEye-w), near=exp(-dist*.045), mid=exp(-dist*.012);
  float dune=vK.x, riv=vK.y, up=w.y-uWater, slope=1.-n.y;
  float a=fb(p*.045),b=fb(p*.21+9.),c=fb(p*1.7-4.),d=fb(p*7.3);
  vec3 mauve=vec3(.215,.112,.108),brick=vec3(.315,.128,.074),celadon=vec3(.300,.345,.245),silt=vec3(.40,.262,.170);
  vec3 g=mix(mauve,brick,smoothstep(.35,.65,a+.25*(b-.5))); g=mix(g,silt,smoothstep(.50,.78,b)*.62);
  g=mix(g,celadon,smoothstep(.58,.70,fb(p*.075+33.)+.22*(c-.5))*.62);
  float sr; spots(p*3.1+b*.5,sr); g=mix(g,vec3(.300,.335,.240),sr*.55*near);
  g*=.80+.42*c; g*=.88+.24*d; float hgt=c*.030+d*.012;
  // litter and low growth where the ground stays damp
  float grow=riv*(1.-dune)*smoothstep(.35,.62,fb(p*.13+5.)+.18*(d-.5))*smoothstep(.5,1.1,w.y+.4);
  g=mix(g,mix(vec3(.115,.140,.050),vec3(.235,.170,.080),uDry*.75)*(.55+.9*d),grow*(.20+.50*uGreen)*smoothstep(.36,.60,d*.6+c*.4)); hgt+=grow*d*.018; g*=.90;
  g=mix(g,vec3(.115,.070,.045)*(.6+.8*d),smoothstep(.55,.8,fb(p*.55+60.))*riv*.45*(1.-dune));
  // exposed mud: wet and slick at the water, cracked where the sun has had it a while
  float mud=smoothstep(1.05,.25,w.y)*(1.-dune); vec3 mudc=mix(vec3(.150,.092,.080),vec3(.335,.225,.165),smoothstep(.12,.95,up+.18*(b-.5))*(.35+.65*uDry));
  g=mix(g,mudc*(.86+.28*c),mud); float ck=0.; if(near>.02){ vec2 v=cell(p*1.55+.35*vec2(b,c)); ck=smoothstep(.085,.0,v.y)*smoothstep(.35,.85,up)*mud*uDry; vec2 v2=cell(p*4.6); ck=max(ck,.55*smoothstep(.09,.0,v2.y)*smoothstep(.55,.95,up)*mud*uDry); }
  g*=1.-.62*ck*near; hgt-=ck*.03*near;
  // dunes: wind ripples on the windward side
  if(dune>.01){ vec3 s=mix(vec3(.560,.312,.175),vec3(.690,.440,.270),a); float q=dot(p,vec2(.93,.36))+.55*vn(p*.5)+.12*vn(p*2.3); float rp=sin(q*24.)*.5+.5; rp=pow(rp,1.6); s*=.90+.16*d; s*=mix(1.,.86+.20*rp,near); g=mix(g,s,dune); hgt=mix(hgt,rp*.018*(1.-smoothstep(.2,.45,slope))+d*.004,dune); }
  if(w.x<-225.){ float L=smoothstep(.10,.30,slope); g=mix(g,vec3(.40,.25,.165)*(.7+.5*fb(vec2(w.y*3.,p.y*.1))),L*.8); }
  n=bump(n,w,hgt*clamp(mid*1.6,0.,1.)*1.3);
  float wet=smoothstep(.34,.02,up)*(1.-dune)+smoothstep(0.,-.05,up); wet=clamp(wet+(1.-uDry)*.16*mud,0.,1.); g*=mix(1.,.55,wet);
  float grains=dune*pow(vn(p*190.),18.)*near*3.;
  vec3 col=lit(g,n,w,.90-.25*ck,mix(12.,70.,wet),mix(.02,.62,wet*wet)+grains,.12);
  if(up<0.) col*=mix(vec3(1),vec3(.55,.62,.55),clamp(-up*1.4,0.,1.));
  O=vec4(film(air(col,w)),1.); }`];

export const BEAST = [COMMON + `
layout(location=0) in vec3 aP; layout(location=1) in vec4 aNm; layout(location=2) in uvec4 aB; layout(location=3) in vec4 aW; layout(location=4) in vec4 aC;
uniform mat4 uVP; uniform vec4 uB[96]; uniform float uR,uFat;
out vec3 vW,vN,vO; out vec4 vC; flat out int vM;
void main(){ vec3 p=aP*uR; vec4 r0=vec4(0),r1=vec4(0),r2=vec4(0); for(int i=0;i<4;i++){ int b=int(aB[i])*3; r0+=uB[b]*aW[i]; r1+=uB[b+1]*aW[i]; r2+=uB[b+2]*aW[i]; }
  vec4 q=vec4(p+aNm.xyz*uFat,1.); vW=vec3(dot(r0,q),dot(r1,q),dot(r2,q)); vN=vec3(dot(r0.xyz,aNm.xyz),dot(r1.xyz,aNm.xyz),dot(r2.xyz,aNm.xyz)); vO=p; vC=aC; vM=int(round(aNm.w*127.)); gl_Position=uVP*vec4(vW,1.); }`,
COMMON + LIGHT + `
in vec3 vW,vN,vO; in vec4 vC; flat in int vM; uniform vec4 uTint; uniform float uFlush,uDetail,uMud;
void main(){
  vec3 n=normalize(vN),w=vW,v=normalize(uEye-w); vec3 alb=pow(vC.rgb,vec3(2.2)); alb=mix(alb,uTint.rgb*dot(alb,vec3(.4,.4,.2))*2.6,uTint.a); float ao=vC.a; float dist=length(uEye-w); vec3 col;
  if(vM==2){ col=lit(alb,n,w,1.,260.,.9,.0)+alb*.10; O=vec4(film(air(col,w)),1.); return; }
  float f=uDetail,near=exp(-dist*.16);
  if(vM==5){ float s=vn3(vec3(vO.x*70.,vO.y*190.,vO.z*190.)); alb*=.72+.55*s; float rim=pow(1.-max(dot(n,v),0.),2.5); n=bump(n,w,s*.004); col=lit(alb,n,w,ao,8.,.03,.35)+alb*rim*(uSkyH+uSunC*.25)*.9; O=vec4(film(air(col,w)),1.); return; }
  float s=0.; if(vM==0){ // pebbly scales, finer on the face
    float k=(vO.x>1.6&&uDetail>.9)?150.:64./f; vec3 q=vO*k; s=vn3(q)*.6+vn3(q*2.1+5.)*.4; float wr=vn3(vec3(vO.x*30./f,vO.y*9./f,vO.z*9./f)); alb*=mix(1.,.78+.42*s,near*.9+.1); alb*=.90+.2*wr; n=bump(n,w,(s*.0017+wr*.0036)*f*near*1.3); }
  if(vM==1){ float st=vn3(vec3(vO.x*46.,vO.y*120.,vO.z*40.))*.6+vn3(vO*170.)*.4; alb*=.70+.52*st; n=bump(n,w,st*.0016*near); alb=mix(alb,alb*vec3(1.55,1.05,.75),uFlush); }
  float mud=smoothstep(.34,.02,vO.y/max(f,.2))*uMud; alb=mix(alb,vec3(.17,.105,.088),mud*.7);
  col=lit(alb,n,w,ao,vM==3?40.:16.,vM==3?.35:(vM==4?.5:.10),.18);
  if(vM==1){ float t=pow(clamp(dot(-v,uSun)*.6+.5,0.,1.),2.)*shadow(w+n*.06); col+=alb*uSunC*t*.26*(1.+1.6*uFlush); }
  float rim=pow(1.-max(dot(n,v),0.),4.); col+=rim*uSkyH*.16*ao;
  O=vec4(film(air(col,w)),1.); }`];

export const PLANT = [COMMON + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aU; layout(location=3) in vec4 aI; layout(location=4) in vec4 aJ;
uniform mat4 uVP; out vec3 vW,vN; out vec4 vU; out float vS;
void main(){ float k=aU.w; vec3 p=aP,n=aN; float s=sin(aJ.x),c=cos(aJ.x);
  if(aJ.z>.5&&k<4.){ p=vec3(p.y-7.,p.x+.22,p.z); n=vec3(n.y,n.x,n.z); }                                  // a fallen trunk
  if(k>4.5&&k<5.5){ float fl=sin(uTime*(3.2+aJ.y*1.6)+aJ.y*40.); p.y+=abs(p.z)*fl*.62; }
  if(k>3.5&&k<4.5){ p.z+=sin(uTime*9.+aJ.y*30.+p.x*9.)*.05*(p.x-.2); }
  p*=aI.w; vec3 w=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+aI.xyz; vN=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);
  float sw=aU.z*(aJ.z>.5?0.:1.); float g=sin(uTime*1.3+w.x*.11+w.z*.09)+.5*sin(uTime*2.9+w.x*.7+aJ.y*9.); w.x+=sw*g*.055; w.z+=sw*g*.03; w.y-=sw*abs(g)*.012;
  vW=w; vU=vec4(aU.xy,aU.z,k); vS=aJ.y; gl_Position=uVP*vec4(w,1.); }`,
COMMON + LIGHT + `
in vec3 vW,vN; in vec4 vU; in float vS;
void main(){ float k=vU.w; vec3 n=normalize(vN); if(k>.5&&k<2.5) n=normalize(n+vec3(0.,.55,0.)); else if(!gl_FrontFacing) n=-n; vec3 alb; float tr=0.,ao=1.,al=1.,sp=.03;
  if(k<.5){ float b=vn(vec2(vU.x*9.,vU.y*1.6)); float r=vn(vec2(vU.x*22.,vU.y*7.)); alb=mix(vec3(.115,.070,.052),vec3(.300,.200,.150),b*.6+r*.4); n=bump(n,vW,b*.05+r*.02); ao=.8; }
  else if(k<1.5){ float u=vU.x,v=abs(vU.y); float w=(1.-pow(u,2.6))*mix(.62,1.,fract(u*3.3)); float t=fract(u*11.-v*1.5+vS); al=smoothstep(w,w-.12,v)*mix(1.,smoothstep(.80,.66,t),smoothstep(.10,.28,v)); alb=mix(vec3(.040,.078,.034),vec3(.120,.155,.056),u*.55+.35*vS+.1*t); alb=mix(alb,vec3(.175,.135,.060),uDry*.35*(.4+vS)); tr=.55; ao=mix(.50,1.,u); }
  else if(k<2.5){ float u=vU.x,v=abs(vU.y),w=pow(sin(3.1416*pow(clamp(u,0.,1.),.62)),.75); float t=fract(u*19.-v*1.1); al=smoothstep(w,w-.1,v)*mix(1.,smoothstep(.78,.60,t),smoothstep(.07,.18,v)); alb=mix(vec3(.065,.115,.034),vec3(.205,.235,.066),u*.6+vS*.4); alb=mix(alb,vec3(.330,.215,.085),uDry*(.30+.65*fract(vS*7.))); tr=.6; ao=mix(.42,1.,smoothstep(0.,.55,u)); }
  else if(k<3.5){ float r=fract(vU.x*9.); alb=mix(vec3(.105,.165,.070),vec3(.225,.255,.120),vU.x)*mix(.45,1.,smoothstep(0.,.14,r)); alb=mix(alb,vec3(.300,.225,.110),uDry*.5); tr=.25; ao=mix(.5,1.,vU.x); }
  else if(k<4.5){ alb=mix(vec3(.10,.11,.09),vec3(.42,.44,.38),smoothstep(-.2,.6,-n.y+.3)); sp=.5; }
  else { alb=mix(vec3(.13,.09,.075),vec3(.44,.30,.22),abs(vU.y)); tr=.5; }
  if(al<.35) discard;
  vec3 c=lit(alb,n,vW,ao,14.,sp,.35); vec3 v=normalize(uEye-vW); c+=alb*uSunC*tr*pow(clamp(dot(-v,uSun)*.5+.5,0.,1.),3.)*shadow(vW)*ao*1.5;
  O=vec4(film(air(c,vW)),al); }`];

export const DEPTH_BEAST = [COMMON + `
layout(location=0) in vec3 aP; layout(location=2) in uvec4 aB; layout(location=3) in vec4 aW; uniform mat4 uVP; uniform vec4 uB[96]; uniform float uR;
void main(){ vec4 r0=vec4(0),r1=vec4(0),r2=vec4(0); for(int i=0;i<4;i++){ int b=int(aB[i])*3; r0+=uB[b]*aW[i]; r1+=uB[b+1]*aW[i]; r2+=uB[b+2]*aW[i]; } vec4 q=vec4(aP*uR,1.); gl_Position=uVP*vec4(dot(r0,q),dot(r1,q),dot(r2,q),1.); }`,
COMMON + `void main(){}`];
export const DEPTH_PLANT = [PLANT[0], COMMON + `in vec4 vU; in vec3 vW,vN; in float vS; void main(){ if(vU.w>.5&&vU.w<1.5&&fract(vU.x*5.5-abs(vU.y)*1.5+vS)>.72) discard; }`];

export const SKY = [COMMON + `uniform mat4 uInv; out vec3 vD; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.; vec4 a=uInv*vec4(p,1.,1.); vD=a.xyz/a.w-uEye; gl_Position=vec4(p,1.,1.); }`,
COMMON + LIGHT + `in vec3 vD; uniform float uCloud;
void main(){ vec3 d=normalize(vD); vec3 c=sky(d); float s=max(dot(d,uSun),0.);
  if(d.y>.01){ vec2 q=d.xz/(d.y+.14)*1.15+vec2(uTime*.004,0.); float a=fb(q*1.1+3.),b=fb(q*3.1-a*1.4); float k=smoothstep(.62-uCloud*.34,.95-uCloud*.22,a*.68+b*.42); float th=smoothstep(.5,.9,fb(q*1.6+vec2(9.,uTime*.003))); vec3 cc=mix(uSkyH*1.12+uSunC*.12,uSkyZ*.7+uSkyH*.3,th*.6*uCloud)+uSunC*pow(s,9.)*.45; c=mix(c,cc,k*smoothstep(.01,.20,d.y)*.85); }
  c+=uSunC*smoothstep(.99965,.99992,s)*3.; c=mix(c,mix(uSkyH,uSkyZ,.12)+uSunC*pow(s,6.)*.16,smoothstep(.07,-.01,d.y)); O=vec4(film(c),1.); }`];

export const WATER = [COMMON + `layout(location=0) in vec2 aP; uniform mat4 uVP; out vec3 vW; void main(){ vW=vec3(aP.x,uWater,aP.y); gl_Position=uVP*vec4(vW,1.); }`,
COMMON + LIGHT + `in vec3 vW; uniform sampler2D uHeight; uniform float uHalf; uniform vec4 uRip[12];
void main(){ vec2 p=vW.xz; vec2 uv=(p+uHalf)/(2.*uHalf); float g=(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.)?texture(uHeight,uv).r:-1.2; float dep=uWater-g; if(dep<-.02) discard;
  float t=uTime; float dist=length(uEye-vW), fade=exp(-dist*.02); vec2 f=vec2(0.,t*.5);
  float e=.09; vec2 q=p*.75; 
  float h0=vn(q*1.3+f)+.55*vn(q*3.1+f*1.7+4.)+.25*vn(q*8.3-f*2.), hx=vn((q+vec2(e,0))*1.3+f)+.55*vn((q+vec2(e,0))*3.1+f*1.7+4.)+.25*vn((q+vec2(e,0))*8.3-f*2.), hz=vn((q+vec2(0,e))*1.3+f)+.55*vn((q+vec2(0,e))*3.1+f*1.7+4.)+.25*vn((q+vec2(0,e))*8.3-f*2.);
  vec2 dn=vec2(hx-h0,hz-h0)/e*.075*mix(.35,1.,fade);
  for(int i=0;i<12;i++){ vec4 r=uRip[i]; if(r.w<=0.) continue; vec2 o=p-r.xy; float l=length(o),R=r.z; float w=exp(-pow((l-R)*2.6,2.))*r.w; dn+=o/max(l,.01)*cos((l-R)*9.)*w*.35; }
  vec3 n=normalize(vec3(-dn.x,1.,-dn.y)),v=normalize(uEye-vW); float fr=.025+.975*pow(1.-max(dot(n,v),0.),5.);
  vec3 rf=reflect(-v,n); rf.y=abs(rf.y)+.02; vec3 sk=sky(normalize(rf)); float sh=shadow(vW);
  // tree-line: the banks darken a low-angle reflection
  sk*=mix(.45,1.,smoothstep(.02,.24,rf.y+.05*vn(p*.4)));
  vec3 silt=mix(vec3(.215,.150,.100),vec3(.155,.165,.115),.45); vec3 body=silt*(uSunC*(.30+.7*sh)*max(uSun.y,.1)+uSkyH*.45)*.62;
  float a=1.-exp(-max(dep,0.)*2.3); vec3 c=mix(body,sk,fr); c+=uSunC*pow(max(dot(n,normalize(v+uSun)),0.),420.)*7.*sh;
  float edge=smoothstep(.10,.0,dep)*smoothstep(.35,.75,vn(p*3.+f*.6)+.3*sin(t*1.4+vn(p*.6)*6.)); c=mix(c,vec3(.55,.48,.40)*(uSunC*.5+uSkyH*.5),edge*.35);
  O=vec4(film(air(c,vW)),clamp(max(a,fr)+edge*.3,0.,1.)*smoothstep(-.02,.03,dep)); }`];

export const PRINT = [COMMON + `layout(location=0) in vec2 aQ; layout(location=1) in vec4 aI; layout(location=2) in vec4 aJ; uniform mat4 uVP; uniform sampler2D uHeight; uniform float uHalf; out vec2 vQ; out vec4 vJ; out vec3 vW; out float vA;
void main(){ float L=aJ.x,s=sin(aI.w),c=cos(aI.w); vec2 q=aQ*L*vec2(1.0,.86); vec3 w=vec3(c*q.x+s*q.y,0.,-s*q.x+c*q.y)+aI.xyz; w.y=aI.y+.012+aJ.w*0.; vW=w; vQ=aQ; vJ=aJ; vA=aI.w; vec4 g=uVP*vec4(w,1.); g.z-=.0012*g.w; gl_Position=g; }`,
COMMON + LIGHT + `in vec2 vQ; in vec4 vJ; in vec3 vW; in float vA;
float cap(vec2 p,vec2 a,vec2 b,float r,float s){ vec2 q=p-a,d=b-a; float t=clamp(dot(q,d)/dot(d,d),0.,1.); return length(q-d*t)-mix(r,s,t); }
float foot(vec2 p){ // vJ.z 0: tridactyl theropod  1: broad, four-toed  2: small round pes  3: body impression
  if(vJ.z>2.5){ float d=cap(p,vec2(-.55,0.),vec2(.15,0.),.20,.17); d=min(d,cap(p,vec2(-.02,.30),vec2(.62,.26),.045,.06)); d=min(d,cap(p,vec2(-.02,-.30),vec2(.62,-.26),.045,.06)); return d; }
  if(vJ.z>1.5) return length(p*vec2(.9,1.1))-.42;
  float w=vJ.z>.5?1.6:1.; float d=cap(p,vec2(-.55,0.),vec2(-.28,0.),.105*w,.10*w); d=min(d,cap(p,vec2(-.32,0.),vec2(.80,0.),.105*w,.045*w)); d=min(d,cap(p,vec2(-.36,.06),vec2(.42,.55),.095*w,.040*w)); d=min(d,cap(p,vec2(-.36,-.06),vec2(.50,-.50),.095*w,.040*w)); if(vJ.z>.5) d=min(d,cap(p,vec2(-.3,.1),vec2(.05,.72),.10,.05)); return d; }
void main(){ float e=.03; float d=foot(vQ); if(d>.22) discard; float pr=smoothstep(.045,-.075,d); float rim=exp(-pow((d-.075)/.05,2.));
  vec2 g=vec2(foot(vQ+vec2(e,0.))-d,foot(vQ+vec2(0.,e))-d)/e; float wall=exp(-pow((d+.02)/.045,2.)); vec2 nl=-g*wall*1.1+g*rim*.7; float s=sin(vA),c=cos(vA); vec3 n=normalize(vec3(c*nl.x+s*nl.y,1.,-s*nl.x+c*nl.y));
  float l=max(dot(n,uSun),0.)/max(uSun.y,.12); float a=vJ.y; float dark=pr*.40+wall*max(0.,1.-l)*.50; float lt=rim*max(0.,l-1.)*.5+wall*max(0.,l-1.)*.5; vec3 c2=lt>dark?uSunC*.42+uSkyH*.2:vec3(.035,.022,.02); float al=max(dark,lt)*a; O=vec4(film(air(c2,vW)),clamp(al,0.,.85)); }`];

export const PUFF = [COMMON + `layout(location=0) in vec4 aI; layout(location=1) in vec4 aC; uniform mat4 uVP; uniform float uPx; out vec4 vC; out vec3 vW;
void main(){ vW=aI.xyz; vC=aC; gl_Position=uVP*vec4(aI.xyz,1.); gl_PointSize=min(uPx*aI.w/gl_Position.w,420.); }`,
COMMON + LIGHT + `in vec4 vC; in vec3 vW; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); if(r>1.) discard; float a=pow(1.-r,1.6)*vC.a; O=vec4(film(air(vC.rgb*(uSunC*.45+uSkyH*.6),vW)),a); }`];

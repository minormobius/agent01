// All the GLSL. One shared block carries the light, the air and the noise, so a
// tree, a mudflat and an animal standing on it are lit by the same sun, or moon.
// Grown from ../../dilophosaurus/engine/shaders.js.

const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow;
uniform vec3 uEye, uSun, uSunC, uSkyZ, uSkyH, uBounce; uniform float uFog, uTime, uWater, uGreen, uDry, uExposure, uAsh, uNight, uRain;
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
vec3 air(vec3 c,vec3 w){ vec3 d=w-uEye; float l=length(d); vec3 r=d/l; float b=uFog*exp(-max(uEye.y,0.)*.011); float ry=abs(r.y)<1e-3?1e-3:r.y; float o=b*(1.-exp(-l*ry*.011))/(ry*.011); 
  float a=1.-exp(-o); vec3 f=mix(uSkyH,uSkyZ,.12)+uSunC*pow(max(dot(r,uSun),0.),6.)*.16; return mix(c,f,clamp(a,0.,1.)); }
vec3 film(vec3 c){ c*=uExposure; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.),vec3(1./2.2)); }
out vec4 O;
`;

export const TERRAIN = [COMMON + `
layout(location=0) in float aH; layout(location=1) in vec4 aN; uniform mat4 uVP; uniform vec3 uSq;
out vec3 vW,vN; out vec2 vK;
void main(){ float i=clamp(float(gl_VertexID%35)-1.,0.,32.),j=clamp(float(gl_VertexID/35)-1.,0.,32.); vW=vec3(uSq.x+i*uSq.z,aH,uSq.y+j*uSq.z);
  vec2 n=aN.xy*2.-1.; vN=vec3(n.x,sqrt(max(.02,1.-dot(n,n))),n.y); vK=aN.zw; gl_Position=uVP*vec4(vW,1.); }`,
COMMON + LIGHT + `
in vec3 vW,vN; in vec2 vK;
vec2 cell(vec2 p){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y); float d=length(g+h22(i+g)*.9-f); if(d<a){b=a;a=d;}else b=min(b,d);} return vec2(a,b-a); }
float peb(vec2 p,out float r){ vec2 i=floor(p),f=fract(p); float m=0.; r=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),o=h22(i+g+31.); float R=.05+.24*pow(h21(i+g+7.),3.),q=smoothstep(R,R*.55,length(g+o-f)); if(h21(i+g+3.)>.45&&q>m){ m=q; r=h21(i+g+11.); } } return m; }
void main(){
  vec3 n=normalize(vN),w=vW; vec2 p=w.xz; float dist=length(uEye-w), near=exp(-dist*.055), mid=exp(-dist*.014);
  float green=vK.x, stony=vK.y, up=w.y-uWater, slope=1.-n.y;
  float a=fb(p*.011),b=fb(p*.083+9.),c=fb(p*.9-4.),d=fb(p*6.1);
  // living clay soils: brown, brick and olive in patches, paler where they dry
  vec3 brown=vec3(.165,.098,.064),brick=vec3(.250,.108,.062),olive=vec3(.172,.160,.098),pale=vec3(.345,.250,.165);
  vec3 g=mix(brown,brick,smoothstep(.42,.66,a+.3*(b-.5))); g=mix(g,olive,smoothstep(.50,.72,fb(p*.019+33.)+.25*(b-.5))*.7); g=mix(g,pale,smoothstep(.40,.80,b+.2*(c-.5))*(.28+.36*uDry));
  float hgt=c*.040+d*.014; g*=.78+.44*c; g*=.86+.28*d;
  float r; float pb=near>.03?peb(p*3.3+b,r)*near:0.; g=mix(g,mix(vec3(.46,.42,.35),vec3(.30,.20,.15),r),pb*(.18+.60*stony)*(1.-green*.5)); hgt+=pb*.022*(.3+stony);                       // pale lime nodules, and gravel on the slopes
  // old rock: bands of red and grey along the walls
  float rock=smoothstep(.10,.34,slope)*smoothstep(.35,.95,stony); if(rock>.01){ float y=w.y*.16+.9*fb(p*.012)+.14*d; float k=fract(y); vec3 s=mix(vec3(.36,.185,.125),vec3(.43,.335,.27),smoothstep(.30,.42,k)); s=mix(s,vec3(.27,.235,.225),smoothstep(.70,.76,k)*(1.-smoothstep(.90,.97,k))); s=mix(s,vec3(.52,.42,.33),smoothstep(.05,.0,abs(fract(y*3.1)-.5))*.5); g=mix(g,s*(.62+.6*fb(vec2(w.y*.9,dot(p,vec2(.13,.17))))),rock); hgt+=rock*.5*smoothstep(.1,.5,fb(vec2(w.y*.55,dot(p,vec2(.05,.07))))); }
  g=mix(g,vec3(.335,.255,.185)*(.7+.5*c),stony*(1.-rock)*.45);
  // a skin of low green where the ground stays damp, straw by the end of the dry
  float mat=(1.-stony*.45)*smoothstep(.50,.74,fb(p*.16+5.)*.50+.34*c+.16*d+.30*green-.10)*smoothstep(.45,1.05,w.y+.15*(b-.5)); mat=max(mat,green*.72*smoothstep(90.,420.,dist));
  vec3 fresh=mix(vec3(.040,.066,.018),vec3(.118,.150,.040),d*.9+.3*(b-.5)),straw=mix(vec3(.190,.130,.058),vec3(.300,.215,.100),d);
  g=mix(g,mix(straw,fresh,clamp(uGreen*1.25-.55*(1.-green)*uDry,0.,1.)),mat*(.52+.34*uGreen)); hgt+=mat*d*.045;
  // mud: slick at the edge, cracked where the sun has had it a while
  float mud=smoothstep(1.02,.30,w.y)*(1.-stony*.8); vec3 mudc=mix(vec3(.110,.082,.066),vec3(.300,.220,.160),smoothstep(.10,.95,up+.20*(b-.5))*(.30+.70*uDry)); g=mix(g,mudc*(.84+.30*c),mud);
  float clay=max(mud,(1.-green*.65)*(1.-stony)*.85*smoothstep(.45,.6,b+.15*(a-.5))); if(near>.02&&uDry>.05){ vec2 v=cell(p*1.45+.35*vec2(b,c)),v2=cell(p*4.4); float ck=smoothstep(.095,.0,v.y); ck=max(ck,.55*smoothstep(.09,.0,v2.y))*smoothstep(.25,.8,up)*clay*uDry; g*=1.-.66*ck*near; hgt-=ck*.040*near; g*=1.+.16*(v.x-.4)*clay*uDry*near; }
  float flood=smoothstep(.0,.35,uRain); g*=1.-.34*flood;
  g=mix(g,vec3(.44,.43,.42)*(.72+.35*c+.15*d),uAsh*smoothstep(.62,.18,slope+.25*(1.-c)));                                                                                              // a fall of ash, lying where it can
  n=bump(n,w,hgt*clamp(mid*1.5,0.,1.)*1.35);
  float wet=clamp(smoothstep(.34,.02,up)+smoothstep(0.,-.05,up)+(1.-uDry)*.18*mud+flood*.30*smoothstep(.62,.35,c),0.,1.); g*=mix(1.,.52,wet);
  vec3 col=lit(g,n,w,.92,mix(12.,80.,wet),mix(.018,.62,wet*wet),.12);
  if(up<0.) col*=mix(vec3(1),vec3(.50,.57,.48),clamp(-up*1.3,0.,1.));
  O=vec4(film(air(col,w)),1.); }`];

export const BEAST = [COMMON + `
layout(location=0) in vec3 aP; layout(location=1) in vec4 aNm; layout(location=2) in uvec4 aB; layout(location=3) in vec4 aW; layout(location=4) in vec4 aC;
uniform mat4 uVP; uniform vec4 uB[96]; uniform float uR,uFat,uShell,uFur;
out vec3 vW,vN,vO; out vec4 vC; flat out int vM;
void main(){ vec3 p=aP*uR; int mt=int(round(aNm.w*127.)); if(uShell>0.&&mt==5){ float fl=uFur*uShell*(.35+.65*aC.a); p+=aNm.xyz*fl*(1.-.35*uShell)+vec3(-.95,-.22,0.)*fl*uShell; } vec4 r0=vec4(0),r1=vec4(0),r2=vec4(0); for(int i=0;i<4;i++){ int b=int(aB[i])*3; r0+=uB[b]*aW[i]; r1+=uB[b+1]*aW[i]; r2+=uB[b+2]*aW[i]; }
  vec4 q=vec4(p+aNm.xyz*uFat,1.); vW=vec3(dot(r0,q),dot(r1,q),dot(r2,q)); vN=vec3(dot(r0.xyz,aNm.xyz),dot(r1.xyz,aNm.xyz),dot(r2.xyz,aNm.xyz)); vO=aP*uR; vC=aC; vM=mt; gl_Position=uVP*vec4(vW,1.); }`,
COMMON + LIGHT + `
in vec3 vW,vN,vO; in vec4 vC; flat in int vM; uniform vec4 uTint; uniform float uFlush,uDetail,uMud,uShell,uFur,uWetB;
void main(){
  vec3 n=normalize(vN),w=vW,v=normalize(uEye-w); vec3 alb=pow(vC.rgb,vec3(2.2)); alb=mix(alb,uTint.rgb*dot(alb,vec3(.4,.4,.2))*2.6,uTint.a); float ao=vC.a; float dist=length(uEye-w); vec3 col;
  if(vM==2){ col=lit(alb,n,w,1.,260.,.9,.0)+alb*.10; O=vec4(film(air(col,w)),1.); return; }
  float f=uDetail,near=exp(-dist*.16);
  if(uShell>0.&&vM!=5) discard;
  if(vM==9){ O=vec4(film(uSkyH*2.4+uSunC*.12),1.); return; }
  if(vM==8){ vec3 q=vO; float a=vn3(q*5.),b2=vn3(q*19.),c2=vn3(q*61.); vec3 e=mix(vec3(.190,.108,.066),vec3(.285,.150,.088),smoothstep(.35,.65,a)); e=mix(e,vec3(.40,.33,.25),smoothstep(.80,.86,vn3(q*23.+3.))*.8); e*=.62+.5*b2+.25*c2; n=normalize(n+(vec3(b2,c2,vn3(q*31.+9.))-.5)*.7); float root=smoothstep(.035,.0,abs(fract(q.x*2.3+.4*sin(q.y*9.+q.z*3.))-.5))*smoothstep(.25,.55,q.y)*step(.5,vn3(q*2.1)); e=mix(e,vec3(.36,.27,.17),root*.7);
    vec3 way=vec3(-1.5,1.05,-.25)-q; float l=length(way),s2=shadow(w); vec3 day=(uSkyH*2.2+uSunC*.10)*max(dot(n,way/l)*.6+.4,0.)/(1.+l*l*1.1); col=e*(day+uBounce*(.55+.45*n.y)*mix(.55,1.,s2)*(.45+.55*vC.a)); O=vec4(film(col),1.); return; }
  if(vM==5||vM==6){ vec3 q=vO.zxy*.8+vO*.6; q=q/max(uFur*.105,.0009)+1.4*vec3(vn3(vO*90.),vn3(vO*90.+7.),vn3(vO*90.+19.)); float s=vn3(vec3(vO.x*60.,vO.y*150.,vO.z*150.)/max(f,.2)); if(uShell>0.){ vec3 i=floor(q); float r=h31(i+3.); vec3 jo=vec3(h31(i+11.),h31(i+23.),h31(i+37.))-.5; float l=length(fract(q)-.5-jo*.45); if(r<uShell*1.02-.02||l>.66*(1.-uShell*.72)) discard; alb*=mix(.40,1.30,uShell)*(.72+.56*r); ao=mix(.55,1.,uShell); } else alb*=uFur>0.?.42:.70+.55*s;
    alb*=1.-.45*uWetB; n=normalize(n+(vec3(s)-.5)*.35); if(vM==6){ col=lit(alb*.7,n,w,ao,60.,.5,.1); O=vec4(film(air(col,w)),1.); return; }
    float rim=pow(1.-max(dot(n,v),0.),2.5); col=lit(alb,n,w,ao,mix(9.,30.,uWetB),.03+.25*uWetB,.38)+alb*rim*(uSkyH+uSunC*.28)*.95*(.4+.6*uShell); O=vec4(film(air(col,w)),1.); return; }
  float s=0.; if(vM==0){ // pebbly scales, finer on the face
    float k=64./f; vec3 q=vO*k; s=vn3(q)*.6+vn3(q*2.1+5.)*.4; float wr=vn3(vec3(vO.x*30./f,vO.y*9./f,vO.z*9./f)); alb*=mix(1.,.78+.42*s,near*.9+.1); alb*=.90+.2*wr; n=bump(n,w,(s*.0017+wr*.0036)*f*near*1.3); }
  if(vM==1){ float st=vn3(vec3(vO.x*46.,vO.y*120.,vO.z*40.))*.6+vn3(vO*170.)*.4; alb*=.70+.52*st; n=bump(n,w,st*.0016*near); alb=mix(alb,alb*vec3(1.55,1.05,.75),uFlush); }
  float mud=smoothstep(.34,.02,vO.y/max(f,.2))*uMud; alb=mix(alb,vec3(.17,.115,.088),mud*.7); alb*=1.-.35*uWetB; alb=mix(alb,vec3(.5,.49,.48),uAsh*.5*smoothstep(.2,.9,n.y));
  col=lit(alb,n,w,ao,vM==3?40.:16.,vM==3?.35:(vM==4?.5:.10),.18);
  if(vM==1){ float t=pow(clamp(dot(-v,uSun)*.6+.5,0.,1.),2.)*shadow(w+n*.06); col+=alb*uSunC*t*.26*(1.+1.6*uFlush); }
  float rim=pow(1.-max(dot(n,v),0.),4.); col+=rim*uSkyH*.16*ao;
  O=vec4(film(air(col,w)),1.); }`];

// k: 0 bark, 1 conifer branch, 2 soft fern frond, 3 horsetail, 4 a far tree on a card, 5 Dicroidium (a forked
// frond), 6 stiff cycad leaf, 7 stone
export const PLANT = [COMMON + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aU; layout(location=3) in vec4 aI; layout(location=4) in vec4 aJ;
uniform mat4 uVP; out vec3 vW,vN; out vec4 vU; out float vS;
void main(){ float k=aU.w; vec3 p=aP,n=aN; float s=sin(aJ.x),c=cos(aJ.x);
  if(aJ.z>.5&&k<1.5){ if(k>.5){ gl_Position=vec4(2.,2.,2.,1.); return; } p=vec3(p.y-6.,p.x+.20,p.z); n=vec3(n.y,n.x,n.z); }                                  // a fallen trunk, its leaves long gone
  if(k>3.5&&k<4.5){ vec2 e=normalize(uEye.xz-aI.xz); s=-e.x; c=e.y; }                                                                                       // cards turn to face you
  if(k>1.5&&k<2.5||k>4.5&&k<5.5) p.y*=1.-.22*uDry*fract(aJ.y*5.);
  p*=aI.w; vec3 w=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+aI.xyz; vN=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);
  float sw=aU.z*(1.+1.6*uRain); float g=sin(uTime*1.3+w.x*.11+w.z*.09)+.5*sin(uTime*2.9+w.x*.7+aJ.y*9.); w.x+=sw*g*.055; w.z+=sw*g*.03; w.y-=sw*abs(g)*.012;
  vW=w; vU=vec4(aU.xy,aU.z,k); vS=aJ.y; gl_Position=uVP*vec4(w,1.); }`,
COMMON + LIGHT + `
in vec3 vW,vN; in vec4 vU; in float vS;
void main(){ float k=vU.w; vec3 n=normalize(vN); if(k>.5&&k<2.5||k>4.5&&k<6.5) n=normalize(n*(gl_FrontFacing?1.:-1.)*.6+vec3(0.,.75,0.)); else if(!gl_FrontFacing) n=-n; vec3 alb; float tr=0.,ao=1.,al=1.,sp=.03; vec3 straw=vec3(.275,.188,.080);
  if(k<.5){ float b=vn(vec2(vU.x*9.,vU.y*1.6)),r=vn(vec2(vU.x*22.,vU.y*7.)); alb=mix(vec3(.105,.078,.062),vec3(.285,.215,.165),b*.6+r*.4); n=bump(n,vW,b*.05+r*.02); ao=.8; }
  else if(k<1.5){ float u=vU.x,v=abs(vU.y),w=(1.-pow(u,2.6))*mix(.62,1.,fract(u*3.3)),t=fract(u*11.-v*1.5+vS); al=smoothstep(w,w-.12,v)*mix(1.,smoothstep(.80,.66,t),smoothstep(.10,.28,v)); alb=mix(vec3(.030,.058,.030),vec3(.092,.125,.050),u*.55+.35*vS+.1*t); alb=mix(alb,vec3(.150,.120,.055),uDry*.25*(.3+vS)); tr=.5; ao=mix(.50,1.,u); }
  else if(k<2.5){ float u=vU.x,v=abs(vU.y),w=pow(sin(3.1416*pow(clamp(u,0.,1.),.62)),.75),t=abs(fract(u*17.-v*.9)-.5)*2.; al=step(v,w)*max(step(t,.86-.55*v*v),step(v,.10)); alb=mix(vec3(.045,.088,.024),vec3(.150,.190,.050),u*.6+vS*.4)*(.82+.3*(1.-t)); alb=mix(alb,straw*(.7+.5*fract(vS*13.)),uDry*clamp(.55+.75*fract(vS*7.)-.35*uGreen,0.,1.)); tr=.6; ao=mix(.42,1.,smoothstep(0.,.55,u)); }
  else if(k<3.5){ float r=fract(vU.x*9.); alb=mix(vec3(.085,.150,.062),vec3(.200,.240,.110),vU.x)*mix(.45,1.,smoothstep(0.,.14,r)); alb=mix(alb,vec3(.300,.225,.110),uDry*.5); tr=.25; ao=mix(.5,1.,vU.x); }
  else if(k<4.5){ vec2 q=vec2(vU.x,vU.y); bool con=vU.z>.5; float e=fb(q*vec2(5.,6.)+vS*37.),e2=vn(q*vec2(17.,15.)+vS*11.); float body;
    if(con){ float hw=.40*smoothstep(1.02,.30,q.y)*smoothstep(.16,.32,q.y); body=hw-abs(q.x)*.9+(e-.5)*.30+(fract(q.y*9.+e)-.5)*.07; } else { float cy=(q.y-.66)/.34; body=(1.-sqrt(q.x*q.x*3.4+cy*cy*(cy>0.?1.15:2.6)))*.45+(e-.5)*.42; }
    float tk=step(abs(q.x),(con?.016:.032)*(1.15-q.y))*step(q.y,.8); if(body+(e2-.5)*.14<.02&&tk<.5) discard; vec3 leaf=con?mix(vec3(.030,.055,.028),vec3(.080,.110,.046),e2):mix(vec3(.050,.082,.026),vec3(.130,.155,.050),e2); leaf=mix(leaf,straw*.55,uDry*(con?.16:.38)*fract(vS*9.+e)); alb=body>.0?leaf*(.62+.55*smoothstep(.2,1.,q.y)):vec3(.17,.125,.095); n=normalize(vec3(q.x*1.4,.55+q.y*.6,0.)+vN*.7); tr=.3; ao=.8; }
  else if(k<5.5){ float u=vU.x,v=abs(vU.y),w=pow(sin(3.1416*pow(clamp(u,0.,1.),.7)),.55),t=abs(fract(u*9.-v*.35)-.5)*2.; float lf=smoothstep(.10,.34,1.-t*(.55+.6*v))*step(v,w); al=max(lf,step(v,.07)); alb=mix(vec3(.048,.090,.034),vec3(.155,.190,.064),u*.5+vS*.35+.15*(1.-t)); alb=mix(alb,vec3(.285,.215,.095),uDry*clamp(.35+.6*fract(vS*7.)-.3*uGreen,0.,1.)); tr=.6; ao=mix(.45,1.,u); }
  else if(k<6.5){ float u=vU.x,v=abs(vU.y),w=mix(.5,1.,smoothstep(0.,.25,u))*smoothstep(1.02,.86,u),t=fract(u*26.-v*.8); al=step(v,w)*mix(1.,step(t,.62),step(.08,v)); alb=mix(vec3(.050,.078,.040),vec3(.130,.150,.078),u*.6+vS*.3); alb=mix(alb,vec3(.215,.175,.085),uDry*.35*fract(vS*5.)); tr=.3; sp=.10; ao=mix(.4,1.,u); }
  else { alb=mix(mix(vec3(.44,.40,.33),vec3(.29,.20,.155),step(.55,vS)),vec3(.23,.205,.19),step(.82,vS))*(.7+.5*vn(vW.xz*9.+vW.y*7.)); ao=.75+.25*n.y; }
  if(al<.35) discard; alb=mix(alb,vec3(.46,.45,.44),uAsh*.72*smoothstep(.1,.8,n.y)); alb*=1.-.22*uRain;
  vec3 c=lit(alb,n,vW,ao,14.,sp+.12*uRain,.35),v=normalize(uEye-vW); c+=alb*uSunC*tr*pow(clamp(dot(-v,uSun)*.5+.5,0.,1.),3.)*shadow(vW)*ao*1.5;
  O=vec4(film(air(c,vW)),al); }`];

export const DEPTH_BEAST = [COMMON + `
layout(location=0) in vec3 aP; layout(location=2) in uvec4 aB; layout(location=3) in vec4 aW; uniform mat4 uVP; uniform vec4 uB[96]; uniform float uR;
void main(){ vec4 r0=vec4(0),r1=vec4(0),r2=vec4(0); for(int i=0;i<4;i++){ int b=int(aB[i])*3; r0+=uB[b]*aW[i]; r1+=uB[b+1]*aW[i]; r2+=uB[b+2]*aW[i]; } vec4 q=vec4(aP*uR,1.); gl_Position=uVP*vec4(dot(r0,q),dot(r1,q),dot(r2,q),1.); }`,
COMMON + `void main(){}`];
export const DEPTH_PLANT = [PLANT[0], COMMON + `in vec4 vU; in vec3 vW,vN; in float vS; void main(){ float k=vU.w; if(k>.5&&k<1.5&&fract(vU.x*5.5-abs(vU.y)*1.5+vS)>.72) discard; if(k>4.5&&k<5.5&&abs(fract(vU.x*9.)-.5)>.34) discard; }`];

export const SKY = [COMMON + `uniform mat4 uInv; out vec3 vD; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.; vec4 a=uInv*vec4(p,1.,1.); vD=a.xyz/a.w-uEye; gl_Position=vec4(p,1.,1.); }`,
COMMON + LIGHT + `in vec3 vD; uniform float uCloud;
void main(){ vec3 d=normalize(vD); vec3 c=sky(d); if(uNight>.02&&d.y>0.){ vec3 q=d*210.; vec3 i=floor(q); float r=h31(i); if(r>.9965) c+=vec3(.7,.8,1.)*smoothstep(.45,.0,length(fract(q)-.5))*uNight*(.10+.25*fract(r*977.))*smoothstep(0.,.25,d.y); float md=dot(d,uSun); if(md>.99955){ vec2 m=(d-uSun*md).xz*46.; c=mix(c,vec3(.62,.64,.62)*(.55+.55*fb(m*2.2+4.)),uNight*smoothstep(.99955,.99968,md)); } c+=vec3(.10,.13,.18)*uNight*pow(max(md,0.),260.)*.6; } float s=max(dot(d,uSun),0.);
  if(d.y>.01){ vec2 q=d.xz/(d.y+.14)*1.15+vec2(uTime*.004,0.); float a=fb(q*1.1+3.),b=fb(q*3.1-a*1.4); float k=smoothstep(.62-uCloud*.34,.95-uCloud*.22,a*.68+b*.42); float th=smoothstep(.5,.9,fb(q*1.6+vec2(9.,uTime*.003))); vec3 cc=mix(uSkyH*1.12+uSunC*.12,uSkyZ*.7+uSkyH*.3,th*.6*uCloud)+uSunC*pow(s,9.)*.45; c=mix(c,cc,k*smoothstep(.01,.20,d.y)*.85); }
  c+=uSunC*smoothstep(.99965,.99992,s)*3.*(1.-uNight); c=mix(c,mix(uSkyH,uSkyZ,.12)+uSunC*pow(s,6.)*.16,smoothstep(.07,-.01,d.y)); O=vec4(film(c),1.); }`];

export const WATER = [COMMON + `layout(location=0) in float aH; uniform mat4 uVP; uniform vec3 uSq; out vec3 vW; out float vD; void main(){ float i=clamp(float(gl_VertexID%35)-1.,0.,32.),j=clamp(float(gl_VertexID/35)-1.,0.,32.); vW=vec3(uSq.x+i*uSq.z,uWater,uSq.y+j*uSq.z); vD=uWater-aH; gl_Position=uVP*vec4(vW,1.); }`,
COMMON + LIGHT + `in vec3 vW; in float vD; uniform vec4 uRip[12]; uniform float uFlow;
void main(){ vec2 p=vW.xz; float dep=vD; if(dep<-.02) discard;
  float t=uTime; float dist=length(uEye-vW), fade=exp(-dist*.02); vec2 f=vec2(0.,-t*(.10+.55*uFlow));
  float e=.09; vec2 q=p*.75; 
  float h0=vn(q*1.3+f)+.55*vn(q*3.1+f*1.7+4.)+.25*vn(q*8.3-f*2.), hx=vn((q+vec2(e,0))*1.3+f)+.55*vn((q+vec2(e,0))*3.1+f*1.7+4.)+.25*vn((q+vec2(e,0))*8.3-f*2.), hz=vn((q+vec2(0,e))*1.3+f)+.55*vn((q+vec2(0,e))*3.1+f*1.7+4.)+.25*vn((q+vec2(0,e))*8.3-f*2.);
  vec2 dn=vec2(hx-h0,hz-h0)/e*(.030+.055*uFlow+.05*uRain)*mix(.35,1.,fade);
  for(int i=0;i<12;i++){ vec4 r=uRip[i]; if(r.w<=0.) continue; vec2 o=p-r.xy; float l=length(o),R=r.z; float w=exp(-pow((l-R)*2.6,2.))*r.w; dn+=o/max(l,.01)*cos((l-R)*9.)*w*.35; }
  vec3 n=normalize(vec3(-dn.x,1.,-dn.y)),v=normalize(uEye-vW); float fr=.025+.975*pow(1.-max(dot(n,v),0.),5.);
  vec3 rf=reflect(-v,n); rf.y=abs(rf.y)+.02; vec3 sk=sky(normalize(rf)); float sh=shadow(vW);
  // tree-line: the banks darken a low-angle reflection
  sk*=mix(.45,1.,smoothstep(.02,.24,rf.y+.05*vn(p*.4)));
  vec3 silt=mix(vec3(.130,.135,.078),vec3(.235,.165,.105),clamp(uFlow*.9+uRain*.4,0.,1.)); vec3 body=silt*(uSunC*(.30+.7*sh)*max(uSun.y,.1)+uSkyH*.45)*.62;
  float a=1.-exp(-max(dep,0.)*2.3); vec3 c=mix(body,sk,fr); c+=uSunC*pow(max(dot(n,normalize(v+uSun)),0.),420.)*7.*sh;
  float edge=smoothstep(.10,.0,dep)*smoothstep(.35,.75,vn(p*3.+f*.6)+.3*sin(t*1.4+vn(p*.6)*6.)); c=mix(c,vec3(.55,.48,.40)*(uSunC*.5+uSkyH*.5),edge*.35);
  O=vec4(film(air(c,vW)),clamp(max(a,fr)+edge*.3,0.,1.)*smoothstep(-.02,.03,dep)); }`];

export const PRINT = [COMMON + `layout(location=0) in vec2 aQ; layout(location=1) in vec4 aI; layout(location=2) in vec4 aJ; uniform mat4 uVP; out vec2 vQ; out vec4 vJ; out vec3 vW; out float vA;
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

// Rain: streaks that hang around the eye.
export const RAIN = [COMMON + `uniform mat4 uVP; uniform float uBox; out float vA; float h(float n){ return fract(sin(n*12.9898)*43758.5453); }
void main(){ int q=gl_VertexID/2; float id=float(q),e=float(gl_VertexID%2); vec3 r=vec3(h(id),h(id+.37),h(id+.71)); vec3 b=vec3(uBox,uBox*.8,uBox); vec3 o=uEye+vec3(0.,-uTime*9.*(.85+.3*r.y),0.); vec3 w=mod(r*b-vec3(uEye.x,uEye.y+uTime*9.*(.85+.3*r.y),uEye.z),b)-b*.5+uEye; w+=vec3(.10,1.,.04)*e*.030*uBox; vA=(1.-e)*.5+.15; gl_Position=uVP*vec4(w,1.); }`,
COMMON + `in float vA; out vec4 O; void main(){ vec3 c=(uSkyH*.9+uSunC*.05)*uExposure; O=vec4(pow(c/(c+.6),vec3(1./2.2)),vA*.42*uRain); }`];

// The ground cut open: soil in layers on a plane through the den, and a strip of the day on top.
export const SOIL = [COMMON + `uniform mat4 uInv; out vec3 vD; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.; vec4 a=uInv*vec4(p,1.,1.); vD=a.xyz/a.w-uEye; gl_Position=vec4(p,.99999,1.); }`,
COMMON + LIGHT + `in vec3 vD; void main(){ vec3 d=normalize(vD); float t=(.28-uEye.z)/min(d.z,-.02); vec3 w=uEye+d*t; vec2 p=w.xy; float top=1.43+.035*sin(p.x*3.1)+.02*fb(p.xx*4.); float dp=top-p.y;
  float a=fb(p*vec2(1.6,3.4)),b=fb(p*vec2(7.,11.)+4.),c=vn(p*55.); vec3 e=mix(vec3(.060,.033,.022),vec3(.034,.019,.013),smoothstep(.05,1.6,dp)); e=mix(e,vec3(.083,.040,.026),smoothstep(.55,.66,fract(p.y*1.3+.25*a))*.6); e*=.62+.5*b+.22*c; float nod=0.; for(int j=0;j<2;j++){ vec2 g=p*(j==0?4.2:8.5)+float(j)*7.3,i=floor(g),f=fract(g); float r1=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5),r2=fract(sin(dot(i,vec2(269.5,183.3)))*43758.5),r3=fract(r1*91.7+r2*37.1); vec2 q=f-vec2(.3+.4*r1,.3+.4*r2); q.y*=1.25; nod=max(nod,step(.58,r3)*smoothstep(.02,-.03,length(q)-(.07+.10*r2)+.05*(vn(p*38.)-.5))); } nod*=smoothstep(.2,.55,dp); e=mix(e,vec3(.17,.14,.105),nod*.75);
  float ck=abs(fract(p.x*.9+.16*sin(p.y*7.+a*6.))-.5); e*=1.-.55*smoothstep(.022,.0,ck)*smoothstep(1.1,.0,dp)*uDry; float rt=abs(fract(p.x*1.7+.10*sin(p.y*9.)+.3*a)-.5); e=mix(e,vec3(.155,.105,.062),smoothstep(.016,.004,rt)*smoothstep(.75,.05,dp)*.8);
  vec3 sk=mix(uSkyH,uSkyZ,smoothstep(0.,1.,-dp*1.1))*1.05; float g=fb(vec2(p.x*9.,1.))*.16+.10*pow(abs(sin(p.x*23.+3.*a)),6.); vec3 up=mix(sk,mix(vec3(.05,.07,.02),vec3(.12,.085,.035),uDry)*(.35+uSkyH),step(-dp,g)); O=vec4(film(dp>0.?e*(.75+.5*uSkyH.b):up),1.); }`];

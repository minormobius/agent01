// All the GLSL. One shared block carries the sun, the roof of leaves, the air, the
// river and the noise, so a trunk, an animal and the water between them are lit by the
// same scraps of light. Grown from ../../jungle/engine/shaders.js.
//
// The roof is a picture, uCov: how closed the wood is over every spot (red), how thick
// the floating fern lies (green), and how high the ground is (blue). Sun flecks, shade,
// mist, the wood's own reflection and the shafts of light are all worked out from it.
//
// New here: the seasons (uSeason: colour, bare twigs, new leaf), a water level that can
// stand higher on one side of a front than on the other (uBore), and the last day's sky
// (uAst the asteroid, uGlow the heat coming down, uChar what the fire leaves).

const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow;
uniform vec3 uEye, uSun, uSunC, uSkyZ, uSkyH, uBounce, uSeason; uniform vec4 uBore; uniform float uGlow, uChar, uFog, uTime, uWater0, uExposure, uNight, uRain, uUnder, uAge, uEyeC, uAsh, uCanopy; uniform sampler2D uCov; uniform vec2 uCovS;
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec2 h22(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y); }
// the height of the water: one level, or two with a front between them coming up the valley
float gW; void tide(vec2 p){ float b=(p.x-uBore.x)/uBore.z; gW=uWater0+uBore.y*(smoothstep(-1.,1.,b)+.16*exp(-b*b*2.)*uBore.w); }
#define uWater gW
#define RT 13.
vec3 cv(vec2 p){ vec3 t=texture(uCov,p*uCovS+.5).rgb; return vec3(t.r*uCanopy,t.g,t.b*32.-8.); }
vec2 cov(vec2 p){ return cv(p).xy; }
// how much of the sun gets down through the leaves to a point of the roof, o
float fleck(vec2 o,float c){ vec2 q=o*.42+vec2(sin(uTime*.37+o.y*.1),cos(uTime*.29+o.x*.1))*.05; float n=vn(q)*.62+vn(q*2.9+3.)*.38; return mix(1.,smoothstep(.66,.80,n)*.85,smoothstep(.15,.85,c)); }
vec2 up2(vec3 w){ return w.xz+uSun.xz/max(uSun.y,.26)*max(cv(w.xz).z+RT-w.y,0.); }
`;
const LIGHT = `
uniform sampler2DShadow uShadow; uniform mat4 uShadowVP; uniform float uShadowR; uniform vec3 uShadowC;
float fb(vec2 p){ return vn(p)*.53+vn(p*2.03+7.1)*.27+vn(p*4.1-3.7)*.13+vn(p*8.3+1.9)*.07; }
float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float vn3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+1.),f.x),f.y),f.z); }
vec3 sky(vec3 d){ float t=max(d.y,0.); vec3 c=mix(uSkyH,uSkyZ,1.-exp(-t*3.2)); float s=max(dot(d,uSun),0.); return c+uSunC*(pow(s,5.)*.055+pow(s,48.)*.10)+uGlow*vec3(1.,.21,.019)*(.16+.62*exp(-t*2.2)); }
float shadow(vec3 w){
  vec4 q=uShadowVP*vec4(w,1.); vec3 p=q.xyz*.5+.5; if(any(lessThan(p.xy,vec2(.002)))||any(greaterThan(p.xy,vec2(.998)))||p.z>1.) return 1.;
  float e=1.1/float(textureSize(uShadow,0).x), s=0.; p.z-=.0009;
  s+=texture(uShadow,p+vec3(-e,-e*.4,0)); s+=texture(uShadow,p+vec3(e*.4,-e,0)); s+=texture(uShadow,p+vec3(e,e*.4,0)); s+=texture(uShadow,p+vec3(-e*.4,e,0));
  float edge=smoothstep(.82,1.,distance(w.xz,uShadowC.xz)/uShadowR); return mix(s*.25,1.,edge); }
float roof(vec3 w){ vec3 t=cv(w.xz); return t.r*smoothstep(17.,8.,w.y-t.z); }
float through(vec3 w){ float h=cv(w.xz).z+RT-w.y; if(h<=0.) return 1.; vec2 o=w.xz+uSun.xz/max(uSun.y,.26)*h; return mix(1.,fleck(o,cv(o).r),smoothstep(0.,6.,h)); }
vec3 deep(vec3 w){ return exp(-max(uWater-w.y,0.)*vec3(.62,.66,.95)); }
vec3 lit(vec3 alb,vec3 n,vec3 w,float ao,float gloss,float spec,float wrap){
  vec3 v=normalize(uEye-w); float nl=dot(n,uSun), sh=shadow(w+n*.03)*through(w), c0=roof(w), up=n.y*.5+.5; vec3 dp=w.y<uWater?deep(w):vec3(1.);
  if(w.y<uWater){ vec2 q=w.xz*2.9+uSun.xz*(uWater-w.y); float a=vn(q+uTime*.35),b=vn(q*1.9-uTime*.28+5.); sh*=.82+.62*pow(1.-abs(a-b),6.); }
  float d=clamp((nl+wrap)/(1.+wrap),0.,1.)*sh; vec3 h=normalize(v+uSun); float nv=max(dot(n,v),0.);
  vec3 amb=mix(uBounce,uSkyZ*.75+uSkyH*.45,up)*(1.-.72*c0)+mix(vec3(.060,.086,.036),vec3(.105,.078,.030),uSeason.x)*c0*(uSunC*.55+uSkyH)*(.55+.6*up)+uGlow*vec3(1.,.21,.019)*(.10+.42*up)*(1.-.35*c0);
  vec3 c=alb*(uSunC*d+amb*ao); float fr=pow(1.-nv,5.); if(w.y<uWater) spec*=.10;
  c+=(uSunC*spec*min(pow(max(dot(n,h),0.),gloss)*(gloss+8.)*.04,1.1)*sh*max(nl,0.)+sky(reflect(-v,n))*(1.-.82*c0)*spec*(.04+.6*fr)*ao); return c*dp; }
vec3 bump(vec3 n,vec3 w,float h){ vec3 dx=dFdx(w),dy=dFdy(w); vec3 r1=cross(dy,n),r2=cross(n,dx); float det=dot(dx,r1); vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2); return normalize(abs(det)*n-g); }
vec3 tea(float y){ float d=max(uWater-y,0.); return vec3(.082,.066,.034)*(uSunC*.34+uSkyH*.7)*(1.-.66*uEyeC)*exp(-d*vec3(.40,.46,.56)); }
vec3 air(vec3 c,vec3 w){ vec3 d=w-uEye; float l=length(d); vec3 r=d/l;
  if(uUnder>.5){ vec3 T=exp(-l*vec3(.23,.24,.32)); return c*T+tea(mix(uEye.y,w.y,.4)+r.y*1.6)*(1.-T)*(1.+1.6*pow(max(dot(r,uSun),0.),5.)); }
  float cw=roof(w)*.5+uEyeC*.5, k=uFog*(1.+1.8*cw), a=1.-exp(-l*k*exp(-max(w.y-22.,0.)*.03)); vec3 open=mix(uSkyH,uSkyZ,.16)+uSunC*pow(max(dot(r,uSun),0.),6.)*.16, f=open*mix(1.,.20,cw)*mix(vec3(1.),mix(vec3(.80,1.,.72),vec3(1.,.9,.66),uSeason.x),cw)+uGlow*vec3(.60,.15,.020)*.5; return mix(c,f,clamp(a,0.,1.)); }
vec3 film(vec3 c){ c*=uExposure; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.),vec3(1./2.2)); }
out vec4 O;
`;

export const TERRAIN = [COMMON + `
layout(location=0) in float aH; layout(location=1) in vec4 aN; uniform mat4 uVP; uniform vec3 uSq;
out vec3 vW,vN; out vec2 vK;
void main(){ float i=clamp(float(gl_VertexID%35)-1.,0.,32.),j=clamp(float(gl_VertexID/35)-1.,0.,32.); vW=vec3(uSq.x+i*uSq.z,aH,uSq.y+j*uSq.z);
  vec2 n=aN.xy*2.-1.; vN=vec3(n.x,sqrt(max(.02,1.-dot(n,n))),n.y); vK=aN.zw; gl_Position=uVP*vec4(vW,1.); }`,
COMMON + LIGHT + `
in vec3 vW,vN; in vec2 vK; uniform sampler2D uLit;
void main(){ tide(vW.xz);
  vec3 n=normalize(vN),w=vW; vec2 p=w.xz; float dist=length(uEye-w), near=exp(-dist*.05), up=w.y-uWater, c0=cov(p).r, steep=smoothstep(.93,.76,n.y);
  float a=fb(p*.031),b=fb(p*.21+9.),c=vn(p*1.7-4.);
  vec4 L1=texture(uLit,p*.43),L2=texture(uLit,mat2(.8,-.6,.6,.8)*p*.29+.37); vec4 L=mix(L1,L2,smoothstep(.42,.58,c)); vec3 leaf=pow(L.rgb,vec3(2.2)); leaf=mix(leaf,vec3(dot(leaf,vec3(.35,.5,.15))),.35)*1.55; leaf=mix(leaf,leaf*vec3(1.9,1.25,.6),.8*max(uSeason.x,uSeason.y*.5));
  float sand=vK.y, hi=vK.x, sink=smoothstep(.2,-1.4,up);
  // the grey and tan mud these rocks are made of, in bands where a bank cuts through it
  vec3 mud=mix(vec3(.078,.068,.056),vec3(.185,.160,.122),b*.7+.3*c), sandc=mix(vec3(.300,.255,.180),vec3(.440,.380,.280),b); float band=vn(vec2(w.y*2.6+.6*a,3.)); vec3 cut=mix(mix(vec3(.105,.094,.080),vec3(.240,.208,.155),smoothstep(.3,.7,band)),vec3(.035,.028,.024),smoothstep(.82,.90,vn(vec2(w.y*1.7+.4*a,9.))));
  vec3 g=mix(mud,cut*(.8+.4*c),steep); float cover=smoothstep(.10,.60,c0+.30*(b-.5)); cover*=.72+.28*smoothstep(.3,.6,b+c*.3); cover*=(1.-steep)*(1.-sand*.9)*(1.-sink);
  // no grass anywhere yet: ferns, moss and small herbs hold the open ground
  vec3 green=mix(mix(vec3(.026,.044,.014),vec3(.088,.104,.036),vn(p*5.)*.6+.4*L.a),vec3(.125,.118,.052),smoothstep(.45,.7,fb(p*.13+70.))*.7)*(.7+.6*fb(p*.9+31.)); green=mix(green,vec3(.150,.118,.058)*(.6+.7*L.a),max(uSeason.y*.75,uSeason.x*.35)); green=mix(green,vec3(.074,.104,.032)*(.6+.7*L.a),uSeason.z*.45);
  float live=1.-smoothstep(1.,1.10,uAge)*(1.-smoothstep(1.2,1.7,uAge)), turf=(.55+.45*smoothstep(.3,.6,fb(p*1.3+50.)))*smoothstep(.20,.56,b+.22*c+.34*(a-.5))*(1.-sand)*(1.-steep)*smoothstep(.1,.7,up)*(1.-sink)*live; float fernage=smoothstep(1.25,1.7,uAge)*(1.-smoothstep(3.4,4.6,uAge)); green=mix(green,vec3(.060,.098,.022)*(.45+.9*fb(p*1.1+12.)),fernage*.8); turf=max(turf,fernage*.85*(1.-sand)*(1.-steep)*smoothstep(.1,.7,up)*(1.-sink)*smoothstep(.22,.5,fb(p*.34+5.))); g=mix(g,green,turf*(1.-.55*cover));
  g=mix(g,leaf*mix(.85,1.15,b),cover*.85); g=mix(g,sandc*(.75+.35*c),sand*(1.-.6*sink)); g=mix(g,mud*.75+leaf*.10,sink);
  float moss=smoothstep(.62,.80,fb(p*.55+20.))*(1.-sand)*smoothstep(.1,.9,up)*(1.-sink)*(1.-steep); g=mix(g,mix(vec3(.026,.046,.012),vec3(.085,.115,.028),L.a),moss*.6*live);
  g=mix(g,mix(vec3(.050,.075,.022),vec3(.20,.085,.028),max(uSeason.x,uSeason.y*.4))*(.6+.8*b),smoothstep(260.,460.,dist)*c0*.8*live);      // from far off a wood is its own roof
  g=mix(g,vec3(.020,.018,.017)*(.6+.8*c),uChar*(1.-sink)*(.55+.45*smoothstep(.2,.6,b)));
  g=mix(g,vec3(.172,.160,.148)*(.6+.5*c),uAsh*.85*smoothstep(.5,.9,n.y));
  n=bump(n,w,(L.a*.030*cover+b*.05+c*.02+turf*.05*vn(p*6.))*(.25+near));
  float wet=clamp(smoothstep(.40,.0,up)+.35*uRain,0.,1.); g*=mix(1.,.55,wet*(1.-.4*sand)); float ao=mix(1.,.55+.6*L.a,cover*near);
  vec3 col=lit(g,normalize(mix(n,normalize(vN),.45*wet)),w,ao,mix(14.,42.,wet),mix(.02,.30,wet*wet),.12); O=vec4(film(air(col,w)),1.); }`];

// Underwater parts of swimmers are drawn a second time, over the finished water, as faint as the tea makes them.
const WET = `uniform float uSunk; float seen(vec3 w){ float d=uWater-w.y; if(d<0.) discard; vec3 v=normalize(uEye-w); float path=d/max(v.y,.16), fr=.025+.975*pow(1.-max(v.y,0.),5.); float m=cov(w.xz).g; return exp(-path*.95)*(1.-fr)*(1.-.94*smoothstep(.42,.55,m)); }`;

export const BEAST = [COMMON + `
layout(location=0) in vec3 aP; layout(location=1) in vec4 aNm; layout(location=2) in uvec4 aB; layout(location=3) in vec4 aW; layout(location=4) in vec4 aC;
uniform mat4 uVP; uniform vec4 uB[96]; uniform float uR,uFat;
out vec3 vW,vN,vO; out vec4 vC; flat out int vM;
void main(){ vec3 p=aP*uR; int mt=int(round(aNm.w*127.)); vec4 r0=vec4(0),r1=vec4(0),r2=vec4(0); for(int i=0;i<4;i++){ int b=int(aB[i])*3; r0+=uB[b]*aW[i]; r1+=uB[b+1]*aW[i]; r2+=uB[b+2]*aW[i]; }
  vec4 q=vec4(p+aNm.xyz*uFat,1.); vW=vec3(dot(r0,q),dot(r1,q),dot(r2,q)); vN=vec3(dot(r0.xyz,aNm.xyz),dot(r1.xyz,aNm.xyz),dot(r2.xyz,aNm.xyz)); vO=p; vC=aC; vM=mt; gl_Position=uVP*vec4(vW,1.); }`,
COMMON + LIGHT + WET + `
in vec3 vW,vN,vO; in vec4 vC; flat in int vM; uniform vec4 uTint,uClip; uniform float uDetail,uWetB,uFlash;
void main(){ tide(vW.xz); if(dot(uClip.xyz,vW)+uClip.w<0.) discard; // the part of a meal that is already inside
  float al=uSunk>.5?seen(vW):1.;
  vec3 n=normalize(vN),w=vW,v=normalize(uEye-w); vec3 alb=pow(vC.rgb,vec3(2.2)); alb=mix(alb,uTint.rgb*dot(alb,vec3(.4,.4,.2))*2.6,uTint.a)*mix(uTint.rgb,vec3(1),uTint.a); float ao=vC.a; float dist=length(uEye-w); vec3 col;
  if(vM==2){ col=lit(alb,n,w,1.,260.,1.2,.0)+alb*(.10+.9*uFlash); O=vec4(film(air(col,w)),al); return; }
  float f=uDetail,near=exp(-dist*.14),wet=max(uWetB,smoothstep(.10,.0,w.y-uWater)*.8);
  if(vM==0||vM==7){ float k=(vM==7?30.:62.)/f; vec3 q=vO*k; float s=vn3(q)*.6+vn3(q*2.1+5.)*.4, wr=vn3(vec3(vO.x*30./f,vO.y*9./f,vO.z*9./f)); alb*=mix(1.,.76+.46*s,near*.9+.1); alb*=.90+.2*wr; n=bump(n,w,(s*.0019+wr*.0036)*f*near*1.3); }
  if(vM==1){ float st=vn3(vec3(vO.x*46.,vO.y*120.,vO.z*40.))*.6+vn3(vO*170.)*.4; alb*=.70+.52*st; n=bump(n,w,st*.0016*near); }
  // fur: short strokes that lie back along the body. Feathers: longer ones, with a shine.
  if(vM==5){ float k=uDetail; vec3 q=vO*vec3(70.,150.,150.)/k; float s=vn3(q)*.55+vn3(q*2.3+9.)*.45; alb*=.62+.72*s; n=bump(n,w,s*.0042*k*near); }
  if(vM==6){ alb*=.85+.3*vn3(vO*90./f); }
  alb*=1.-.35*wet; col=lit(alb,n,w,ao,vM==3?40.:mix(16.,70.,wet),vM==3?.35:(vM==4?.5:mix(.10,.55,wet)),.18);
  float rim=pow(1.-max(dot(n,v),0.),4.); col+=rim*uSkyH*.16*ao*(1.-.8*roof(w))*(w.y<uWater?deep(w):vec3(1.));
  if(vM==8){ vec3 q=vO*9.; float s=vn3(q)*.5+vn3(q*3.1)*.3+vn3(q*8.)*.2; vec3 e=mix(vec3(.060,.040,.026),vec3(.155,.110,.072),s); vec3 lp=vec3(-1.75,1.22,-.22)-vO; float dl=length(lp); float day=max(dot(normalize(vO-vO*.0+vec3(0)),normalize(lp)),0.); col=e*(vec3(.55,.60,.66)*(uSkyH+uSunC*.22)*1.9/(.35+dl*dl)*(.35+.65*day)*1.7+vec3(.26,.19,.13)*(.35+.9*smoothstep(1.3,.2,length(vO-vec3(.1,.3,.3)))))*(.45+.55*ao); O=vec4(film(col),1.); return; } if(vM==9){ O=vec4(film((uSkyH+uSunC*.3)*1.5),1.); return; }
  O=vec4(film(air(col,w)),al); }`];

// Plants. aU: u, v, sway, kind. kind 0 bark, 1 stone, 2… = tile of the leaf sheet + 2, +20 for cards that turn to face you.
// aI: x y z size · aJ: turn, shade, born, dies (ages: 0 Hell Creek … 1 the last day … 2 ferns … 5 forest again)
export const PLANT = [COMMON + `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aU; layout(location=3) in vec4 aI; layout(location=4) in vec4 aJ;
uniform mat4 uVP; out vec3 vW,vN; out vec4 vU; out float vS; out float vDead;
void main(){ tide(aI.xz); float k=aU.w; if(k>.5&&aJ.w<50.&&uAge>aJ.w+.10){ gl_Position=vec4(2.,2.,2.,1.); return; } vec3 p=aP,n=aN; float s=sin(aJ.x),c=cos(aJ.x); float grow=smoothstep(aJ.z,aJ.z+1.1,uAge),die=smoothstep(aJ.w,aJ.w+.12,uAge),fall=smoothstep(aJ.w+.25+aJ.y*.5,aJ.w+.45+aJ.y*.5,uAge); vDead=die;
  if(grow<=.002||fall>.98&&aJ.w<50.||die>.5&&k>1.5&&fract(aJ.y*7.+aP.y*3.)>.10){ gl_Position=vec4(2.,2.,2.,1.); return; }
  if(k>19.5){ vec2 e=normalize(uEye.xz-aI.xz); s=e.x; c=e.y; }
  float z=aI.w*mix(.12,1.,grow); p*=z; if(fall>0.){ float q=fall*fall*1.5; p=vec3(p.x*cos(q)+p.y*sin(q),p.y*cos(q)-p.x*sin(q),p.z); }
  vec3 w=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+aI.xyz; vN=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);
  float sw=aU.z*(1.+1.8*uRain); float g=sin(uTime*1.1+w.x*.13+w.z*.09)+.5*sin(uTime*2.6+w.x*.7+aJ.y*9.); if(w.y<uWater) g=sin(uTime*.7+w.y*1.3+aJ.y*6.)*1.6-uBore.y*.5; w.x+=sw*g*.05; w.z+=sw*g*.03; w.y-=sw*abs(g)*.012;
  vW=w; vU=aU; if(k>1.5&&k<3.5&&fract(aJ.y*3.7)>.5) vU.w=5.-k; vS=aJ.y; gl_Position=uVP*vec4(w,1.); }`,
COMMON + LIGHT + `
in vec3 vW,vN; in vec4 vU; in float vS,vDead; uniform sampler2D uLeaf; uniform vec4 uClear; uniform float uNear; // towards what you follow, and how far; leaves nearer than uNear melt away
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
void main(){ tide(vW.xz); float k=floor(vU.w+.5); vec3 e=vW-uEye; float dist=length(e); float t=dot(e,uClear.xyz)/max(uClear.w,.1); float cut=smoothstep(uNear,uNear*.35,dist)*step(1.5,k); if(t>0.&&t<.97){ float r=length(e-uClear.xyz*t*uClear.w),R=mix(.22,.16,t)*uClear.w; cut=max(cut,smoothstep(R,R*.5,r)*smoothstep(.97,.85,t)); } if(cut>ign(gl_FragCoord.xy)) discard;
  vec3 n=normalize(vN),alb; float al=1.,tr=0.,sp=.03,gl=14.,ao=1.;
  if(k<.5){ vec3 q=vW*vec3(1.,.16,1.); float rr=vn3(q*9.),rf=vn3(q*26.+3.),pa=vn3(vW*vec3(.9,.5,.9)+vS*40.),mo=vn3(vW*vec3(1.3,.55,1.3)+7.); float near=exp(-dist*.05); float ri=rr*.6+rf*.4;
    alb=mix(vec3(.058,.048,.038),vec3(.168,.145,.118),ri)*mix(.7,1.3,vS); alb=mix(alb,vec3(.245,.235,.205)*(.6+.6*ri),smoothstep(.56,.72,pa)*.55); float m=smoothstep(.46,.70,mo+.28*n.y+.20*smoothstep(2.2,-.5,vU.y)); alb=mix(alb,mix(vec3(.018,.036,.010),vec3(.060,.092,.022),rf),m*.6*(1.-uAsh)); alb=mix(alb,vec3(.014),vDead*.85);
    n=bump(n,vW,(ri*.05+m*.03*rf)*near); ao=.55+.45*ri; if(!gl_FrontFacing) n=-n; float w=smoothstep(.6,.0,vW.y-uWater+.3*pa); alb*=1.-.5*w; sp=.03+.25*w; gl=30.; }
  else if(k<1.5){ alb=vec3(.16,.14,.11)*(.6+.6*vn(vW.xz*7.)); if(!gl_FrontFacing) n=-n; }
  else { float id=mod(k,20.)-2.; if(k>19.5) id=k-22.; vec2 tl=vec2(mod(id,4.),floor(id*.25+.001)); vec2 uv=(tl+clamp(vU.xy,.006,.994))*.25; vec2 sz=uv*1024.; float lod=max(0.,.5*log2(max(dot(dFdx(sz),dFdx(sz)),dot(dFdy(sz),dFdy(sz))))); vec4 T=texture(uLeaf,uv); bool far=k>19.5; float ta=T.a*(1.+min(lod,5.)*(far?.10:.24));
    // who sheds: the lobed ones, the swamp conifers, ginkgo, and half of the rest. The climate says four seasons; which tree did what is ours
    float dec=id==1.||id==8.||id==9.||(id>9.5&&id<12.5)?1.:(id==0.||id==14.?step(.5,fract(vS*3.7+.3)):0.), turn=smoothstep(0.,1.,uSeason.x*1.6-fract(vS*5.7)*.6)*dec; ta-=uSeason.y*dec*(far?.30:.34+.62*vn(vW.xz*1.1+vW.y*1.7)); ta-=uChar*.5*step(1.,uAge); al=(ta-(far?.46:.42))/max(fwidth(ta),far?.02:.10)+.5; if(al<.30) discard; alb=mix(T.rgb,vec3(dot(T.rgb,vec3(.3,.6,.1))),.34)*vec3(.92,.84,.80); float lum=dot(T.rgb,vec3(.3,.6,.1)); vec3 warm=id==9.||id==12.?vec3(.95,.62,.06):(id==8.||id==11.?vec3(.62,.24,.07):mix(vec3(.90,.42,.05),vec3(.78,.14,.05),smoothstep(.45,.75,fract(vS*9.1)))); alb=mix(alb,warm*lum*2.6,turn*.88); if(id==6.||id==7.||id==5.) alb=mix(alb,vec3(.42,.27,.10)*lum*3.,uSeason.y*.62+uSeason.x*.15); alb=mix(alb,alb*vec3(1.15,1.30,.7),uSeason.z*.5*(.3+.7*dec)); alb*=mix(.68,1.25,fract(vS*5.3)); alb=mix(alb,alb*vec3(1.35,1.02,.55),smoothstep(.72,1.,fract(vS*13.7))*.5); alb=mix(alb,vec3(.020),uChar*.85*step(1.,uAge));
    n=normalize(n*(gl_FrontFacing?1.:-1.)*.55+vec3(0.,.62,0.)); tr=.85; sp=id==3.?.22:.09; gl=id==3.?50.:22.; if(k>19.5){ n=normalize(vec3((vU.x-.5)*1.6,.45+(.5-vU.y)*.9,0.)+vN*.6); tr=.3; sp=0.; } if(id==15.) tr=0.; tr*=1.-.5*uSeason.y; }
  alb=mix(alb,vec3(.172,.160,.148),uAsh*.75*smoothstep(.0,.8,n.y)); alb*=1.-.18*uRain;
  vec3 c=lit(alb,n,vW,ao,gl,sp+.20*uRain,.35),v=-e/dist; float back=pow(clamp(dot(-v,uSun)*.5+.5,0.,1.),3.), th=through(vW)*shadow(vW), c0=roof(vW);
  c+=(alb*mix(vec3(1.05,1.05,.40),vec3(1.1,.85,.35),uSeason.x)*tr*(uSunC*(back*1.15+.10)*th+(uSkyZ+uSkyH)*.20*(1.-.75*c0)))*(vW.y<uWater?deep(vW):vec3(1.));
  O=vec4(film(air(c,vW)),clamp(al,0.,1.)); }`];

export const DEPTH_BEAST = [COMMON + `
layout(location=0) in vec3 aP; layout(location=2) in uvec4 aB; layout(location=3) in vec4 aW; uniform mat4 uVP; uniform vec4 uB[96]; uniform float uR;
void main(){ vec4 r0=vec4(0),r1=vec4(0),r2=vec4(0); for(int i=0;i<4;i++){ int b=int(aB[i])*3; r0+=uB[b]*aW[i]; r1+=uB[b+1]*aW[i]; r2+=uB[b+2]*aW[i]; } vec4 q=vec4(aP*uR,1.); gl_Position=uVP*vec4(dot(r0,q),dot(r1,q),dot(r2,q),1.); }`,
COMMON + `void main(){}`];
export const DEPTH_PLANT = [PLANT[0], COMMON + `in vec4 vU; in vec3 vW,vN; in float vS,vDead; uniform sampler2D uLeaf; void main(){ float k=floor(vU.w+.5); if(k>1.5){ float id=mod(k,20.)-2.; if(k>19.5) discard; vec2 tl=vec2(mod(id,4.),floor(id*.25+.001)); if(texture(uLeaf,(tl+clamp(vU.xy,.006,.994))*.25).a<.4) discard; } }`];

export const SKY = [COMMON + `uniform mat4 uInv; out vec3 vD; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.; vec4 a=uInv*vec4(p,1.,1.); vD=a.xyz/a.w-uEye; gl_Position=vec4(p,1.,1.); }`,
COMMON + LIGHT + `in vec3 vD; uniform float uCloud; uniform sampler2D uLeaf; uniform vec4 uAst; uniform vec2 uAstB;
vec4 twig(vec2 q,float id,float lod){ vec2 i=floor(q); float a=6.283*h21(i+id*7.); vec2 f=fract(q)-.5; f=mat2(cos(a),-sin(a),sin(a),cos(a))*f*1.02; if(max(abs(f.x),abs(f.y))>.49) return vec4(0); return textureLod(uLeaf,(vec2(mod(id,4.),floor(id*.25))+.5+f)*.25,lod); }
// things coming down: thousands of small bright lines, each falling the same way down the sky
vec3 falling(vec3 d){ if(uGlow<.01||d.y<.01) return vec3(0); vec3 c=vec3(0); float az=atan(d.z,d.x),el=asin(d.y); for(int i=0;i<4;i++){ float fi=float(i),K=34.+31.*fi; float x=az*K+el*(3.+2.*fi)*(1.-2.*mod(fi,2.)),col=floor(x),h=h21(vec2(col,fi*7.+1.)),rate=2.6+fi*.9,y=el*rate+uTime*(.16+.16*h)*(1.+.2*fi)+h*9.,seg=floor(y); float r=h21(vec2(col,seg+fi*31.)),q=h21(vec2(col+9.,seg-fi*17.)),fy=fract(y)-q*.6,on=step(1.-.42*uGlow,r); float w=abs(fract(x)-.25-.5*q)*57./K; c+=mix(vec3(1.,.30,.05),vec3(1.,.72,.38),q)*on*smoothstep(.055,.0,w)*smoothstep(.0,.03,fy)*smoothstep(.10+.25*r,.02,fy)*(.4+1.8*q*q); } return c*uGlow*1.3*smoothstep(.01,.10,d.y); }
void main(){ tide(uEye.xz); vec3 d=normalize(vD); if(uUnder>.5){ O=vec4(film(air(vec3(0.),uEye+d*40.)),1.); return; }
  vec3 c=sky(d); float N=uNight*(1.-uChar); if(N>.02&&d.y>0.){ vec3 q=d*210.; vec3 i=floor(q); float r=h31(i); if(r>.9965) c+=vec3(.7,.8,1.)*smoothstep(.45,.0,length(fract(q)-.5))*N*(.10+.25*fract(r*977.))*smoothstep(0.,.25,d.y); float md=dot(d,uSun); if(md>.99955){ vec2 m=(d-uSun*md).xz*46.; c=mix(c,vec3(.62,.64,.62)*(.55+.55*fb(m*2.2+4.)),N*smoothstep(.99955,.99968,md)); } c+=vec3(.10,.13,.18)*N*pow(max(md,0.),260.)*.6; } float s=max(dot(d,uSun),0.);
  if(d.y>.01){ vec2 q=d.xz/(d.y+.14)*1.15+vec2(uTime*.004,0.); float a=fb(q*1.1+3.),b=fb(q*3.1-a*1.4); float k=smoothstep(.62-uCloud*.34,.95-uCloud*.22,a*.68+b*.42); float th=smoothstep(.5,.9,fb(q*1.6+vec2(9.,uTime*.003))); vec3 cc=mix(uSkyH*1.12+uSunC*.12,uSkyZ*.7+uSkyH*.3,th*.6*uCloud)+uSunC*pow(s,9.)*.45; c=mix(c,cc,k*smoothstep(.01,.20,d.y)*.85); }
  c+=uSunC*smoothstep(.99965,.99992,s)*3.*(1.-uNight); c+=falling(d);
  // the asteroid: a rough disc no wider than half the Moon, lit by the same sun, with nothing behind it
  if(uAst.w>0.){ vec3 a=uAst.xyz; float ca=dot(d,a); if(ca>.99){ vec3 ux=normalize(cross(vec3(0,1,0),a)),uy=cross(a,ux); vec2 m=vec2(dot(d,ux),dot(d,uy))/uAst.w; float rr=length(m),rough=1.+.10*(vn(m*2.3+5.)-.5)+.05*(vn(m*6.)-.5),disc=smoothstep(rough,rough-.10,rr); vec3 nn=normalize(ux*m.x+uy*m.y-a*sqrt(max(.02,1.-min(rr*rr,1.)))); float li=max(dot(nn,uSun),0.)*.85+.06; vec3 rock=vec3(.72,.66,.58)*(.7+.5*vn(m*4.+2.))*(uSunC*li*.62+.02); c=mix(c,rock*uAstB.x*1.5+mix(uSkyH,uSkyZ,.6)*.55,disc); c+=vec3(.9,.95,1.)*uAstB.y*(pow(max(ca,0.),90000.)*.9+pow(max(ca,0.),6000.)*.10); } }
  // the roof: two storeys of leaves, with the very holes the sunbeams come through
  float gy=cv(uEye.xz).z; if(d.y>.02&&uEye.y<gy+11.&&uEyeC>.06){ vec3 cc=vec3(0); float a=1.; for(int i=0;i<2;i++){ float H=gy+(i==0?8.:13.); vec2 o=uEye.xz+d.xz/max(d.y,.03)*(H-uEye.y); float cv=cov(o).r, l=length(o-uEye.xz), fine=exp(-l*.022); float gap=i==0?smoothstep(.40,.62,vn(o*.23+4.)*.6+vn(o*1.1)*.4):max(fleck(o,cv)*1.1,1.-smoothstep(.1,.5,cv)); float lf=vn(o*3.1+float(i)*9.)*.5+vn(o*7.3)*.5; float e=smoothstep(.02,.30,(1.-gap)*min(1.,cv*1.25)+(lf-.5)*.35*fine); vec3 g=mix(vec3(.008,.013,.004),mix(vec3(.060,.090,.022),vec3(.190,.085,.018),uSeason.x),lf*lf+.25*float(i)*lf)*(uSunC*(i==0?.10:.34)*(.5+2.*pow(s,6.))+uSkyH*(i==0?.35:.8)); g=mix(g,(mix(uSkyH,uSkyZ,.16)+uSunC*.05)*vec3(.16,.21,.14),1.-exp(-l*uFog*1.9)); float w=i==0?1.:.62, ld=clamp(log2(l*.10)+float(i)*.6,0.,5.), nr=exp(-l*.035); vec4 t1=twig(o*.50*w,0.,ld), t2=twig(o*.63*w+17.3,i==0?1.:0.,ld), t3=twig(o*.38*w+41.7,1.,ld+.5); float ta=max(t1.a,max(t2.a,t3.a)); vec3 tc=(t1.a>.4?t1.rgb:t2.a>.4?t2.rgb:t3.rgb); tc=mix(tc,vec3(1.1,.55,.10)*dot(tc,vec3(.3,.6,.1))*1.6,uSeason.x*.8); ta*=1.-.55*uSeason.y*vn(o*.9); e*=mix(1.,smoothstep(.25,.6,ta),nr*.92); g=mix(g,tc*tc*(uSunC*(i==0?.16:.42)*(.55+1.6*pow(s,5.))+uSkyH*(i==0?.30:.55))*mix(.25,1.,lf),nr*.85); e*=smoothstep(.38,.80,uEyeC+.5*(d.y-.35)*step(.2,uEyeC))*(1.-.5*uSeason.y)*(1.-uChar); cc+=a*e*g; a*=1.-e; } c=cc+c*a; }
  c=mix(c,(mix(uSkyH,uSkyZ,.16)+uSunC*.05)*vec3(.16,.21,.14),smoothstep(.16,.02,d.y)*smoothstep(.3,.9,uEyeC)*.9); float seaw=smoothstep(.55,.95,normalize(d.xz).x)*smoothstep(-400.,1300.,uEye.x); float trees=(1.-seaw)*smoothstep(.065,.012,d.y+.05*(fb(vec2(atan(d.z,d.x)*26.,d.y*14.))-.5)); c=mix(c,mix(vec3(.018,.030,.012),mix(vec3(.05,.08,.030),vec3(.15,.085,.03),uSeason.x),fb(vec2(atan(d.z,d.x)*90.,d.y*60.)))*(uSunC*.35+uSkyH)*(1.-.7*uChar)+mix(uSkyH,uSkyZ,.12)*.34,trees); // the forest goes on
  O=vec4(film(c),1.); }`];

export const WATER = [COMMON + `layout(location=0) in float aH; uniform mat4 uVP; uniform vec3 uSq; out vec3 vW; out float vD; void main(){ float i=clamp(float(gl_VertexID%35)-1.,0.,32.),j=clamp(float(gl_VertexID/35)-1.,0.,32.); vec2 q=vec2(uSq.x+i*uSq.z,uSq.y+j*uSq.z); tide(q); vW=vec3(q.x,uWater,q.y); vD=uWater-aH; gl_Position=uVP*vec4(vW,1.); }`,
COMMON + LIGHT + `in vec3 vW; in float vD; uniform vec4 uRip[16]; uniform sampler2D uLeaf;
float wv(vec2 q,vec2 f){ return vn(q*1.1+f)+.55*vn(q*2.9+f*1.6+4.)+.22*vn(q*8.1-f*2.); }
void main(){ tide(vW.xz); vec2 p=vW.xz; float dep=vD; if(dep<-.02) discard; float sea=smoothstep(1400.,1640.,p.x), bz=(p.x-uBore.x)/uBore.z, flood=clamp(uBore.y*.2,0.,1.)*smoothstep(-1.2,0.,bz), foam=uBore.w*clamp(uBore.y*.4,0.,1.)*(exp(-bz*bz*3.)*1.2+.5*smoothstep(-1.,0.,bz)*exp(-max(bz,0.)*.35)+.10*smoothstep(-.5,1.,bz)); vec2 cm=cov(p); float t=uTime,dist=length(uEye-vW),fade=exp(-dist*.018);
  vec2 f=vec2(-t*.16,0.)*(1.-sea)+vec2(t*.3+8.*flood*t*.1,t*.12)*max(sea,flood); float e=.09; vec2 q=p*.7; float h0=wv(q,f); vec2 dn=vec2(wv(q+vec2(e,0),f)-h0,wv(q+vec2(0,e),f)-h0)/e*(.024+.05*uRain+.060*sea+.20*flood)*mix(.14,1.,fade);
  float part=0.; for(int i=0;i<16;i++){ vec4 r=uRip[i]; if(r.w<=0.) continue; vec2 o=p-r.xy; float l=length(o),R=r.z; float w=exp(-pow((l-R)*2.6,2.))*r.w; dn+=o/max(l,.01)*cos((l-R)*9.)*w*.35; part=max(part,smoothstep(R*.55+.5,R*.3,l)*min(r.w*1.6,1.)); }
  if(uRain>.1){ vec2 g=p*2.2; vec2 c=floor(g); float h=h21(c+floor(t*2.+h21(c)*7.)); vec2 o=fract(g)-.5; float a=fract(t*2.+h21(c)*7.); float l=length(o); dn+=o/max(l,.02)*sin((l-a*.5)*40.)*exp(-pow((l-a*.5)*12.,2.))*step(.55,h)*uRain*.5*(1.-a)*fade; }
  vec3 n=normalize(vec3(-dn.x,1.,-dn.y)),v=normalize(uEye-vW); vec3 body=mix(mix(vec3(.060,.050,.026),vec3(.022,.050,.046),sea),vec3(.105,.078,.046),flood)*(uSunC*.60*through(vW)+uSkyH*(1.-.68*cm.r))*mix(1.,1.5,smoothstep(1.4,.2,dep));
  if(uUnder>.5){ float ny=-v.y; vec3 rf=normalize(-v+n*vec3(.5,0.,.5)); float win=smoothstep(.64,.72,rf.y); vec3 w2=vW+vec3(rf.x,0.,rf.z)/max(rf.y,.2)*7.; float c=cov(w2.xz).r; vec3 skyc=sky(normalize(vec3(rf.x,rf.y*.9,rf.z)))*mix(1.15,.16*(.6+.9*vn(w2.xz*1.3)),c)+uSunC*fleck(up2(vW),cm.r)*.10; float mk=smoothstep(.42,.52,cm.g+.22*(vn(p*2.3)-.5)-part*.6); skyc*=1.-.92*mk*(.7+.3*texture(uLeaf,(vec2(1.,3.)+clamp(fract(p*.9),.01,.99))*.25).a); vec3 c2=mix(tea(uWater-1.5)*.55,skyc*vec3(1.,.86,.52),win); O=vec4(film(air(c2,vW)),1.); return; }
  vec3 rf=reflect(-v,n); rf.y=abs(rf.y)+.015; rf=normalize(rf); vec3 sk=sky(rf); float hh=11.; vec2 far=p+rf.xz/rf.y*hh*.45,far2=p+rf.xz/rf.y*hh; float tree=max(cov(far).r,cov(far2).r*.9); float op=smoothstep(.15,.6,rf.x/max(length(rf.xz),.01))*smoothstep(200.,1300.,p.x); tree=max(tree*(1.-sea),smoothstep(.13,-.01,rf.y)*.75*(1.-op)*(1.-sea))*(1.-.5*uSeason.y)*(1.-uChar); tree=smoothstep(.25,.7,tree+.35*(vn(far*.9)-.5)); // the forest upside down
  vec3 leafc=mix(vec3(.013,.022,.008),mix(vec3(.060,.088,.026),vec3(.22,.105,.022),uSeason.x),vn(far*1.3+rf.y*9.))*(uSunC*(.10+.30*through(vec3(far.x,uWater+8.,far.y)))+uSkyH*.8); sk=mix(sk,leafc*mix(1.,.55,cm.r),tree);
  float fr=.045+.955*pow(1.-max(dot(n,v),0.),4.); float a=1.-exp(-max(dep,0.)*2.4); vec3 c=mix(body,sk,fr); c+=uSunC*pow(max(dot(n,normalize(v+uSun)),0.),420.)*7.*through(vW)*shadow(vW);
  c*=mix(vec3(1.),vec3(.93,.97,1.),fr); float al=clamp(max(a,fr),0.,1.);
  // the front of the wave, and what it is carrying
  if(foam>.01){ float fm=fb(vec2(p.x*.9+t*6.,p.y*.55))*.6+vn(vec2(p.x*3.1+t*9.,p.y*2.3))*.4; float fk=smoothstep(.95-foam*.75,1.05-foam*.35,fm+.12); c=mix(c,lit(mix(vec3(.30,.25,.19),vec3(.62,.58,.50),fm),n,vW,1.,20.,.05,.4),fk); al=max(al,fk); }
  { float surf=sea*(1.-smoothstep(.2,1.4,dep))*smoothstep(.45,.75,sin(dep*5.-t*.9+2.*vn(p*.06))*.5+.5*vn(p*.8+t*.2)); c=mix(c,(uSunC*.5+uSkyH)*.55,surf*.8); al=max(al,surf); }
  // floating fern: little paired leaves, shut behind whatever swam through
  float mk=cm.g+.26*(vn(p*1.9)-.5)+.10*(vn(p*7.)-.5)-part*.9; mk=smoothstep(.44,.50,mk)*smoothstep(.03,.10,dep)*(1.-uChar)*(1.-.7*uSeason.y); if(mk>.01){ vec2 uv=p*.95; vec4 T=texture(uLeaf,(vec2(1.,3.)+clamp(fract(uv),.008,.992))*.25); float l=mk*smoothstep(.3,.6,T.a+.15*(1.-fade)); vec3 g=T.rgb*mix(.50,.85,vn(p*.7))*mix(vec3(1.),vec3(1.25,1.02,.55),smoothstep(.55,.8,vn(p*.33+8.))); vec3 m=lit(g,normalize(vec3((T.g-.4)*.5,1.,(T.r-.3)*.5)),vW+vec3(0,.012,0),.9,40.,.14,.2); c=mix(c,m,l); al=max(al,l); }
  // fallen leaves ride on it
  vec2 lg=p*1.3+vec2(-t*.05,0.); vec2 li=floor(lg); float lh=h21(li+17.); if(lh>.80-.35*uSeason.x&&cm.r>.25&&uChar<.5){ vec2 o=fract(lg)-.5-.25*(h22(li)-.5); float an=lh*60.; o=mat2(cos(an),-sin(an),sin(an),cos(an))*o; float lf=smoothstep(.0,-.02,length(o*vec2(1.,2.6))-.10*fract(lh*33.)-.05)*fade; c=mix(c,lit(mix(vec3(.24,.085,.022),vec3(.34,.22,.05),fract(lh*91.)),vec3(0,1,0),vW,1.,30.,.1,.1),lf); al=max(al,lf); }
  O=vec4(film(air(c,vW)),al*smoothstep(-.02,.03,dep)); }`];

export const PRINT = [COMMON + `layout(location=0) in vec2 aQ; layout(location=1) in vec4 aI; layout(location=2) in vec4 aJ; uniform mat4 uVP; out vec2 vQ; out vec4 vJ; out vec3 vW; out float vA;
void main(){ float L=aJ.x,s=sin(aI.w),c=cos(aI.w); vec2 q=aQ*L*vec2(1.0,.86); vec3 w=vec3(c*q.x+s*q.y,0.,-s*q.x+c*q.y)+aI.xyz; w.y=aI.y+.012; vW=w; vQ=aQ; vJ=aJ; vA=aI.w; vec4 g=uVP*vec4(w,1.); g.z-=.0012*g.w; gl_Position=g; }`,
COMMON + LIGHT + `in vec2 vQ; in vec4 vJ; in vec3 vW; in float vA;
float cap(vec2 p,vec2 a,vec2 b,float r,float s){ vec2 q=p-a,d=b-a; float t=clamp(dot(q,d)/dot(d,d),0.,1.); return length(q-d*t)-mix(r,s,t); }
float foot(vec2 p){ if(vJ.z>2.5) return abs(p.y)-.62; if(vJ.z>1.5) return length(p*vec2(.9,1.1))-.46; float d=cap(p,vec2(-.5,0.),vec2(-.1,0.),.15,.19); d=min(d,cap(p,vec2(-.2,0.),vec2(.72,0.),.10,.045)); d=min(d,cap(p,vec2(-.25,.06),vec2(.46,.42),.095,.04)); d=min(d,cap(p,vec2(-.25,-.06),vec2(.52,-.40),.095,.04)); return min(d,cap(p,vec2(-.3,.1),vec2(.12,.62),.09,.04)); }
void main(){ tide(vW.xz); float e=.03; float d=foot(vQ); if(d>.22) discard; float pr=smoothstep(.045,-.075,d),rim=exp(-pow((d-.075)/.05,2.)); float ends=vJ.z>2.5?smoothstep(1.,.5,abs(vQ.x)):1.; vec3 c2=vec3(.030,.022,.016); O=vec4(film(air(c2*(uSkyH+.2),vW)),clamp((pr*.45+rim*.10)*vJ.y*ends,0.,.7)*smoothstep(-.02,.06,vW.y-uWater)); }`];

export const PUFF = [COMMON + `layout(location=0) in vec4 aI; layout(location=1) in vec4 aC; uniform mat4 uVP; uniform float uPx; out vec4 vC; out vec3 vW;
void main(){ vW=aI.xyz; vC=aC; gl_Position=uVP*vec4(aI.xyz,1.); gl_PointSize=min(uPx*aI.w/gl_Position.w,420.); }`,
COMMON + LIGHT + `in vec4 vC; in vec3 vW; void main(){ tide(vW.xz); vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); if(r>1.) discard; if(vC.a<0.){ float a=pow(1.-r,2.)*-vC.a; O=vec4(film(vC.rgb*3.),a); return; } float a=pow(1.-r,1.6)*vC.a; O=vec4(film(air(vC.rgb*(uSunC*.45*through(vW)+uSkyH*.6*(1.-.6*roof(vW))),vW)),a); }`];

// Sunbeams. A grid of them stands round you; each one is lit if the roof is open where it starts.
export const SHAFT = [COMMON + `uniform mat4 uVP; uniform float uSide; out vec3 vQ; out vec3 vW; flat out float vI;
void main(){ tide(uEye.xz); int id=gl_InstanceID,N=int(uSide); float cell=3.1; vec2 g=floor(uEye.xz/cell)+vec2(id%N,id/N)-.5*uSide; vec2 r=h22(g+.5); vec2 foot=(g+r)*cell; float gy=cv(foot).z; vec2 o=foot+uSun.xz/max(uSun.y,.26)*(RT-1.5); float c=cov(o).r, f=fleck(o,c)*smoothstep(.45,.9,cov(foot).r); float d=distance(foot,uEye.xz); f*=smoothstep(cell*uSide*.5,cell*uSide*.32,d)*smoothstep(1.5,5.,d); vI=f*(.5+.9*r.x);
  if(f<.03){ gl_Position=vec4(2.,2.,2.,1.); return; } vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1); float y=mix(uUnder>.5?uWater-5.:gy-.5,uUnder>.5?uWater:gy+RT-1.,q.y),tp=gy+RT; vec3 w=vec3(o.x-uSun.x/max(uSun.y,.26)*(tp-y),y,o.y-uSun.z/max(uSun.y,.26)*(tp-y)); vec3 s=normalize(cross(uSun,uEye-w)); float wd=.35+.75*r.y; w+=s*(q.x-.5)*wd*2.; vW=w; vQ=vec3(q.x*2.-1.,y-gy,r.x*40.); gl_Position=uVP*vec4(w,1.); }`,
COMMON + LIGHT + `in vec3 vQ; in vec3 vW; flat in float vI; void main(){ tide(vW.xz); float a=pow(1.-vQ.x*vQ.x,2.)*vI; float dust=.65+.5*vn(vec2(vQ.x*1.3+vQ.z,vQ.y*.35-uTime*.06)); if(uUnder>.5){ float dd=uWater-vW.y; O=vec4(film(vec3(1.,.82,.44)*uSunC*.35)*a*dust*exp(-dd*.55)*.34*exp(-length(vW-uEye)*.10),0.); return; } a*=smoothstep(11.8,8.,vQ.y)*smoothstep(-.1,1.2,vQ.y)*exp(-length(vW-uEye)*.035); O=vec4(film(uSunC*vec3(1.,.97,.80)*.42)*a*dust*.20,0.); }`];

// What falls: 0 rain, 1 beads of glass, 2 ash. Streaks that hang around the eye.
export const RAIN = [COMMON + `uniform mat4 uVP; uniform float uBox,uKind; out float vA,vE; float h(float n){ return fract(sin(n*12.9898)*43758.5453); }
void main(){ tide(uEye.xz); int q=gl_VertexID/2; float id=float(q),e=float(gl_VertexID%2); vec3 r=vec3(h(id),h(id+.37),h(id+.71)); vec3 b=vec3(uBox,uBox*.8,uBox); float sp=uKind<.5?9.:(uKind<1.5?16.:.7), ln=uKind<.5?.030:(uKind<1.5?.016:.0035); vec3 off=uKind>1.5?vec3(sin(uTime*.5+id),0.,cos(uTime*.4+id*1.7))*.3+vec3(uTime*.35,0.,0.):vec3(0); vec3 w=mod(r*b+off-vec3(uEye.x,uEye.y+uTime*sp*(.85+.3*r.y),uEye.z),b)-b*.5+uEye; w+=vec3(.06,1.,.03)*e*ln*uBox; vE=e; vA=((1.-e)*.5+.15)*(1.-.45*cov(w.xz).r)*step(uWater,w.y); gl_Position=uVP*vec4(w,1.); }`,
COMMON + `in float vA,vE; uniform float uKind,uMuch; out vec4 O; void main(){ vec3 c=uKind>.5&&uKind<1.5?vec3(1.,.72,.40)*(.25+uGlow*1.2)+uSkyH*.6:(uSkyH*.9+uSunC*.05)*uExposure; if(uKind>1.5) c=vec3(.5,.47,.44)*(uSkyH*2.+.05)*uExposure; O=vec4(pow(c/(c+.6),vec3(1./2.2)),vA*(uKind>.5?.75:.42)*uMuch); }`];

// The ground cut open: soil in layers on a plane through the den, and a strip of the day on top.
// uLayer: what fell from the sky, lying on the old surface. The burrow at Tanis was dug down through it.
export const SOIL = [COMMON + `uniform mat4 uInv; out vec3 vD; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.; vec4 a=uInv*vec4(p,1.,1.); vD=a.xyz/a.w-uEye; gl_Position=vec4(p,.99999,1.); }`,
COMMON + LIGHT + `in vec3 vD; uniform float uLayer; void main(){ vec3 d=normalize(vD); float t=(.28-uEye.z)/min(d.z,-.02); vec3 w=uEye+d*t; vec2 p=w.xy; float old=1.36+.035*sin(p.x*3.1)+.02*fb(p.xx*4.), top=old+.05+uLayer*.10; float dp=top-p.y;
  float a=fb(p*vec2(1.6,3.4)),b=fb(p*vec2(7.,11.)+4.),c=vn(p*55.); vec3 e=mix(vec3(.052,.044,.034),vec3(.036,.031,.025),smoothstep(.05,1.6,dp)); e=mix(e,vec3(.088,.074,.052),smoothstep(.55,.66,fract(p.y*1.3+.25*a))*.6); e=mix(e,vec3(.024,.020,.018),smoothstep(.80,.88,vn(vec2(p.y*5.+.5*a,3.)))*.7); e*=.62+.5*b+.22*c;
  float rt=abs(fract(p.x*1.7+.10*sin(p.y*9.)+.3*a)-.5); e=mix(e,vec3(.130,.092,.056),smoothstep(.016,.004,rt)*smoothstep(.75,.05,dp)*.8);
  if(uLayer>.01&&p.y>old){ float f=(p.y-old)/max(top-old,.01); vec2 q=p*62.,i=floor(q); float r=h21(i); vec2 g=fract(q)-.5-.3*(h22(i)-.5); float bead=smoothstep(.34*(.5+r),.18*(.5+r),length(g))*step(.35,r); vec3 k=mix(vec3(.150,.132,.105)*(.7+.5*c),vec3(.33,.27,.15)*(.5+1.1*smoothstep(.2,.0,length(g+vec2(.10,-.12)))),bead*(1.-.5*f)); k=mix(k,vec3(.30,.215,.165)*(.8+.3*c),smoothstep(.72,.80,f)*(1.-smoothstep(.93,.99,f))); e=mix(e,k,smoothstep(.0,.06,f)*min(1.,uLayer*1.5)); }
  vec3 sk=mix(uSkyH,uSkyZ,smoothstep(0.,1.,-dp*1.1))*1.05; float g=(fb(vec2(p.x*9.,1.))*.16+.10*pow(abs(sin(p.x*23.+3.*a)),6.))*(1.-uLayer); vec3 up=mix(sk,mix(vec3(.05,.07,.02),vec3(.12,.085,.035),uSeason.x)*(.35+uSkyH),step(-dp,g)); O=vec4(film(dp>0.?e*(.75+.5*uSkyH.b):up),1.); }`];

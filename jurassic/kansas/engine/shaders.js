// All the GLSL. One block carries the light, the air and the water, so anything
// drawn with it can be seen from either side of the surface.
//
// The trick: every pixel works out how much of its line of sight lies in water
// and how much in air, and fades through each separately. Nothing needs to know
// whether the camera is wet.
import { SEA_GLSL } from './sea.js';

const HEAD = `#version 300 es
precision highp float; precision highp int;
uniform vec3 uEye,uSun,uSunC,uSkyZ,uSkyH; uniform float uTime,uExposure,uClear,uHaze,uNight;
`;
const LIGHT = SEA_GLSL + `
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y); }
float fb(vec2 p){ return vn(p)*.53+vn(p*2.03+7.1)*.27+vn(p*4.1-3.7)*.13+vn(p*8.3+1.9)*.07; }
float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float vn3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+1.),f.x),f.y),f.z); }
vec3 sky(vec3 d){ float t=max(d.y,0.); vec3 c=mix(uSkyH,uSkyZ,1.-exp(-t*3.4)); float s=max(dot(d,uSun),0.); return c+uSunC*(pow(s,6.)*.05+pow(s,60.)*.12); }
// ---- water. Red goes first; what is left is the milky green of a chalk sea.
const vec3 EAT=vec3(.130,.038,.031);
vec3 sunDown(float y){ return uSunC*exp(EAT*min(y,0.)*.72); }
vec3 refrSun(){ return normalize(vec3(uSun.x*.75,max(uSun.y,.25)+.35,uSun.z*.75)); }
/** Light scattered toward the eye along d, starting y below the surface, over a path l. */
vec3 glowAt(float y,vec3 d,float l){ float ym=min(y+d.y*min(l,22.)*.55,0.); float g=exp(ym*.035), up=d.y*.5+.5;
  vec3 c=mix(vec3(.005,.036,.072),vec3(.032,.250,.300),g)*(.11+.89*g); c*=.55+.85*up*up+.30*up; float s=max(dot(d,refrSun()),0.);
  return c*(.25+.75*uNight)*(uSkyZ.b*.6+uSunC.g*.42)+uSunC*vec3(.35,.75,.62)*(pow(s,7.)*.16+pow(s,40.)*.14)*g*g; }
float caust(vec2 p,float t){ vec2 q=p*.42; float a=vn(q+vec2(t*.42,-t*.27)+1.7*vn(q*1.3-t*.22)),b=vn(q*1.63+vec2(-t*.35,t*.30)+1.3*vn(q*.9+t*.2)); return pow(1.-abs(a+b-1.),7.)*2.4; }
/** Surface light on something at w facing n. gloss and spec as usual; wrap lets light round the edge. */
vec3 lit(vec3 alb,vec3 n,vec3 w,float ao,float gloss,float spec,float wrap){
  vec3 v=normalize(uEye-w); float wl=swell(w.xz)*step(abs(w.y),2.); 
  if(w.y>wl){ float nl=dot(n,uSun),d=clamp((nl+wrap)/(1.+wrap),0.,1.),nv=max(dot(n,v),0.); vec3 h=normalize(v+uSun); vec3 amb=mix(vec3(.10,.22,.26)*uSkyH,uSkyZ*.72+uSkyH*.5,n.y*.5+.5)*ao;
    return alb*(uSunC*d+amb)+uSunC*spec*pow(max(dot(n,h),0.),gloss)*(gloss+8.)*.04*max(nl,0.)+sky(reflect(-v,n))*spec*(.04+.6*pow(1.-nv,5.))*ao; }
  float y=w.y-wl; vec3 L=refrSun(),S=sunDown(y); float nl=clamp((dot(n,L)+.25+wrap)/(1.25+wrap),0.,1.), near=exp(y*.045); float c=caust(w.xz-L.xz/L.y*w.y,uTime);
  vec3 dir=S*nl*(.62+near*1.15*c*max(n.y*.8+.3,0.)); vec3 amb=(glowAt(y,vec3(0.,1.,0.),14.)*1.75*(n.y*.5+.5)+glowAt(y,n,14.)*.9+vec3(.004,.016,.022))*ao; vec3 h=normalize(v+L);
  return alb*(dir+amb*1.15)+S*spec*pow(max(dot(n,h),0.),gloss*.6)*(gloss*.6+8.)*.022*max(nl,0.)*(.6+c); }
vec3 bump(vec3 n,vec3 w,float h){ vec3 dx=dFdx(w),dy=dFdy(w); vec3 r1=cross(dy,n),r2=cross(n,dx); float det=dot(dx,r1); vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2); return normalize(abs(det)*n-g); }
vec3 hazed(vec3 c,vec3 d,float l,float y0){ float o=uHaze*l*exp(-max(y0,0.)*.0016); vec3 f=mix(uSkyH,uSkyZ,.10)+uSunC*pow(max(dot(d,uSun),0.),6.)*.10; return mix(c,f,1.-exp(-o)); }
/** Carry colour c from w to the eye through whatever lies between. */
vec3 carry(vec3 c,vec3 w){ vec3 d=w-uEye; float l=length(d); d/=max(l,1e-4); float wet=0.,dry=0.,y0=uEye.y; bool we=uEye.y<0.,ww=w.y<0.;
  if(we&&ww) wet=l; else if(!we&&!ww) dry=l; else { float t=clamp(uEye.y/(uEye.y-w.y),0.,1.)*l; if(we) wet=t; else { dry=t; y0=0.; wet=l-t; } }
  if(ww||we){ float yy=we?uEye.y:0.; vec3 k=EAT*uClear; vec3 g=glowAt(yy,d,wet); c=c*exp(-k*wet)+g*(1.-exp(-wet*.046*uClear)); }
  if(dry>0.) c=hazed(c,d,dry,max(uEye.y,0.)); return c; }
vec3 film(vec3 c){ c*=uExposure; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.),vec3(1./2.2)); }
out vec4 O;
`;

export const SKY = [HEAD + `uniform mat4 uInv; out vec3 vD; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.; vec4 a=uInv*vec4(p,1.,1.); vD=a.xyz/a.w-uEye; gl_Position=vec4(p,1.,1.); }`,
HEAD + LIGHT + `in vec3 vD; void main(){ vec3 d=normalize(vD); vec3 c;
  if(uEye.y<0.){ float l=d.y>.001?min(-uEye.y/d.y,400.):400.; c=glowAt(uEye.y,d,l); }
  else { float s=max(dot(d,uSun),0.); c=sky(d); if(d.y>.015){ vec2 q=d.xz/(d.y+.10)*.9+vec2(uTime*.0016,0.); float a=fb(q*vec2(.7,1.9)+3.),b=fb(q*vec2(2.1,5.)-a); c=mix(c,uSkyH*1.18+uSunC*(.10+.4*pow(s,9.)),smoothstep(.56,.92,a*.62+b*.45)*smoothstep(.015,.22,d.y)*.55); }
    c+=uSunC*smoothstep(.99945,.99985,s)*4.;
    if(d.y<0.){ float l=uEye.y/max(-d.y,1e-4); vec3 deep=glowAt(0.,vec3(d.x,-abs(d.y),d.z),60.); c=hazed(deep,d,l,uEye.y); } }
  O=vec4(film(c),1.); }`];

// The surface. A polar grid that follows the camera; seen from above it is mostly
// reflection, and from below a bright window with a mirror all round it.
export const SURF = [HEAD + SEA_GLSL + `layout(location=0) in vec2 aP; uniform mat4 uVP; out vec3 vW; out float vR;
void main(){ float r=aP.x; vec2 p=uEye.xz+vec2(cos(aP.y),sin(aP.y))*r; float f=1./(1.+pow(r/340.,2.)); vW=vec3(p.x,swell(p)*f,p.y); vR=r; gl_Position=uVP*vec4(vW,1.); }`,
HEAD + LIGHT + `in vec3 vW; in float vR; uniform vec4 uRip[10]; uniform vec4 uShade;
void main(){ vec2 p=vW.xz; float t=uTime,f=1./(1.+pow(vR/340.,2.)); vec2 pa=dFdx(p),pb=dFdy(p); vec2 g=(uEye.y>=0.?slopeF(p,pa,pb):slope(p))*f; float near=exp(-vR*.012),mid=exp(-vR*.0035);
  float e=.16; vec2 q=p*.55; float fp=.55*(length(pa)+length(pb)); vec3 oc=1.-smoothstep(vec3(.35),vec3(1.2),fp*vec3(1.1,2.7,6.3)); if(uEye.y<0.) oc=vec3(1.);
  #define N(o) (oc.x*vn((q+(o))*1.1+vec2(t*.42,t*.2))+.5*oc.y*vn((q+(o))*2.7-vec2(t*.5,-t*.3))+.28*oc.z*vn((q+(o))*6.3+vec2(-t*.6,t*.7)))
  float h0=N(vec2(0.)); g+=vec2(N(vec2(e,0.))-h0,N(vec2(0.,e))-h0)/e*.105*mix(.30,1.,near); float foam=0.;
  for(int i=0;i<10;i++){ vec4 r=uRip[i]; if(r.w<=0.) continue; vec2 o=p-r.xy; float l=length(o); float w=exp(-pow((l-r.z)*1.6/(1.+r.z*.12),2.))*r.w; g+=o/max(l,.01)*cos((l-r.z)*5.)*w*.5; foam+=r.w*smoothstep(r.z*.9+.3,r.z*.25,l)*smoothstep(.35,.75,vn(p*2.6+t*.3)+.3*r.w); }
  vec3 n=normalize(vec3(-g.x,1.,-g.y)),v=uEye-vW; float d=length(v); v/=d; 
  if(uEye.y>=0.){
    float nv=max(dot(n,v),.02),fr=.022+.978*pow(1.-nv,5.); fr=min(fr,mix(.62,.96,mid)); vec3 r=reflect(-v,n); r.y=abs(r.y)+.015; vec3 c=sky(normalize(r)); vec3 h=normalize(v+uSun);
    float gl=pow(max(dot(n,h),0.),mix(90.,520.,near))*mix(1.4,9.,near); float crest=smoothstep(.25,.95,vW.y+.25*h0);
    vec3 body=glowAt(0.,vec3(-v.x,-.35,-v.z),30.)*1.5*crest; float a=clamp(fr+crest*.16*mid,0.,1.); c=mix(body,c,clamp(fr/max(a,.01),0.,1.)); c+=uSunC*gl;
    float wc=smoothstep(.80,1.05,vW.y*.55+vn(p*.35+t*.12)*.62+vn(p*2.1)*.18)*mid; foam=max(foam,wc*.55); float sh=uShade.w*smoothstep(uShade.z,uShade.z*.2,distance(p,uShade.xy)); 
    vec3 fc=(uSunC*.62+uSkyH*.55)*(.75+.3*vn(p*9.)); c=mix(c,fc,clamp(foam,0.,.9)); a=max(a+clamp(gl,0.,1.),clamp(foam,0.,.92)); c=mix(c,c*.25,sh*.7); a=max(a,sh*.5);
    c=hazed(c,-v,d,uEye.y); a=mix(1.,a,exp(-d*uHaze*.8)); O=vec4(film(c),clamp(a,0.,1.)); }
  else {
    vec3 i=-v; float ci=dot(i,n); vec3 tr=refract(i,-n,1.333); float k; vec3 c; float y=uEye.y;
    if(dot(tr,tr)>.01){ float ct=max(dot(tr,n),0.); float rs=(1.333*ci-ct)/(1.333*ci+ct); k=1.-clamp(rs*rs,0.,1.); tr.y=max(tr.y,.03); tr=normalize(tr); c=sky(tr)*1.05+uSunC*smoothstep(.990,.9995,dot(tr,uSun))*3.; c=mix(c,uSkyH*1.1+uSunC*.18,smoothstep(.55,.85,fb(tr.xz/(tr.y+.12)*.9))*.5); } else k=0.;
    vec3 rf=reflect(i,n); rf.y=-abs(rf.y)-.02; vec3 m=glowAt(-1.,normalize(rf),40.)*1.25+vec3(.01,.05,.055)*uSunC.g; c=mix(m,c,k)+uSunC*vec3(.5,.9,.85)*caust(p*.8,t)*.05; c=mix(c,(uSunC*.5+uSkyH*.6)*.8,clamp(foam,0.,.8));
    c=c*exp(-EAT*uClear*d)+glowAt(y,i,d)*(1.-exp(-d*.046*uClear)); O=vec4(film(c),mix(1.,.90,k)); } }`];

export const BED = [HEAD + SEA_GLSL + `layout(location=0) in vec2 aP; uniform mat4 uVP; out vec3 vW; void main(){ vec2 p=uEye.xz+vec2(cos(aP.y),sin(aP.y))*aP.x; vW=vec3(p.x,bed(p),p.y); gl_Position=uVP*vec4(vW,1.); }`,
HEAD + LIGHT + `in vec3 vW; void main(){ vec2 p=vW.xz; float e=.5,b=bed(p); vec3 n=normalize(vec3(b-bed(p+vec2(e,0.)),e,b-bed(p+vec2(0.,e)))); float a=fb(p*.11),c=fb(p*.9+4.),d=fb(p*5.3);
  vec3 g=mix(vec3(.40,.385,.325),vec3(.235,.235,.205),smoothstep(.35,.7,a)); g*=.80+.4*c; g=mix(g,vec3(.11,.115,.10),smoothstep(.62,.86,d*.5+c*.5)*.5); n=bump(n,vW,(c*.10+d*.03)*exp(-length(uEye-vW)*.03)); O=vec4(film(carry(lit(g,n,vW,.95,8.,.02,.2),vW)),1.); }`];

export const BEAST = [HEAD + `
layout(location=0) in vec3 aP; layout(location=1) in vec4 aNm; layout(location=2) in uvec4 aB; layout(location=3) in vec4 aW; layout(location=4) in vec4 aC;
uniform mat4 uVP; uniform vec4 uB[96]; uniform float uR; out vec3 vW,vN,vO; out vec4 vC; flat out int vM;
void main(){ vec3 p=aP*uR; vec4 r0=vec4(0),r1=vec4(0),r2=vec4(0); for(int i=0;i<4;i++){ int b=int(aB[i])*3; r0+=uB[b]*aW[i]; r1+=uB[b+1]*aW[i]; r2+=uB[b+2]*aW[i]; }
  vec4 q=vec4(p,1.); vW=vec3(dot(r0,q),dot(r1,q),dot(r2,q)); vN=vec3(dot(r0.xyz,aNm.xyz),dot(r1.xyz,aNm.xyz),dot(r2.xyz,aNm.xyz)); vO=p; vC=aC; vM=int(round(aNm.w*127.)); gl_Position=uVP*vec4(vW,1.); }`,
HEAD + LIGHT + `in vec3 vW,vN,vO; in vec4 vC; flat in int vM; uniform vec4 uTint; uniform float uGrain,uHurt;
void main(){ vec3 n=normalize(vN),w=vW,v=normalize(uEye-w); vec3 alb=pow(vC.rgb,vec3(2.2)); alb=mix(alb,uTint.rgb*dot(alb,vec3(.4,.4,.2))*2.2,uTint.a); float ao=vC.a,dist=length(uEye-w),near=exp(-dist*.10); vec3 c;
  if(vM==2){ c=lit(alb,n,w,1.,220.,1.1,0.)+alb*.06; O=vec4(film(carry(c,w)),1.); return; }
  if(vM==6){ // wing membrane: lit from behind as well as in front, ribbed with stiffening fibres
    bool und=dot(n,v)<0.; if(und){ n=-n; alb=mix(alb,vec3(.50,.40,.28)*(.55+1.3*alb.r/.07*.35),.85); } float r=sin((vO.x*.45+abs(vO.z))*260.)*.5+.5; r=mix(.5,r,exp(-dist*.16)); float ve=smoothstep(.60,.75,vn(vO.xz*17.+4.*vn(vO.xz*6.))); alb*=.90+.16*r; c=lit(alb,n,w,ao,18.,.06,.25); float bk=max(-dot(n,uSun),0.)*.8+.2*pow(max(dot(-v,uSun),0.),4.); c+=alb*vec3(1.35,.80,.50)*uSunC*bk*(.72-.10*ve)*step(0.,w.y); O=vec4(film(carry(c,w)),1.); return; }
  if(vM==5){ float s=vn3(vec3(vO.x*60.,vO.y*170.,vO.z*170.)); alb*=.74+.5*s; n=bump(n,w,s*.003*near); c=lit(alb,n,w,ao,10.,.05,.3)+alb*pow(1.-max(dot(n,v),0.),2.5)*uSkyH*.45*step(0.,w.y); O=vec4(film(carry(c,w)),1.); return; }
  float gl=26.,sp=.10;
  if(vM==0){ float k=uGrain; vec3 q=vO*k; float s=vn3(q)*.6+vn3(q*2.1+5.)*.4,wr=vn3(vec3(vO.x*1.6,vO.y*5.,vO.z*5.)*k*.03); alb*=mix(1.,.80+.38*s,near*.9); alb*=.90+.2*wr; n=bump(n,w,s*.05/k*near*2.); gl=34.; sp=.16; }
  if(vM==7){ float s=vn3(vO*vec3(50.,90.,90.)); alb*=.8+.4*s; gl=60.; sp=.45; }
  if(vM==1){ float s=vn3(vec3(vO.x*30.,vO.y*80.,vO.z*30.)); alb*=.75+.45*s; }
  if(vM==3){ gl=50.; sp=.3; } if(vM==4){ gl=40.; sp=.4; }
  c=lit(alb,n,w,ao,gl,sp,.15); c=mix(c,c*vec3(1.5,.45,.4),uHurt); if(w.y<0.) c+=glowAt(w.y,-v,12.)*pow(1.-max(dot(n,v),0.),3.)*.55*ao;
  O=vec4(film(carry(c,w)),1.); }`];

// Everything small: fish, shells, birds, logs. Instance: position + size, yaw/pitch/roll + beat, kind + tint.
export const FRY = [HEAD + `
layout(location=0) in vec3 aP; layout(location=1) in vec4 aNm; layout(location=4) in vec4 aC; layout(location=5) in vec4 aI; layout(location=6) in vec4 aJ; layout(location=7) in vec2 aK;
uniform mat4 uVP; uniform float uR; out vec3 vW,vN,vO; out vec4 vC; flat out int vM;
void main(){ vec3 p=aP*uR,n=aNm.xyz; float b=aJ.w;
  if(aK.x<1.5){ if(aK.x>.5){ float q=clamp(.25-p.x,0.,1.); p.z+=sin(b+p.x*5.5)*q*q*.42; n.x+=cos(b+p.x*5.5)*q*.5*n.z; } }
  else if(aK.x<2.5){ float a=abs(p.z),f=sin(b)*.95*aK.y,l=sin(b-.9)*.55*aK.y; p.y+=a*f*.8+max(a-.35,0.)*l*.8; p.z*=1.-.18*abs(f)*a; n=normalize(vec3(n.x,n.y,n.z-sign(p.z)*f*.6*n.y)); }
  else { float q=clamp(.3-p.x,0.,1.); p.y*=1.+.18*sin(b)*q; p.z*=1.+.18*sin(b)*q; }
  float cy=cos(aJ.x),sy=sin(aJ.x),cp=cos(aJ.y),sp=sin(aJ.y),cr=cos(aJ.z),sr=sin(aJ.z); vec3 F=vec3(cy*cp,sp,-sy*cp),R=vec3(sy,0.,cy),U=cross(R,F); vec3 R2=R*cr-U*sr; U=U*cr+R*sr;
  vW=aI.xyz+(F*p.x+U*p.y+R2*p.z)*aI.w; vN=F*n.x+U*n.y+R2*n.z; vO=p; vC=aC; vM=int(round(aNm.w*127.)); gl_Position=uVP*vec4(vW,1.); }`,
HEAD + LIGHT + `in vec3 vW,vN,vO; in vec4 vC; flat in int vM; void main(){ vec3 n=normalize(vN),w=vW,v=normalize(uEye-w); if(dot(n,v)<-.2) n=-n; vec3 alb=pow(vC.rgb,vec3(2.2)); float gl=12.,sp=.05,ao=vC.a;
  if(vM==2){ gl=200.; sp=1.; } if(vM==7){ gl=46.; sp=.55; alb*=.85+.3*vn3(vO*vec3(60.,110.,110.)); } if(vM==0) alb*=.85+.3*vn3(vO*40.);
  vec3 c=lit(alb,n,w,ao,gl,sp,.2); if(w.y<0.) c+=glowAt(w.y,-v,12.)*pow(1.-max(dot(n,v),0.),3.)*.5*ao; O=vec4(film(carry(c,w)),1.); }`];

// Sunbeams: tall quads leaning with the sun, turned to face the eye, added on.
export const RAYS = [HEAD + `layout(location=0) in vec2 aQ; layout(location=1) in vec4 aI; uniform mat4 uVP; out vec2 vQ; out float vA; out vec3 vW;
void main(){ float B=46.; vec2 c=fract(aI.xy-uEye.xz/B+vec2(uTime*.0011,0.))*B-B*.5+uEye.xz; vec3 L=normalize(vec3(uSun.x*.75,max(uSun.y,.25)+.35,uSun.z*.75)); float len=34.; vec3 a=vec3(c.x,0.,c.y)-L*(aQ.y*len)+vec3(0.,.1,0.); vec3 s=normalize(cross(L,uEye-a)); vW=a+s*aQ.x*(.25+1.1*aI.z*aI.z); vQ=aQ;
  float d=distance(uEye.xz,c); vA=(.35+.65*sin(uTime*(.25+aI.w*.4)+aI.w*40.))*smoothstep(B*.5,B*.3,d)*smoothstep(1.,5.,length(uEye-a)); gl_Position=uVP*vec4(vW,1.); }`,
HEAD + LIGHT + `in vec2 vQ; in float vA; in vec3 vW; void main(){ if(vW.y>0.) discard; float e=1.-vQ.x*vQ.x; float a=max(vA,0.)*e*e*(1.-vQ.y)*smoothstep(0.,.06,vQ.y)*(.55+.6*vn(vec2(vQ.x*2.+vA*3.,uTime*.3))); float l=length(uEye-vW); O=vec4(vec3(.060,.110,.098)*exp(vW.y*.03)*a*exp(-l*.03)*uSunC.g*.5,0.); }`];

// Drifting specks: the faecal pellets and coccoliths that the chalk is made of.
export const SNOW = [HEAD + `layout(location=0) in vec4 aI; uniform mat4 uVP; uniform float uPx; out float vA; void main(){ float B=22.; vec3 q=aI.xyz+vec3(uTime*.006*(aI.w-.5),-uTime*.005*(.4+aI.w),uTime*.004); vec3 p=(fract(q-uEye/B)-.5)*B+uEye; float d=length(p-uEye); vA=smoothstep(B*.5,B*.25,d)*smoothstep(.3,1.4,d)*(p.y<-.15?1.:0.); gl_Position=uVP*vec4(p,1.); gl_PointSize=clamp(uPx*(.006+.016*aI.w*aI.w)/gl_Position.w,1.,9.); }`,
HEAD + LIGHT + `in float vA; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); if(r>1.||vA<.01) discard; O=vec4(film(glowAt(uEye.y,vec3(0.,.6,0.),14.)*2.2+sunDown(uEye.y)*.22),(1.-r)*vA*.55); }`];

// Puffs: spray, bubbles, blood, and the clouds (which are only very big puffs).
export const PUFF = [HEAD + `layout(location=0) in vec2 aQ; layout(location=1) in vec4 aI; layout(location=2) in vec4 aC; layout(location=3) in vec2 aT; uniform mat4 uVP; uniform vec3 uCR,uCU; out vec2 vQ; out vec4 vC; out vec3 vW; flat out vec2 vT;
void main(){ vW=aI.xyz+(uCR*aQ.x+uCU*aQ.y*(aT.x>2.5?.72:1.))*aI.w; vQ=aQ; vC=aC; vT=aT; gl_Position=uVP*vec4(vW,1.); }`,
HEAD + LIGHT + `in vec2 vQ; in vec4 vC; in vec3 vW; flat in vec2 vT; void main(){ float r=dot(vQ,vQ); if(r>1.) discard; vec3 c; float a;
  if(vT.x<.5){ c=vC.rgb*(vW.y>0.?uSunC*.55+uSkyH*.6:glowAt(vW.y,vec3(0.,1.,0.),14.)*2.+sunDown(vW.y)*.5); a=pow(1.-r,1.5)*vC.a; }
  else if(vT.x<1.5){ float e=smoothstep(.45,.95,r); float h=smoothstep(.16,.0,distance(vQ,vec2(-.35,.42))); c=(glowAt(vW.y,vec3(0.,1.,0.),14.)*2.+sunDown(vW.y)*.5)*(e*.9+.35)+h*sunDown(vW.y)*1.6; a=clamp(e*.75+h+.10,0.,1.)*vC.a*smoothstep(1.,.92,r); }
  else if(vT.x<2.5){ float q=vn(vQ*2.2+vT.y*17.)*.6+vn(vQ*5.+vT.y*9.)*.4; c=vC.rgb*(glowAt(vW.y,vec3(0.,1.,0.),14.)*1.4+sunDown(vW.y)*.6); a=(1.-r)*smoothstep(.25,.75,q+(1.-r)*.35)*vC.a; }
  else { vec2 q=vQ*1.3+vT.y*13.; float m=fb(q*1.5)*.75+fb(q*4.)*.25,d=(1.-r)*1.15+m*1.0-.78; a=smoothstep(.02,.42,d)*vC.a; vec3 n=normalize(vec3(vQ.x,vQ.y*.9+(m-.5)*1.1,.55)); float up=clamp(vQ.y*.5+.5+(m-.5)*.7,0.,1.); float s=pow(max(dot(normalize(vW-uEye),uSun),0.),5.); c=mix(uSkyZ*.55+uSkyH*.42,uSunC*.62+uSkyH*.62,smoothstep(.12,.85,up*vC.r+.12))+uSunC*s*.35*(1.-a*.6); }
  O=vec4(film(carry(c,vW)),a); }`];

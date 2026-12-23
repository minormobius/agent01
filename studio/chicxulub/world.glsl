#version 300 es
precision highp float;
precision highp sampler3D;
in vec2 screen;
out vec4 frag;
uniform vec3 origin,forward,right,vertical,up,north,east;
uniform float t,aspect,fov,alt,orbit,quality,shower;
uniform sampler2D planet,weather,grain;
uniform sampler3D volume;
const float R=6371., pi=3.14159265;
const vec3 amber=vec3(1.,.21,.019);
float sat(float a){return clamp(a,0.,1.);}
float sq(float a){return a*a;}
float hash(vec2 p){
 vec3 q=fract(p.xyx*.1031);
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float noise(vec3 p){return textureLod(volume,p/64.,0.).r;}
float fbm(vec3 p){
 return .46*noise(p)+.267*noise(2.13*p)+.15*noise(4.31*p)+.08*noise(8.76*p)+.043*noise(p*17.3);
}
vec2 uv(vec3 v){return vec2(atan(v.x,v.z)/(2.*pi)+.5,.5-asin(normalize(v).y)/pi);}
vec2 intersect(vec3 p, vec3 d, float radius){
 float b=dot(p,d),det=b*b-dot(p,p)+radius*radius;
 if(det<0.)return vec2(1e6,-1e6);
 return -b+vec2(-1.,1.)*sqrt(det);
}
vec3 stars(vec3 ray,float scale){
 vec2 p=uv(ray)*vec2(2,1)*scale;
 float h=hash(floor(p)),k=hash(floor(p)+3.14);
 vec2 r=fract(p)-.22-.56*vec2(k,fract(h*112.));
 return step(.87,h)*mix(vec3(.55,.74,1.),vec3(1.,.89,.72),k)*pow(h,25.)*(.55*exp(-dot(r,r)*135.)+.035*exp(-dot(r,r)*22.));
}
float cloud(vec2 p){
 vec2 w=p*vec2(6.,5.)+vec2(.41,.57);
 float a=texture(weather,w).r;
 float b=texture(weather,vec2(w.x-w.y,w.y+w.x)*1.46+.68).r;
 vec3 m=texture(grain,p*vec2(37.,37.)).rgb;
 return sat(a*.99+b*.34-.1+(m.r-.5)*.28+(m.g-.5)*.38);
}
vec3 lightColor(float x){
 return vec3(1.,.108,.009)*x+vec3(1.,.66,.135)*sq(x)*.17+vec3(.4,.65,1.)*pow(x,3.)*.009;
}
void main(){
 float vignette=1.-.23*dot(screen,screen);
 vec3 rd=normalize(forward+fov*.5*(right*screen.x*aspect+vertical*screen.y));
 vec3 viewUp=normalize(origin);
 vec2 sphere=intersect(origin,rd,R);
 bool ground=sphere.x<1e5&&sphere.x>0.;
 float hit=ground?sphere.x:100000.;
 float h=dot(rd,viewUp),horizon=sqrt(max(0.,1.-sq(R/(R+alt))));
 float dh=h+horizon;
 float age=max(0.,t);
 float jitter=hash(gl_FragCoord.xy);
 vec3 center=R*up;
 vec3 sun=normalize(up*.31+east*.9+north*.32);
 float rotation=age*7.2921e-5;
 sun.xz=mat2(cos(rotation),sin(rotation),-sin(rotation),cos(rotation))*sun.xz;
 float day=smoothstep(-.25,.22,dot(viewUp,sun));
 float spec=max(0.,dot(rd,sun));
 vec3 dir=normalize(up*1.73205+.707107*(north+east));
 vec3 rock=center+up*6.+dir*max(0.,-20.*t);
 float hot=exp(min(0.,(88.-length(rock)+R)/16.));
 float fire=exp(-age/104.)*smoothstep(-.1,.1,t);
 float surge=exp(-age*1.15)*step(0.,t);
 float radius=max(2.,8.+13.*pow(age,.57));
 float plume=min(radius*1.5,380.);
 vec3 source=t<0.?rock:center+up*min(plume*.22,70.);
 vec3 src=source-origin;
 float ds=length(src);
 float visible=step(ds,hit+plume*.1)*step(0.,dot(rd,src));
 float gap=length(cross(rd,src));
 float d0=length(origin-center);
 float illum=t<0.?hot*.35:fire+surge*2.;
 float wide=64.+radius*1.04;
 float flash=illum*exp(-max(0.,ds-1600.)*.001);
 vec3 space=vec3(.0006,.001,.003)+.16*stars(rd,690.)+.35*stars(rd,317.);
 space+=vec3(.001,.0018,.0035)*texture(grain,uv(rd)*4.).r;
 float atmos=sqrt(sq(R+alt)-sq(min(0.,h)*(R+alt)))-R;
 float air=exp(-max(atmos,0.)*.043);
 vec3 limb=mix(vec3(.03,.068,.13),vec3(.085,.36,1.24),day);
 vec3 col=space+limb*(air*1.22+.055*pow(air,.24))+day*vec3(.56,.86,1.)*pow(air,3.5);
 float skyFade=smoothstep(0.,90.,alt);
 vec3 sky=mix(vec3(.56,.72,.83),vec3(.055,.195,.38),sqrt(sat(h*1.65)));
 sky+=vec3(1.,.78,.45)*(.9*pow(spec,18.)+3.*pow(spec,350.)+10.*smoothstep(.99994,.99999,spec));
 sky=mix(space+.023*sky,sky,day);
 col=mix(sky,col,skyFade);
 vec3 surf=origin+rd*hit;
 float ring=17.*pow(age,.68);
 float ash=smoothstep(65.,590.,age);
 float wind=age*.018;
 if(ground){
  vec3 normal=normalize(surf);
  vec2 p=uv(normal);
  vec3 tex=texture(planet,p).rgb;
  float dist=length(surf-center);
  float lambert=sat(dot(normal,sun));
  float facing=sat(-dot(rd,normal));
  float sea=smoothstep(-.01,.035,tex.b-tex.r);
  vec3 m=texture(grain,p*52.).rgb;
  vec3 detail=texture(grain,p*141.).rgb;
  float fresnel=pow(1.-facing,3.);
  float glint=pow(sat(dot(reflect(rd,normal),sun)),32.);
  col=tex*tex*mix(vec3(.8,.89,.93),vec3(.39,.67,.94),sea)*(.21+lambert*1.92);
  col*=.59+m.x*.45+detail.y*.37;
  col+=sea*vec3(.66,.81,1.)*(.47*glint+.025*fresnel)*(.25+m.y);
  if(alt<1.){
   vec2 waves=vec2(dot(surf-origin,east),dot(surf-origin,north));
   vec3 w1=texture(grain,waves*.15+vec2(0.,t*.005)).rgb;
   vec3 w2=texture(grain,waves*.048-t*.001).rgb;
   vec3 bump=normalize(normal+(w1-.5)*.48+(w2-.5)*.22);
   vec3 ref=reflect(rd,bump);
   col=sea>.5?vec3(.004,.024,.031)+sky*pow(1.-sat(-dot(rd,bump)),5.)*.4+vec3(1.,.8,.6)*pow(sat(dot(ref,sun)),130.):col*(.18+1.4*w1.g);
   col+=sea*flash*amber*pow(sat(dot(ref,normalize(src))),50.)*3.;
  }
  float light=exp(-dist/wide);
  float crease=(m.x-.5)*6.+(detail.y-.5)*2.;
  float front=dist-ring+crease;
  col+=flash*light*amber*(.08+sea*max(0.,dot(reflect(rd,normal),normalize(source-surf)))*1.5)*(.2+m.g);
  col+=vec3(.075,.07,.056)*exp(-sq(front/(2.+ring*.023)))*fire;
  float crater=clamp(18.*pow(age,.31),.01,92.);
  if(dist<crater*1.1){
   float zone=dist/crater+.032*(m.x-.5);
   float melt=exp(-age/700.)*step(.01,age)*(1.-smoothstep(.9,.99,zone));
   col=mix(col,lightColor((m.x*.8+detail.y*.5)*2.)*.7,melt);
  }
  // Slant-path haze above the sea.
  float haze=orbit>.5?exp(-facing*9.):1.-exp(-.011*hit);
  col=mix(col,day*vec3(.14,.35,.61),haze*.85);
 }
 vec2 cHit=intersect(origin,rd,R+6.);
 float cd=alt>6.?cHit.x:cHit.y;
 if(cd>0.&&cd<hit){
  vec3 top=origin+cd*rd;
  vec3 normal=normalize(top);
  vec2 p=uv(normal)+vec2(wind/40000.,0.);
  p.y+=.009*sin(28.*p.x);
  float c=cloud(p),side=cloud(p+vec2(.000072,-.000035));
  float back=cloud(p-vec2(.00013,-.000059));
  float shade=cloud(p+vec2(.00042,-.0002));
  float lambert=dot(normal,sun);
  float lit=smoothstep(-.1,.25,lambert);
  float facing=abs(dot(rd,normal));
  float dist=length(top-center);
  vec3 m=texture(grain,p*53.).rgb;
  vec3 dust=texture(grain,p*166.).rgb;
  float front=dist-ring+(m.r-.5)*8.+(dust.g-.5)*3.;
  float impactLight=flash*exp(-dist/wide)*.71;
  float blast=exp(-sq(front/(3.+ring*.041)))*fire;
  float depression=smoothstep(-22.,0.,front)*fire+1.-fire;
  c=c*depression+blast*(.15+dust.g*.85);
  float lumps=sat(.35+c*.55+(c-side)*2.2+(back-shade)*.48+(m.g-.5)*.29);
  vec3 cColor=mix(vec3(.012,.025,.056),vec3(.64,.72,.79),pow(lumps,1.8))*(.25+.9*max(0.,lambert));
  cColor*=.07+lit;
  float shadow=cloud(p+vec2(.00054,-.0003));
  col*=1.-.76*shadow*depression;
  cColor+=lightColor(impactLight*(.45+3.5*lumps)+blast*(.15+1.03*lumps));
  col=mix(col,cColor,sat(1.42*c));
  col+=amber*impactLight*(.15+blast);
  if(alt>6.){
   float path=exp(-facing*10.);
   col=mix(col,limb*.86,path*.95);
   col+=limb*(.09*exp(-facing*3.)+.62*path*path);
  }else col=mix(col,sky,1.-exp(-cd*.009));
 }
 // On land, resolve the low horizon into successively hazier ridges.
 if(alt<1.&&h<.21){
  vec3 land=textureLod(planet,uv(viewUp),0.).rgb;
  if(land.b-land.r<.022){
   vec3 horizontal=normalize(rd-viewUp*h);
   for(int j=0;j<6;j++){
    float level=float(j)/5.;
    vec3 p=horizontal*(4.5+level*5.)+viewUp*40.+float(j)*6.;
    float ridge=(fbm(p)-.31)*(.33-.18*level)-.06*level;
    ridge+=noise(p*21.)*.006;
    if(h<ridge){
     float depth=clamp((ridge-h)*18.,0.,1.);
     float variation=fbm(p*9.+h*65.);
     vec3 rock=vec3(.024,.041,.019)*(.1+day)*(.36+variation);
     col=mix(rock,sky*.38,(1.-level)*.78*(1.-.38*depth));
    }
   }
  }
 }
 // Radiating shock-heated trajectory.
 if(t<0.&&ds<hit+10.){
  vec2 body=intersect(origin-rock,rd,6.9);
  if(body.x>0.&&body.x<hit){
   vec3 point=origin-rock+rd*body.x;
   vec3 offset=vec3(0.,0.,t*.006);
   for(int j=0;j<32;j++){
    vec3 v=normalize(point);
    float height=length(point)-(5.91+1.75*(fbm(v*2.+offset)-.5)+.56*(fbm(v*13.+offset)-.5));
    if(height<.012){
     vec3 normal=normalize(v+(vec3(fbm(v*10.),fbm(v*17.),fbm(v*23.))-.5)*1.8);
     float lit=max(0.,dot(normal,sun));
     float b=fbm(v*8.+offset)*fbm(v*54.+offset);
     col=vec3(.33,.28,.23)*(lit+.078)*(.12+b*2.2)+vec3(.003,.006,.012);
     col+=lightColor(hot*9.*(b+.1)*sat(.74-dot(normal,dir)));
     break;
    }
    point+=rd*height*.66;
    if(dot(point,rd)>1.)break;
   }
  }
  float dd=dot(rd,dir);
  float along=dot(src,rd*dd-dir)/max(.0001,1.-dd*dd);
  float sep=length(cross(rd,src+dir*max(0.,along)));
  float trail=hot*exp(-max(0.,along)*.018)*step(0.,along)*step(0.,dot(rd,src));
  col+=lightColor(trail*4.*exp(-sq(sep/(7.+max(0.,along)*.072)))*fbm(rd*ds*.12));
  col+=visible*hot*vec3(1.,.46,.12)*(2.*exp(-gap*.095)+.24*exp(-gap*.021));
 }
 // March an expanding turbulent plume. Integrate emission with transmittance.
 if(t>=0.&&t<1800.){
  vec3 loc=origin-center;
  vec3 base=vec3(dot(loc,east),dot(loc,up),dot(loc,north));
  vec3 ray=vec3(dot(rd,east),dot(rd,up),dot(rd,north));
  float w=min(radius*1.42,160.+age*.45);
  vec3 ext=vec3(w*1.52,plume*1.6,w*1.52);
  vec2 bounds=intersect((base-vec3(0.,plume*.23,0.))/ext,normalize(ray/ext),1.)/length(ray/ext);
  float start=max(0.,bounds.x),stop=min(hit,bounds.y);
  if(stop>start){
   float N=quality>.74?42.:23.;
   float stepSize=(stop-start)/N;
   float tr=1.;
   vec3 sum=vec3(0.);
   for(int i=0;i<42;i++){
    if(float(i)>=N||tr<.012)break;
    vec3 pt=base+ray*(start+(float(i)+jitter)*stepSize);
    vec3 q=pt/vec3(w,plume,w);
    if(q.y<-.04)continue;
    q.xz+=vec2(.12,.06)*q.y;
    float r=length(q.xz);
    float ball=length(vec3(q.xz*1.26,(q.y-.23)*1.25));
    if(ball>1.42)continue;
    vec3 coord=q*3.85-vec3(0.,log(1.+age)*1.23,0.);
    float n=fbm(coord+vec3(.15,.24,.1)*noise(coord*2.));
    float k=fbm(coord*3.14+.8*n);
    float f=n*.68+k*.32;
    float shape=.72-ball+.89*(f-.5)+.32*(k-.5);
    shape=max(shape,.58-r*.55-q.y*2.82+(n-.5)*.83);
    float density=smoothstep(-.08,.18,shape);
    float a=1.-exp(-density*stepSize*13./w*(1.-smoothstep(380.,1800.,t)));
    float temp=sat(1.21-1.28*ball+1.16*(k-.49)+1.42*(n-.47)-q.y*.46);
    float heat=(pow(temp,3.)*24.+.09)*exp(-age/65.);
    vec3 emission=lightColor(heat);
    vec3 smoke=mix(vec3(.028,.018,.02),vec3(.25,.158,.11),sat((k-.27)*1.73+.21*q.x));
    smoke*=.54+.46*day;
    sum+=tr*a*(smoke+emission);
    tr*=1.-a;
   }
   col=col*tr+sum;
  }
 }
 if(t>=0.){
  float d=length(cross(rd,center-origin));
  float open=step(0.,dot(rd,src))*smoothstep(-radius*.5,radius*.5,hit-ds+radius);
  float halo=exp(-gap/(radius*.76+3.));
  col+=open*flash*vec3(1.,.069,.005)*halo*.72;
  col+=open*vec3(1.,.245,.017)*fire*exp(-d/(radius*.46))*3.;
  col+=open*vec3(1.,.66,.27)*fire*14.*exp(-d/(radius*.21));
  float line=abs(dot(rd*ds-src,vertical));
  col+=open*fire*vec3(1.,.34,.09)*1.4*exp(-line/2.1-gap/199.);
  col+=vec3(1.,.76,.46)*surge*2.2*exp(-d0/650.)*smoothstep(-.08,.01,dot(normalize(src),viewUp)+horizon);
 }
 float rain=smoothstep(shower-45.,shower+420.,age)*(1.-.89*smoothstep(shower+1250.,shower+4600.,age));
 col+=rain*vec3(.14,.021,.004)*mix(.66,ground?.5:air,skyFade);
 // Spreading dust canopy above the impact region.
 if(age>180.){
  vec2 deck=intersect(origin,rd,R+29.);
  float depth=alt>29.?deck.x:deck.y;
  if(depth>0.&&depth<hit){
   vec3 pt=origin+rd*depth;
   float r=length(pt-center);
   vec2 drift=uv(pt)*vec2(7.,4.)+vec2(t*.000008,0.);
   vec3 f=texture(grain,drift).rgb;
   vec3 g=texture(grain,drift*4.21).rgb;
   float scale=160.+min(4500.,age*.49);
   float density=smoothstep(180.,1000.,age)*(1.-smoothstep(.34,1.19,r/scale+.47*(f.r-.5)+.21*(g.b-.5)));
   vec3 soot=vec3(.124,.087,.066)*(.05+sat(dot(normalize(pt),sun)))*(f.b+g.g);
   if(alt<29.)soot*=.3;
   col=mix(col,soot,density*sat(.83+f.g*.32));
  }
 }
 col*=1.-.53*ash*exp(-d0/3200.);
 col*=max(.32,vignette);
 col*=mix(vec3(1.),vec3(.73,.74,.88),fire);
 col=1.-exp(-col*1.2);
 col=pow(max(col,0.),vec3(.6));
 col+=.014*(jitter-.5);
 frag=vec4(col,1.);
}

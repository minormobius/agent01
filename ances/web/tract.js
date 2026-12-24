// The mined shaft runs toward -z. It opens sideways into a continuous
// lumen running toward +x. All distances are in krill body lengths.
const {sin,cos,sqrt,abs,min,max,exp}=Math;
export const UPSTREAM=-48,OUTLET=78,THROAT=-60;
export function ease(a,b,x){
 const u=min(1,max(0,(x-a)/(b-a)));
 return u*u*(3-2*u);
}
export function section(x){
 // Straighten both ends to meet a plug of food and the plane of the sea.
 const u=min(74,max(UPSTREAM,x));
 const z=-76-7.1*sin(u*.089)+1.95*sin(u*.178),y=1+2.05*sin(.14*u)+1.15*sin(.278*u);
 const ileum=1-ease(-9,-2,x),rectum=ease(51,71,x);
 const r=7.95+.61*sin(.233*x)-ileum*3.02-1.71*exp(-((x+9)**2)/5)-rectum*2.1-3.35*ease(70,78,x);
 return {x,y,z,r,ileum,rectum};
}
export const recess=[-3,-1.5,-91];
export function atOutlet(p){return p.x>=OUTLET-.75&&p.z<THROAT}
export function inTract(p){return p.z<THROAT}
export function inSac(p){return p.z< -83&&abs(p.x+2)<7}
export function inStream(p){
 if(!inTract(p))return false;
 const a=section(p.x);
 return abs(p.z-a.z)<a.r+1.2;
}
export function tractName(p){
 if(inSac(p))return 'Cecum';
 if(p.z> -70&&abs(p.x)<5)return 'The inner lip';
 if(p.x< -38)return 'The green tide';
 if(p.x< -12)return 'Ileum';
 if(p.x< -6)return 'Ileal opening';
 if(p.x<9)return 'The junction';
 if(p.x<52)return 'Colon';
 return p.x<73?'Rectum':'The outlet';
}
function join(a,b,k){
 const h=max(k-abs(a-b),0);
 return max(a,b)+h*h/(4*k);
}
// Use the same field for surface nets, wall collisions and checking saves.
// The last shaft blends into a broad oval chamber. The only natural
// offshoot is the rounded, blind cecum opposite it.
export function waterField(mine){
 return function field(x,y,z,a){
  if(z> -57.4)return mine(x,y,z);
  let port=-20;
  if(abs(x)<7&&z> -77){
   const w=2.58+1.93*ease(-61,-71,z);
   port=w-sqrt(x*x+(y-1)**2+max(z+60,0)**2+min(z+73,0)**2);
   port-=.17*sin(3*z+.59*x+sin(y*1.88))+.102*sin(y*4+x*2-z);
   if(z> -63)port=join(mine(x,y,z),port,.65);
  }
  if(z> -59)return port;
  let sac=-20;
  if(z< -72&&abs(x+2)<10){
   const t=min(1,max(0,((-z-76)*15-3*x-2.5*(y-1))/240.25));
   const d=sqrt((x+3*t)**2+((y-1+2.5*t)*1.13)**2+(z+76+15*t)**2);
   sac=4.32+1.56*sin(2.33*t)-d+.28*sin(x*2+y*.9+z*.42)+.18*sin(y*2.2-z*.94);
  }
  const side=join(port,sac,1);
  a=a||section(x);
  const v=(y-a.y)*1.12,w=z-a.z;
  if(abs(w)>a.r+1.7||abs(v)>a.r+1.7)return side;
  const r=sqrt(v*v+w*w),theta=Math.atan2(w,v);
  // Broad longitudinal folds in the colon. Closer circular folds crowd
  // the ileum, thinning on the outside of each bend.
  const curl=theta*8+.57*sin(x*.73+theta)+x*.19;
  const flute=.5+.5*sin(curl+.49*sin(3*theta));
  const ridge=.5+.5*sin(2.47*x+.86*sin(theta*3+.37*x)+1.07*cos(theta+x*.41));
  const folds=(.71+.35*a.rectum-.42*a.ileum)*flute**3+(.24+.72*a.ileum)*ridge**3;
  const pits=.107*sin(3.8*v+1.15*x+sin(3*w))+.096*sin(4.37*w-1.63*x+.57*sin(v));
  // Folds scale down with the final sphincter and lose their angular
  // dependence at the axis. A fixed fold depth can seal a narrow ring.
  const relief=(pits-folds)*min(1,a.r/3.9)*ease(0,.4*a.r,r);
  const d=a.r-sqrt(r*r+min(0,x-UPSTREAM)**2+max(0,x-80)**2)+relief;
  return join(side,d,2.3);
 };
}
// Peristalsis and friction use the Rattle clock in the local direction
// of flow. The cross stream slows to an eddy at either side opening.
export function sample(tide,t,p){
 const a=section(p.x),v=(p.y-a.y)*1.12,w=p.z-a.z;
 const radial=sqrt(v*v+w*w)/a.r;
 const shelter=ease(.55,1.15,abs(w)/a.r)*ease(9,4,abs(p.x));
 const phase=tide.lumenPhase(t,p.x),pressure=tide.pulse(phase);
 const area=ease(-59,-67,p.z)*(1-.82*ease(-82,-88,p.z)*ease(10,6,abs(p.x+2)));
 const pinch=tide.pinch(phase,a.r)*area;
 const flow=tide.convey(phase,radial,shelter)*ease(78,73,p.x);
 return {a,radial,shelter,phase,pressure,pinch,flow,area};
}
export function stream(tide,t,p,out){
 const h=sample(tide,t,p);
 const {x,y,z}=p;
 const a=section(x-.1),b=section(x+.1);
 const twist=.095*sin(t*.64+x*.13);
 const u=h.flow/sqrt(1+25*((b.y-a.y)**2+(b.z-a.z)**2));
 out.set(u+.18*sin(t*1.4+z),u*5*(b.y-a.y)-twist*(z-h.a.z)+.18*sin(t*.93+y),
    u*5*(b.z-a.z)+twist*(y-h.a.y)+.21*cos(.67*t+x*.44));
 out.multiplyScalar(.17+.83*h.area);
 return h;
}

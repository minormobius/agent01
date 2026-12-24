// Certificate for the face rule of FACE-CERT.md: interval branch and bound. No dependencies:  rustc -O -o face_cert face_cert.rs
//   ./face_cert <s0> <s1> <eta> <seconds> <threads>  then triples  q e c  for F(x,rho) = sum c x^q rho^e       (DBG=<10 numbers> runs a soundness test and shows one box)
// Proves  sum_i r_i^s (phi_i - 2pi/7 - eta) - (edge terms) > 0  for every face and every s in [s0,s1], if it prints PROVED. Speeds sorted: 1 >= r1 = p1 >= r2 = p1 p2; x = projection / slower speed.
// s is split like the five others where it matters. (The slices from 0.36 to 1 were run before that was added, with s kept whole.)
// Two bounds per box: plain interval arithmetic (with a form that cancels the free longitude at a pole), and centre value + slopes. In the second a corner whose height L over the triangle's plane
// comes near 0 has L set free in its range (its worst end where the slope in L has one sign), which removes the square root's infinite slope; near a pole phi is set to its worst end.
// Every operation is widened by 4e-15 of its size, about 18 units in the last place: this covers + - * / sqrt, and assumes the C library's pow, atan, atan2 are right to within 16.
use std::sync::{Mutex,atomic::{AtomicU64,AtomicBool,Ordering::Relaxed}}; use std::f64::consts::PI;
#[derive(Clone,Copy,Debug)] struct I{l:f64,h:f64}
fn dn(x:f64)->f64{ x-(x.abs()*4e-15+1e-300) } fn up(x:f64)->f64{ x+(x.abs()*4e-15+1e-300) }          // wider than 4 ulp: covers + - * / sqrt (0.5) and libm (<2)
fn i(l:f64,h:f64)->I{I{l,h}} fn c(x:f64)->I{I{l:x,h:x}} fn o(l:f64,h:f64)->I{I{l:dn(l),h:up(h)}}
fn m0(a:f64,b:f64)->f64{ if a==0.||b==0.{0.}else{a*b} }
impl std::ops::Add for I{type Output=I;fn add(self,t:I)->I{let s=self;o(s.l+t.l,s.h+t.h)}} impl std::ops::Sub for I{type Output=I;fn sub(self,t:I)->I{let s=self;o(s.l-t.h,s.h-t.l)}}
impl std::ops::Neg for I{type Output=I;fn neg(self)->I{let s=self;i(-s.h,-s.l)}}
impl std::ops::Mul for I{type Output=I;fn mul(self,t:I)->I{let s=self;let v=[m0(s.l,t.l),m0(s.l,t.h),m0(s.h,t.l),m0(s.h,t.h)];o(v[0].min(v[1]).min(v[2].min(v[3])),v[0].max(v[1]).max(v[2].max(v[3])))}}
impl I{ fn w(self)->f64{let s=self;s.h-s.l} fn mag(self)->f64{let s=self;s.l.abs().max(s.h.abs())} fn mid(self)->f64{let s=self;0.5*(s.l+s.h)}
 fn sq(self)->I{let s=self;let(a,b)=(s.l*s.l,s.h*s.h);if s.l<=0.&&s.h>=0.{o(0.,a.max(b)).p0()}else{o(a.min(b),a.max(b)).p0()}} fn p0(self)->I{let s=self;i(s.l.max(0.),s.h.max(0.))}
 fn inv(self)->I{let s=self; if s.l>0.{o(1./s.h,1./s.l)}else{i(if s.h>0.{dn(1./s.h)}else{0.},f64::INFINITY)} }                 // only for s >= 0
 fn sqrt(self)->I{let s=self; o(s.l.max(0.).sqrt(),s.h.max(0.).sqrt()).p0() }
 fn and(self,t:I)->I{let s=self;i(s.l.max(t.l),s.h.min(t.h))} fn pow(self,e:I)->I{let s=self; /* 0<=s<=1, e>=0 */ let f=|x:f64,q:f64| if q==0.{1.}else if x<=0.{0.}else{x.powf(q)}; o(f(s.l,e.h),f(s.h,e.l)).p0() } }
fn osg(x:I,q:f64)->I{let f=|x:f64| x.signum()*x.abs().powf(q)*(if x==0.{0.}else{1.}); o(f(x.l),f(x.h))}
fn phi(y:I,x:I)->I{ if x.l<=0.&&x.h>=0.&&y.l<=0.{return i(0.,up(PI))} let a=(if x.h>0.{y.l}else{y.h}).atan2(x.h); let b=(if x.l>0.{y.h}else{y.l}).atan2(x.l); o(a,b).and(i(0.,up(PI))) }
fn inc(e:I,l:I)->I{ if e.l<=0.&&e.h>=0.&&l.l<=0.{ let b=up(PI/2.); return i(if e.l<0.{-b}else{0.},if e.h>0.{b}else{0.}) } let a=e.l.atan2(if e.l>0.{l.h}else{l.l}); let b=e.h.atan2(if e.h>0.{l.l}else{l.h}); o(a,b) }
struct Rule{t:Vec<(f64,f64,f64)>}      // q, e, coefficient
impl Rule{ fn k(&self,x:I,r:I)->(I,I,I){ /* value, d/dx, d/dr */ let (mut v,mut a,mut b)=(c(0.),c(0.),c(0.)); let ax=if x.l<=0.&&x.h>=0.{i(0.,I::mag(x))}else{i(x.l.abs().min(x.h.abs()),I::mag(x))};
  for &(q,e,k) in &self.t{ let xq=osg(x,q); let re=r.pow(c(e)); v=v+c(k)*xq*re; a=a+c(k*q)*ax.pow(c(q-1.))*re; if e>0.{ let d=if e>=1.{r.pow(c(e-1.))}else{r.pow(c(1.-e)).inv()}; b=b+c(k*e)*xq*d; } } (v,a,b) } }
struct G{l:I,ph:I,v:I,ga:I,gb:I,ta:I,tb:I,ll:f64,ok:bool}
fn half(a:I,b:I,ka:I,kb:I,l:I,ph:I)->f64{ // pole form for a near +1: phi - ka T = (1-ka) phi + ka (pi/2 - atan((b+1/2)L/den))
  let q=b+c(0.5); let den=c(0.75)*(c(1.)+a)-(b-c(0.5)*a)*q; if den.l<=0.{return f64::NEG_INFINITY} let y=q*l; let at=o((y.l/(if y.l>0.{den.h}else{den.l})).atan(),(y.h/(if y.h>0.{den.l}else{den.h})).atan());
  let u=inc(a-c(0.5)*b,l); ((c(1.)-ka)*ph+ka*(o(PI/2.,PI/2.)-at)-kb*u).l }
fn g(a:I,b:I,ka:I,kb:I)->G{ let (a2,b2)=(a.sq(),b.sq()); let one=c(1.); let (na,nb)=((one-a2).p0(),(one-b2).p0()); let ea=b-c(0.5)*a; let eb=a-c(0.5)*b;
  let d=(c(0.75)*na-ea.sq()).and(c(0.75)*nb-eb.sq()).and(c(0.75)-a2-b2+a*b); let bad=G{l:c(0.),ph:c(0.),v:c(0.),ga:c(0.),gb:c(0.),ta:c(0.),tb:c(0.),ll:0.,ok:false}; if d.h<0.{return bad}
  let l=d.sqrt(); let x=c(0.5)-a*b; let ph=phi(l,x); let (t,u)=(inc(ea,l),inc(eb,l)); let mut v=ph-ka*t-kb*u;
  let mut lo=v.l; if a.l>0.5{lo=lo.max(half(a,b,ka,kb,l,ph))} if a.h< -0.5{lo=lo.max(half(-a,-b,-ka,-kb,l,ph))} if b.l>0.5{lo=lo.max(half(b,a,kb,ka,l,ph))} if b.h< -0.5{lo=lo.max(half(-b,-a,-kb,-ka,l,ph))}
  v.l=lo; v=v-o(2.*PI/7.,2.*PI/7.); let il=l.inv(); let (ia,ib)=(na.inv(),nb.inv());
  G{l,ph,v,ga:((ea+ka*x)*ia-kb)*il,gb:((eb+kb*x)*ib-ka)*il,ta:-t,tb:-u,ll:l.l,ok:true} }
// Relaxed corner: the height L is set free in its range (its worst end if the slope has one sign), and near a pole phi is set to its worst end. Then a, b, ka, kb have finite slopes.
#[derive(Clone,Copy)] struct M{pole:bool,neg:bool,swap:bool,l:I,ph:f64,ok:bool}
fn tr(m:&M,z:[I;4])->[I;4]{ let mut z=z; if m.swap{z=[z[1],z[0],z[3],z[2]]} if m.neg{z=[-z[0],-z[1],-z[2],-z[3]]} z }
fn hval(m:&M,z:[I;4],l:I)->I{ let [a,b,ka,kb]=tr(m,z); let (ea,eb)=(b-c(0.5)*a,a-c(0.5)*b); let sh=o(2.*PI/7.,2.*PI/7.);
  if m.pole{ let q=b+c(0.5); let den=c(0.75)*(c(1.)+a)-ea*q; let r=q*l*den.inv(); (c(1.)-ka)*c(m.ph)+ka*(o(PI/2.,PI/2.)-o(r.l.atan(),r.h.atan()))-kb*inc(eb,l)-sh } else { phi(l,c(0.5)-a*b)-ka*inc(ea,l)-kb*inc(eb,l)-sh } }
fn hder(m:&M,z:[I;4],l:I)->Option<([I;4],I)>{ let [a,b,ka,kb]=tr(m,z); let (ea,eb)=(b-c(0.5)*a,a-c(0.5)*b); let l2=l.sq(); let q2=eb.sq()+l2; if q2.l<=0.{return None} let iq=q2.inv(); let h=c(0.5);
  let (g,gl)= if m.pole{ let q=b+h; let den=c(0.75)*(c(1.)+a)-ea*q; if den.l<=0.01{return None} let id=den.inv(); let r=q*l*id; let f=(c(1.)+r.sq()).inv(); let ra=-(r*id*(c(0.75)+h*q)); let rb=l*id+r*id*(q+ea);
      ([-(ka*ra*f)-kb*l*iq,-(ka*rb*f)+h*kb*l*iq,o(PI/2.,PI/2.)-c(m.ph)-o(r.l.atan(),r.h.atan()),-inc(eb,l)],-(ka*q*id*f)+kb*eb*iq) }
    else { let x=h-a*b; let p2=x.sq()+l2; let e2=ea.sq()+l2; if p2.l<=0.||e2.l<=0.{return None} let (ip,ie)=(p2.inv(),e2.inv());
      ([l*b*ip+h*ka*l*ie-kb*l*iq,l*a*ip-ka*l*ie+h*kb*l*iq,-inc(ea,l),-inc(eb,l)],x*ip+ka*ea*ie+kb*eb*iq) };
  let mut g=g; if m.neg{g=[-g[0],-g[1],-g[2],-g[3]]} if m.swap{g=[g[1],g[0],g[3],g[2]]} Some((g,gl)) }
fn relax(z:[I;4],l:I,ph:I)->M{ let [a,b,ka,kb]=z; let bad=M{pole:false,neg:false,swap:false,l,ph:0.,ok:false}; let mut m=bad; let x=c(0.5)-a*b;
  let near=I::w(ph)>0.35||(x.sq()+l.sq()).l<=0.; if near{ m.pole=true; let k; if a.l>0.5{k=ka}else if a.h< -0.5{m.neg=true;k=-ka}else if b.l>0.5{m.swap=true;k=kb}else if b.h< -0.5{m.swap=true;m.neg=true;k=-kb}else{m.pole=false;k=c(0.)}
    if m.pole{ if k.h<=1.{m.ph=ph.l}else if k.l>=1.{m.ph=ph.h}else{return bad} } }
  match hder(&m,z,l){ None=>bad, Some((_,gl))=>{ if gl.l>=0.{m.l=c(l.l)}else if gl.h<=0.{m.l=c(l.h)} m.ok=true; m } } }
type B=[I;5];
struct Out{dbg:Vec<(bool,bool,f64,f64,f64,f64)>,ext:f64,lo:f64,feas:bool,gr:Option<[I;5]>,sm:[f64;5]}
static EXF:std::sync::OnceLock<f64>=std::sync::OnceLock::new();
fn eval(r:&Rule,b:&B,s:I,eta:f64,wantg:bool)->Out{
  let [p1,p2,x01,x12,x20]=*b; let r2=p1*p2; let r2=r2.and(i(0.,1.)); let (w1,w2)=(p1.pow(s),p2.pow(s)); let w12=(w1*w2).and(i(0.,1.));
  let no=Out{dbg:vec![],ext:-9.,lo:0.,feas:false,gr:None,sm:[0.;5]}; let one=i(-1.,1.);
  let (k0,k0x,k0r)=r.k(x01,p1); let (k1,k1x,k1r)=r.k(x12,p2); let (k2,k2x,k2r)=r.k(x20,r2);
  let g2=g(x20,-x12,k2,-k1); if !g2.ok{return no} let g1=g((p2*x12).and(one),-x01,w2*k1,-k0); if !g1.ok{return no} let g0=g((p1*x01).and(one),-(r2*x20).and(one),w1*k0,-(w12*k2)); if !g0.ok{return no}
  let e=c(eta); let (v0,v1,v2)=(g0.v-e,g1.v-e,g2.v-e); let lo=(v0+w1*v1+w12*v2).l.max((v0+w1*(v1+w2*v2)).l);
  if !wantg{return Out{dbg:vec![],ext:-9.,lo,feas:true,gr:None,sm:[0.;5]}}
  // derivatives. dw1/dp1 = s w1/p1
  let (d1,d2)=(s*w1*p1.inv(),s*w2*p2.inv()); let nn=|x:I|->I{ if x.l.is_nan()||x.h.is_nan(){i(f64::NEG_INFINITY,f64::INFINITY)}else{x} };
  let ch=|h0:[I;4],h1:[I;4],h2:[I;4],v1:I,v2:I|->[I;5]{
    let gx01=h0[0]*p1+h0[2]*w1*k0x-w1*(h1[1]+h1[3]*k0x);
    let gx12=w1*(h1[0]*p2+h1[2]*w2*k1x)-w12*(h2[1]+h2[3]*k1x);
    let gx20=-(h0[1]*r2)-h0[3]*w12*k2x+w12*(h2[0]+h2[2]*k2x);
    let gp1=h0[0]*x01+h0[2]*(d1*k0+w1*k0r)-h0[1]*(p2*x20)-h0[3]*(d1*w2*k2+w12*k2r*p2)+d1*(v1+w2*v2)-w1*(h1[3]*k0r)+w12*(h2[2]*k2r*p2);
    let gp2=-(h0[1]*(p1*x20))-h0[3]*(w1*d2*k2+w12*k2r*p1)+w1*(h1[0]*x12+h1[2]*(d2*k1+w2*k1r))+w1*d2*v2+w12*(h2[2]*k2r*p1-h2[3]*k1r);
    [nn(gp1),nn(gp2),nn(gx01),nn(gx12),nn(gx20)] };
  let gr0=ch([g0.ga,g0.gb,g0.ta,g0.tb],[g1.ga,g1.gb,g1.ta,g1.tb],[g2.ga,g2.gb,g2.ta,g2.tb],v1,v2);
  // relaxed bound: value at the centre plus slopes
  let mut ext=f64::NEG_INFINITY; let mut gx:Option<[I;5]>=None;
  let exf=*EXF.get_or_init(||std::env::var("EXF").map(|x|x.parse().unwrap()).unwrap_or(0.5));
  let zz=|p1:I,p2:I,x01:I,x12:I,x20:I|{ let r2=(p1*p2).and(i(0.,1.)); let (w1,w2)=(p1.pow(s),p2.pow(s)); let w12=(w1*w2).and(i(0.,1.)); let (k0,k1,k2)=(r.k(x01,p1).0,r.k(x12,p2).0,r.k(x20,r2).0); ([[(p1*x01).and(one),-(r2*x20).and(one),w1*k0,-(w12*k2)],[(p2*x12).and(one),-x01,w2*k1,-k0],[x20,-x12,k2,-k1]],w1,w12) };
  let (z,_,_)=zz(p1,p2,x01,x12,x20); let gs=[&g0,&g1,&g2]; let ex:Vec<bool>=gs.iter().map(|g|g.ll>exf*g.l.h&&g.ll>0.&&I::mag(g.ga)<1e6&&I::mag(g.gb)<1e6).collect(); let (m0_,m1_,m2_)=(relax(z[0],g0.l,g0.ph),relax(z[1],g1.l,g1.ph),relax(z[2],g2.l,g2.ph));
  let dv=|j:usize,m:&M|->Option<([I;4],I,I)>{ if ex[j]{Some(([gs[j].ga,gs[j].gb,gs[j].ta,gs[j].tb],gs[j].v,c(0.)))} else if m.ok{hder(m,z[j],m.l).map(|a|(a.0,hval(m,z[j],m.l),a.1))} else {None} };
  let cv=|j:usize,m:&M,y:[I;4],gl:I|->I{ if ex[j]{ let q=g(y[0],y[1],y[2],y[3]); if q.ok{q.v}else{c(f64::NEG_INFINITY)} } else if m.l.l==m.l.h {hval(m,y,m.l)} else { let lm=c(I::mid(m.l)); hval(m,y,lm)+gl*(m.l-lm) } };
  { let q=c; let md=|x:I|q(I::mid(x)); if let (Some(a0),Some(a1),Some(a2))=(dv(0,&m0_),dv(1,&m1_),dv(2,&m2_)){
      let gg=ch(a0.0,a1.0,a2.0,a1.1-e,a2.1-e); let (y,u1,u12)=zz(md(p1),md(p2),md(x01),md(x12),md(x20)); let mut t=cv(0,&m0_,y[0],a0.2)-e+u1*(cv(1,&m1_,y[1],a1.2)-e)+u12*(cv(2,&m2_,y[2],a2.2)-e);
      if gg.iter().all(|x|x.l.is_finite()&&x.h.is_finite()){ for j in 0..5{ t=t+gg[j]*(b[j]-md(b[j])) } if !t.l.is_nan(){ext=t.l} gx=Some(gg) } } }
  let gr=gr0; let us=gx.unwrap_or(gr); let mut sm=[0.;5]; for j in 0..5{ let m=I::mag(us[j]).min(20.); sm[j]=m*I::w(b[j]) }
  let full=g0.ll>0.&&g1.ll>0.&&g2.ll>0.&&gr.iter().all(|x|x.l.is_finite()&&x.h.is_finite()); Out{dbg:if exf<0.{vec![(m0_.ok,m0_.pole,m0_.l.l,m0_.l.h,g0.ph.l,g0.ph.h),(m1_.ok,m1_.pole,m1_.l.l,m1_.l.h,g1.ph.l,g1.ph.h),(m2_.ok,m2_.pole,m2_.l.l,m2_.l.h,g2.ph.l,g2.ph.h)]}else{vec![]},ext,lo,feas:true,gr:if full{Some(gr)}else{None},sm} }
fn main(){ let a:Vec<String>=std::env::args().collect(); let s=i(a[1].parse().unwrap(),a[2].parse().unwrap()); let eta:f64=a[3].parse().unwrap(); let secs:f64=a[4].parse().unwrap(); let nt:usize=a[5].parse().unwrap(); let rule=Rule{t:a[6..].chunks(3).map(|z|(z[0].parse().unwrap(),z[1].parse().unwrap(),z[2].parse().unwrap())).collect()};
  // floating sample as a check on the formulas: point boxes must contain the plain value, and the gradient must match differences
  let mut z=88172645463325252u64; let mut rnd=||{z^=z<<13;z^=z>>7;z^=z<<17;(z>>11) as f64/9007199254740992.}; let (mut mn,mut nf,mut worst)=(9f64,0,0f64); for _ in 0..2000000{ let p=[rnd(),rnd(),rnd(),2.*rnd()-1.,2.*rnd()-1.]; let b=[c(p[0]),c(p[1]),c(p[2]),c(p[3]),c(p[4])]; let e=eval(&rule,&b,c(s.l),0.,nf<3000); if e.feas{ nf+=1; let w=1.+p[0].powf(s.l)*(1.+p[1].powf(s.l)); mn=mn.min(e.lo/w); if let Some(g)=e.gr{ for j in 0..5{ let h=1e-6; let mut q=b; q[j]=c(p[j]+h); let u=eval(&rule,&q,c(s.l),0.,false); q[j]=c(p[j]-h); let v=eval(&rule,&q,c(s.l),0.,false); if u.feas&&v.feas{ let d=(u.lo-v.lo)/(2.*h); if I::mag(g[j])<50.{worst=worst.max((d-I::mid(g[j])).abs()/(1.+d.abs()))} } } } } }
  println!("samples {} feasible, least {:.4}; gradient check worst {:.1e}",nf,mn,worst);
  if std::env::var("DBG").is_ok(){ // soundness: random small boxes, bound <= least of points inside; and one box in detail
    let mut bad=0; let mut cnt=0; let mut gap=[0f64;2]; for _ in 0..300000{ let w=10f64.powf(-3.*rnd()-0.5); let mut b=[c(0.);5]; for j in 0..5{ let (l,h)=if j<3{(0.,1.)}else{(-1.,1.)}; let x=l+(h-l)*rnd(); b[j]=i((x-w*rnd()).max(l),(x+w*rnd()).min(h)) } let e=eval(&rule,&b,s,0.,true); if !e.feas{continue} let mut mn=9f64; for _ in 0..30{ let mut q=b; for j in 0..5{ let t=rnd(); let t=if t<0.15{0.}else if t>0.85{1.}else{t}; q[j]=c(b[j].l+t*(b[j].h-b[j].l)) } let f=eval(&rule,&q,c(s.l),0.,false); if f.feas{mn=mn.min(f.lo)} } if mn<9.{ cnt+=1; if e.lo>mn+1e-9||e.ext>mn+1e-9{bad+=1; if bad<4{println!("UNSOUND {:?} lo {} ext {} true {}",b,e.lo,e.ext,mn)}} if w<0.01{gap[0]+=mn-e.lo;gap[1]+=if e.ext>-5.{mn-e.ext}else{5.}} } } println!("soundness: {} boxes, {} violations",cnt,bad);
    let v:Vec<f64>=std::env::var("DBG").unwrap().split(',').map(|x|x.parse().unwrap()).collect(); let b=[i(v[0],v[1]),i(v[2],v[3]),i(v[4],v[5]),i(v[6],v[7]),i(v[8],v[9])]; let e=eval(&rule,&b,s,eta,true); let mut mn=9f64; for _ in 0..20000{let mut q=b; for j in 0..5{q[j]=c(b[j].l+rnd()*(b[j].h-b[j].l))} let f=eval(&rule,&q,c(s.l),eta,false); if f.feas{mn=mn.min(f.lo)}} println!("lo {} ext {} true {} smear {:?} L {:?}",e.lo,e.ext,mn,e.sm,e.dbg); return }
  let st=Mutex::new(vec![([i(0.,1.),i(0.,1.),i(0.,1.),i(-1.,1.),i(-1.,1.)],s,0u32)]); let (n,acc,mvn,out,busy)=(AtomicU64::new(0),AtomicU64::new(0),AtomicU64::new(0),AtomicU64::new(0),AtomicU64::new(0)); let fail=AtomicBool::new(false); let deep=AtomicU64::new(0); let vol=Mutex::new(0f64); let t0=std::time::Instant::now();
  std::thread::scope(|sc|{ for _ in 0..nt{ sc.spawn(||{ let mut my:Vec<(B,I,u32)>=vec![]; let mut done=0f64; let mut on=false; loop{
    if my.is_empty(){ if on{busy.fetch_sub(1,Relaxed);on=false} let mut g=st.lock().unwrap(); if let Some(b)=g.pop(){ busy.fetch_add(1,Relaxed);on=true;my.push(b)} else if busy.load(Relaxed)==0{break} else {drop(g);std::thread::sleep(std::time::Duration::from_micros(200));} if my.is_empty(){ if fail.load(Relaxed){break} continue} }
    if fail.load(Relaxed){break}
    let (b,s,dep)=my.pop().unwrap(); let k=n.fetch_add(1,Relaxed); if k%65536==0&&t0.elapsed().as_secs_f64()>secs{fail.store(true,Relaxed);break}
    let e=eval(&rule,&b,s,eta,true); let v=0.5f64.powi(dep as i32); if !e.feas{out.fetch_add(1,Relaxed);done+=v;continue} if e.lo>0.{acc.fetch_add(1,Relaxed);done+=v;continue} if e.ext>0.{mvn.fetch_add(1,Relaxed);done+=v;continue}
    let mut b=b; if let Some(g)=e.gr{ let mut m=b; for j in 0..5{m[j]=c(I::mid(b[j]))} let f=eval(&rule,&m,s,eta,false); let mut lo=c(f.lo); for j in 0..5{ lo=lo+g[j]*(b[j]-m[j]) } if f.feas&&lo.l>0.{mvn.fetch_add(1,Relaxed);done+=v;continue}
      for j in 0..5{ if g[j].l>0.{b[j]=c(b[j].l)} else if g[j].h<0.{b[j]=c(b[j].h)} } }                                 // monotone: least on that side
    let mut j=0; let mut bs=-1.; for q in 0..5{ let w=I::w(b[q]); if w>1e-13{ let t=e.sm[q]+1e-3*w; if t>bs{bs=t;j=q} } } if bs<0.&&I::w(s)<=1e-9{ let f=eval(&rule,&b,s,eta,false); if !f.feas||f.lo>0.{mvn.fetch_add(1,Relaxed);done+=v;continue} println!("STUCK {:?} lo {}",b,f.lo);fail.store(true,Relaxed);break }   // shrunk to a point by the monotone step: look at the point
    deep.fetch_max(dep as u64,Relaxed); { // s is a sixth variable: split it when the spread of p1^s and (p1 p2)^s over it costs more than any of the five
      let (a1,a2)=(I::mid(b[0]).max(1e-300),(I::mid(b[0])*I::mid(b[1])).max(1e-300)); let ms=I::mid(s); let cs=1.5*I::w(s)*(a1.powf(ms)*a1.ln().abs()+a2.powf(ms)*a2.ln().abs()); if cs>bs&&I::w(s)>1e-9{ let m=I::mid(s); let e=dep+1; my.push((b,i(s.l,m),e)); my.push((b,i(m,s.h),e)); continue } }
    let m=I::mid(b[j]); let (mut p,mut q)=(b,b); p[j]=i(b[j].l,m); q[j]=i(m,b[j].h); if m<=b[j].l||m>=b[j].h{println!("STUCK thin {:?}",b);fail.store(true,Relaxed);break} my.push((p,s,dep+1)); my.push((q,s,dep+1));
    if my.len()>4{ if let Ok(mut g)=st.try_lock(){ if g.len()<64{ g.push(my.remove(0)) } } } }
    *vol.lock().unwrap()+=done; if fail.load(Relaxed){ let mut g=st.lock().unwrap(); g.append(&mut my) } }); } });
  println!("{} s in [{},{}] eta {}: boxes {} (accepted {}, by slopes {}, empty {}), depth {}, share done {:.6}, {:.1} s",if fail.load(Relaxed){"NOT FINISHED"}else{"PROVED"},s.l,s.h,eta,n.load(Relaxed),acc.load(Relaxed),mvn.load(Relaxed),out.load(Relaxed),deep.load(Relaxed),vol.lock().unwrap(),t0.elapsed().as_secs_f64());
  if fail.load(Relaxed){ let g=st.lock().unwrap(); for (b,_,d) in g.iter().rev().take(4){println!("  left at depth {}: {}",d,b.iter().map(|x|format!("[{:.4},{:.4}]",x.l,x.h)).collect::<Vec<_>>().join(" "))} } }

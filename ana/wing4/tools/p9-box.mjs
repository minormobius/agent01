// P9 groundwork: how much of the least-drag wake's energy lies outside a box?
// The far wake of a round 4D wing at least drag is the 3D potential flow round a disc (radius a) moving broadside
// (Lamb's closed form, oblate spheroidal coordinates). Units a = W = rho = 1; total energy (1/2) M' W^2 = 4/3.
// Energy outside a closed surface = (1/2) ∮ phi ∂phi/∂n, n into the surface. Prints the fraction outside a sphere of
// radius R (exact and the dipole tail 4/(9π)(a/R)^3) and outside a cube of half-width L. ~10 s. No imports.
const phi=(x,y,z)=>{const r2=x*x+y*y+z*z,b=1-r2,s=(-b+Math.sqrt(b*b+4*z*z))/2,xi=Math.sqrt(s);
 const eta= xi>1e-12? z/xi : Math.sign(z)*Math.sqrt(Math.max(0,1-(x*x+y*y)));
 return (2/Math.PI)*eta*(xi*(Math.PI/2-Math.atan(xi))-1);};
const h=1e-5,grad=(x,y,z)=>[(phi(x+h,y,z)-phi(x-h,y,z))/2/h,(phi(x,y+h,z)-phi(x,y-h,z))/2/h,(phi(x,y,z+h)-phi(x,y,z-h))/2/h];
console.log("potential jump at the centre (want 4/pi = 1.2732):", Math.abs(phi(0,0,1e-9)-phi(0,0,-1e-9)).toFixed(4));
const total=4/3; // (1/2) M' W^2, M' = 8/3
// energy outside closed surface = (1/2) ∮ phi dphi/dn, n pointing INTO the surface's interior
function outsideCube(L,N=200){let E=0;const g=[-0.906179845938664,-0.538469310105683,0,0.538469310105683,0.906179845938664],w=[0.236926885056189,0.478628670499366,0.568888888888889,0.478628670499366,0.236926885056189];
 const d=2*L/N; for(let ax=0;ax<3;ax++)for(const sg of[-1,1])for(let i=0;i<N;i++)for(let j=0;j<N;j++)for(let p=0;p<5;p++)for(let q=0;q<5;q++){
  const u=-L+(i+.5+g[p]/2)*d,v=-L+(j+.5+g[q]/2)*d,P=[0,0,0];P[ax]=sg*L;P[(ax+1)%3]=u;P[(ax+2)%3]=v;
  const G=grad(...P);E+=0.5*phi(...P)*(-sg*G[ax])*w[p]*w[q]*d*d/4;}
 return E;}
function outsideSphere(R,N=400){let E=0;for(let i=0;i<N;i++){const th=(i+.5)*Math.PI/N,P=[R*Math.sin(th),0,R*Math.cos(th)],G=grad(...P);
 const dn=-(G[0]*Math.sin(th)+G[2]*Math.cos(th));E+=0.5*phi(...P)*dn*2*Math.PI*R*R*Math.sin(th)*Math.PI/N;}return E;}
console.log('R/a  outside-sphere exact  dipole 4/(9pi)(a/R)^3   | L/a  outside-cube');
for(const R of[1.5,2,3,4,6,8]){const L=R;console.log(R, (outsideSphere(R)/total).toExponential(3),(4/(9*Math.PI)/R**3).toExponential(3),' | ',L,(outsideCube(L,R<3?120:60)/total).toExponential(3));}

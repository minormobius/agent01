// Ancestown. Scalar model shared by the WebAssembly and native tests.
// Rust-dialect source for Rattle. Units are body lengths and seconds.
// Positive clearance means water. Segment radii include the soft folds.
const TUBES: [[f32;8]; 22]=[
 [0.,0.,10.,6.9, 0.,0.,1.,8.1],
 [0.,0.,1.,8.1, 0.,0.,-5.,5.9],
 [0.,0.,-5.,5.9, 0.,0.,-13.,3.5],
 [0.,0.,-13.,3.5, -6.,-1.,-19.,2.6],
 [-6.,-1.,-19.,2.6, -7.,1.,-26.,3.1],
 [-7.,1.,-26.,3.1, -2.,2.,-33.,2.45],
 [-2.,2.,-33.,2.45, 3.,1.,-36.,3.25],
 [0.,0.,-13.,3.5, 6.,1.5,-18.,2.45],
 [6.,1.5,-18.,2.45, 7.,2.,-24.,3.25],
 [7.,2.,-24.,3.25, 3.,-1.,-30.,2.3],
 [3.,-1.,-30.,2.3, 3.,1.,-36.,3.25],
 [-6.,-1.,-19.,2.6, -11.,-3.,-23.,1.95],
 [-11.,-3.,-23.,1.95, -12.,-3.5,-29.,2.7],
 [7.,2.,-24.,3.25, 12.,0.,-29.,2.15],
 [12.,0.,-29.,2.15, 11.,-1.,-34.,2.55],
 [3.,1.,-36.,3.25, 8.,2.,-40.,2.15],
 [8.,2.,-40.,2.15, 7.,3.,-45.,2.35],
 [3.,1.,-36.,3.25, -2.,-1.,-42.,2.65],
 [-2.,-1.,-42.,2.65, -5.,-1.,-48.,2.9],
 [-5.,-1.,-48.,2.9, 0.,1.,-54.,2.15],
 [0.,1.,-54.,2.15, 0.,1.,-60.,2.6],
 [-2.,-1.,-42.,2.65, -8.,1.,-40.,1.95],
];

fn clamp01(x:f32)->f32 {x.max(0.).min(1.)}
fn ramp(x:f32)->f32 {let w=clamp01(x); w*w*(3.-2.*w)}
fn bell(x:f32)->f32 {1./(1.+x*x*x*x)}
pub fn clearance(x:f32,y:f32,z:f32)->f32 {
    let mut best = -20.0_f32;
    for b in &TUBES {
        if z<b[6]-10.0 || z>b[2]+10.0 {continue;}
        let dx=b[4]-b[0]; let dy=b[5]-b[1]; let dz=b[6]-b[2];
        let xx=x-b[0]; let yy=y-b[1]; let zz=z-b[2];
        let a=clamp01((xx*dx+yy*dy+zz*dz)/(dx*dx+dy*dy+dz*dz));
        let rx=xx-dx*a; let ry=yy-dy*a; let rz=zz-dz*a;
        let v=b[3]+a*(b[7]-b[3])-(rx*rx+ry*ry+rz*rz).sqrt();
        let h=(1.-(v-best).abs()/0.95).max(0.);
        best=v.max(best)+0.2375*h*h;
    }
    if best.abs()>1.4 {return best;}
    let softness=0.58+0.42*ramp((z+16.)/11.);
    let wobble=(x*1.23+y*0.67+z*0.73).sin()+(y*1.28+z*0.8).sin();
    let phase=3.1*z+1.13*wobble+0.48*(2.5*x-0.72*y).sin();
    let ridge=0.5+0.5*phase.sin();
    let groove=(x*2.37+y*1.7+0.73*z+wobble).sin();
    let lump=(x*2.13+z*1.77).sin()*(2.41*y+z*0.78).sin();
    let rough=(0.41*ridge*ridge+0.12*wobble+0.16*groove+0.15*lump+
                 0.065*(4.8*x+3.7*y+6.45*z+2.*groove).sin())*softness;
    best-rough*ramp((1.4-best.abs())*1.8)
}

// One contraction sweeps from the escape shaft towards the settlement.
// This is an imagined animal, not a physiological measurement.
pub fn phase(t:f32,z:f32)->f32 {
    let v=t+6.0-z*0.104;
    v-14.*(v/14.).floor()
}
pub fn pressure(t:f32,z:f32)->f32{
    let p=phase(t,z);
    bell((p-10.85)/1.07)
}
pub fn exposure(z:f32)->f32{0.035+0.965*ramp((-z-2.8)/5.2)}
pub fn flow(t:f32,x:f32,y:f32,z:f32,axis:u32)->f32{
    let tail=(t*1.78+z*0.13).sin();
    let dive=(t*0.31).sin();
    let squeeze=pressure(t,z);
    let eddy=(t*0.94+x*0.75+z*0.57).sin();
    let s=exposure(z);
    if axis==0 {return s*(0.36*tail+0.37*eddy+1.7*squeeze*(z*0.46).sin());}
    if axis==1 {return s*(0.3*dive+0.21*eddy+0.68*squeeze*(x+y).cos());}
    s*(0.42+0.25*tail+8.25*squeeze-1.24*bell((phase(t,z)-8.7)/0.69))
}
pub fn velocity(speed:f32,current:f32,thrust:f32,brake:f32,dt:f32)->f32 {
    let target=current*(1.-0.85*brake)+thrust*4.8*(1.-0.78*brake);
    let drag=2.18+brake*5.6;
    speed+(target-speed)*clamp01(dt*drag)
}
pub fn light(balance:f32,food:f32,cost:f32,dt:f32)->f32{
    let income=if balance<20. {1.8} else {0.18};
    (balance+income*dt+food-cost).max(0.).min(100.)
}

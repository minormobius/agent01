// Browser boundary. The only inputs that depend on platform math are sine
// waves. Keep the clock in a single period for the scalar Rattle program.
function motion(terrain,heart) {
 const phase=(time,z)=>heart.phase(time%14,z);
 const pressure=(time,z)=>heart.pressure(phase(time,z));
 function currents(t,x,y,z,out){
  const p=phase(t,z), squeeze=heart.pressure(p), s=heart.exposure(z);
  const tail=Math.sin(t*1.78+z*.13), eddy=Math.sin(t*.94+x*.75+z*.57);
  out.x=heart.across(s,tail,eddy,Math.sin(z*.46),squeeze);
  out.y=heart.vertical(s,Math.sin(t*.31),Math.cos(x+y),eddy,squeeze);
  out.z=heart.surge(s,tail,p,squeeze);
 }
 return {lumenPhase:(t,x)=>heart.lumen_phase(t%14,x),convey:heart.convey,pinch:heart.pinch,pulse:heart.pressure,
  radiance:heart.radiance,bloom:heart.bloom,drift:heart.drift,clearance:terrain.clearance,phase,pressure,currents,
  required:heart.required,velocity:heart.velocity,light:heart.light,exposure:heart.exposure};
}
module.exports={motion};

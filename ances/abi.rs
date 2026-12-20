// Only static geometry ships from rustc. The original tide equations remain
// available as an independent numerical oracle for the Rattle port.
#[allow(dead_code)]
#[path="tide/src/lib.rs"] mod tide;
#[unsafe(no_mangle)]
pub extern "C" fn clearance(x:f32,y:f32,z:f32)->f32 { tide::clearance(x,y,z) }

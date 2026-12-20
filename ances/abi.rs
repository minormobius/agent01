// The host ABI stays outside the dialect library.
#[path="tide/src/lib.rs"] mod tide;
macro_rules! export {($name:ident,$($i:ident:$t:ty),+)=> {
 #[unsafe(no_mangle)] pub extern "C" fn $name($($i:$t),+)->f32 { tide::$name($($i),+) }
}}
export!(clearance,x:f32,y:f32,z:f32);
export!(pressure,t:f32,z:f32);
export!(phase,t:f32,z:f32);
export!(flow,t:f32,x:f32,y:f32,z:f32,i:u32);
export!(velocity,v:f32,c:f32,k:f32,b:f32,d:f32);
export!(exposure,z:f32);
export!(light,l:f32,f:f32,c:f32,d:f32);

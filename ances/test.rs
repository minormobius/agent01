#[path="tide/src/lib.rs"] mod tide;
#[test]
fn all_cut_centers_are_in_water(){
 let nodes=[[0.,0.,8.],[0.,0.,-5.],[0.,0.,-13.],[-6.,-1.,-19.],[-7.,1.,-26.],[-2.,2.,-33.],[3.,1.,-36.],
  [6.,1.5,-18.],[7.,2.,-24.],[3.,-1.,-30.],[-2.,-1.,-42.],[-5.,-1.,-48.],[0.,1.,-54.],[0.,1.,-58.]];
 for path in [&[0,1,2,3,4,5,6,10,11,12,13][..],&[2,7,8,9,6][..]]{
  for pair in path.windows(2){
    let a=nodes[pair[0]];let b=nodes[pair[1]];
    for n in 0..101{let s=n as f32/100.; let p=|i:usize| a[i]+s*(b[i]-a[i]);
     assert!(tide::clearance(p(0),p(1),p(2))>1.1);}
  }
 }
}
#[test]
fn wind_and_light(){
 let mut vmax=0.0f32;
 for i in 0..1400{
   let t=i as f32/100.;
   let air=tide::flow(t,1.,-1.,-11.,2);
   vmax=vmax.max(air);
   assert!(tide::flow(t,1.,-1.,2.,2).abs()<0.35);
   let v=tide::velocity(0.,air,0.,0.,1./90.);
   let grip=tide::velocity(0.,air,0.,1.,1./90.);
   assert!(grip.abs()<=v.abs());
   assert!(tide::pressure(t,1.)>=0. && tide::pressure(t,1.)<=1.);
 }
 assert!(vmax>8.);
 for i in 0..=100{
    for gain in [0.,27.,80.]{
       for spend in [0.,8.,24.,36.,100.]{
          let light=tide::light(i as f32,gain,spend,1./90.);
          assert!((0.0..=100.).contains(&light));
       }
    }
 }
}

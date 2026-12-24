// Close-up through an eye lens. Cache the etched shell and vessel beds.
// Only the moving fronds, light organs, suspension and cast need a redraw.
const W=720,H=648,tau=2*Math.PI,{sin,cos}=Math;
const ochre='#ef9450',blue='#87ffeb',green='#ddff86';
function paint(c){
 function path(d,fill,stroke,width=1){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
 }
 function dot(x,y,r,color,ry=r,a=0){
  c.beginPath();c.ellipse(x,y,r,ry,a,0,tau);c.fillStyle=color;c.fill();
 }
 function wash(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(.25,color.slice(0,7)+'50');g.addColorStop(1,color.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
 }
 function gradient(y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
 }
 function line(x,y,a,b,color,width=1){path('M'+x+' '+y+'L'+a+' '+b,null,color,width)}
 return {path,dot,wash,gradient,line};
}
function texture(draw){
 const el=document.createElement('canvas');
 el.width=W*2;el.height=H*2;
 const c=el.getContext('2d');c.scale(2,2);c.lineCap='round';
 let seed=48035;
 draw(c,paint(c),()=>((seed=1664525*seed+1013904223>>>0)/4294967296));
 return el;
}
function wall(c,{dot,path,wash,gradient},random){
 c.fillStyle=gradient(0,H,'#150710','#132525','#073439','#2d1017');c.fillRect(0,0,W,H);
 for(let side=0;side<2;side++){
  c.save();if(side){c.translate(W,H);c.rotate(Math.PI)}
  for(let j=0;j<18;j++){
   let x=150-j*10+45*random(),y=random()*H;
   const d='M-30 '+(y-290)+' Q'+(x+300)+' '+(y-68)+' '+(x*.5)+' '+(y+76)+'T-20 '+(y+280);
   path(d,'#170a18cc','#35121c',35);path(d,gradient(y-250,490,'#210e17','#70242b','#310e25'),'#93373865',12);
   path(d,null,'#ff7d6645',2);
   for(let i=0;i<16;i++){
    let a=random()*108,b=y+(random()-.5)*240;
    path('M'+a+' '+b+'q-36 54 -27 74t-39 98',null,i%2?'#e6865359':'#440b1b7d',.8+random()*3);
   }
  }
  c.restore();
 }
 wash(310,257,370,'#097c7566');wash(382,210,250,'#1f8d8e88');
 for(let i=0;i<10000;i++){
  const x=W*random(),y=H*random();
  dot(x,y,random()**4*2.7+.15,i%3?'#f3a87e14':'#000b1d48');
 }
 c.fillStyle=gradient(0,H,'#0f050bb3','#0211154d','#05161c91','#120a12bd','#090610');c.fillRect(0,0,W,H);
}
const bulbs=[[206,233,10],[251,222,13],[301,206,12],[359,188,11],[414,181,10],[465,186,9],[510,198,8],[548,218,7],[578,242,5]];
function ancestor(c,{dot,path,gradient,line},random){
 // Fishing line and a suture still through the largest dorsal plate.
 for(let [x,y] of [[214,155],[309,107],[451,97],[542,139],[579,181]]){
  path('M'+(x+32)+' -20 Q'+(x-4)+' 71 '+x+' '+y,null,'#ffe0ad99',1.5);
  path('M'+(x+27)+' -20 Q'+(x-9)+' 71 '+x+' '+y,null,'#c27052a8',.8);
  for(let j=0;j<4;j++)dot(x+1,y-7*j,6-j*.9,'#e89268aa',2.3,-.16);
 }
 // Mouthparts and the folded swimming legs.
 for(let i=0;i<13;i++){
  let x=172+15*i,y=210-i*2.1;
  c.save();c.translate(x,y);c.rotate(i*.055-.45);
  path('M-5 0 Q-19 35 -8 68L46 108L6 59L7 0Z',gradient(0,110,'#542235','#ec8157','#75242c'),'#e6a06d',1.2);
  path('M-4 11Q-13 42 -3 65L46 108L69 119M-6 63L-25 105L-10 113M17 82L10 107L23 117',null,'#feaf72ad',1.35);
  for(let j=0;j<9;j++)line(1+4*j,72+j*3,4*j-7,93+j*3,'#ffce8761',.8);
  c.restore();
 }
 // Uropods, fans, cilia.
 for(let i=0;i<5;i++){
  c.save();c.translate(601,243);c.rotate(i*.32-.65);
  path('M0 0Q57 2 74 91Q10 84 0 0Z',gradient(0,95,'#c0876a','#a34228ba','#5c183b5e'),'#ffc080',1.6);
  for(let j=0;j<10;j++)path('M1 1 Q'+(j*5+9)+' '+(75-j*8)+' 76 91',null,'#ffca8582');
  c.restore();
 }
 for(let i=6;i>=0;i--){
  const x=[341,396,447,492,532,567,593][i],y=[139,134,137,148,166,191,218][i];
  c.save();c.translate(x,y);c.rotate((i-1)*.176);c.scale(1-i*.065,1-i*.084);
  for(let j=0;j<2;j++){
   const a=20+j*18;
   path('M'+a+' 31q-8 51 36 72q-18 -39 -13 -63Z','#b5544269','#e5a976b8',1.25);
   for(let k=0;k<7;k++)line(a+19,92,a+18+k*6,123-k*4,'#fbc4847a',1);
  }
  const plate='M-26 -31 Q3 -54 56 -41L86 -22 Q73 -13 68 25L78 46L29 62Q-16 50 -26 -31Z';
  path(plate,gradient(-49,113,'#ffe2ae','#ea955f','#9b3932','#642335','#173f42','#e3a262'),'#ffc787',1.7);
  path('M-7 -38Q48 -48 74 -24L54 -26Q37 -15 -7 -26Z','#ffdf9c72');
  for(let j=0;j<26;j++){
   const a=j*2.1;
   path('M'+a+' -33q-9 28 12 78',null,j%4?'#f6be844b':'#511125a1',.8);
  }
  path('M55 -39 Q30 -11 57 43L77 46 M49 -36Q37 -17 46 2',null,'#ffce87b8',2);
  dot(36,35,8,'#220f1d',5);
  for(let k=0;k<45;k++)dot(random()*60,random()*67-32,random()*1.8,'#fff0b956');
  c.restore();
 }
 // Carapace. Each rib follows the dome rather than the screen axes.
 const head='M101 146L178 156Q277 79 375 102Q324 150 374 199Q278 185 219 255Q166 248 151 208L155 174Z';
 path(head,gradient(91,170,'#ffcd92','#cc7140','#ab3b2f','#5b2228','#15353e','#a95544'),'#ffcd8b',2);
 c.save();c.clip(new Path2D(head));
 for(let i=0;i<42;i++){
  const x=172+i*5;
  path('M'+x+' 95 Q'+(x-85)+' 178 '+(x+79)+' 266',null,i%4?'#ffaf7845':'#faac6a7a',i%4?1:2);
 }
 for(let i=0;i<1300;i++){
  const x=155+random()*220,y=99+random()*150;
  dot(x,y,random()**3*2.9+.22,i%2?'#ffe5ad44':'#35132744');
 }
 path('M162 167Q253 95 369 103Q302 113 214 157Z','#ffe1a781');
 path('M213 210C258 161 262 191 322 157S345 100 369 107M230 199Q251 165 249 146M267 181Q303 155 302 123M275 178L322 182',null,'#66232c',3);
 c.restore();
 path('M103 145Q167 135 183 150Q271 79 376 102',null,'#ffcc93',1.5);
 for(let j=0;j<11;j++)path('M'+(101+j*7)+' '+(145+j*.45)+'l-3 -6l9 6','#ffc587');
 // A glassy, empty eye with the off-centre image of the lamp.
 dot(162,182,33,'#9e4936');dot(158,180,29,'#e99c61');dot(158,179,26.5,'#110e19');
 dot(158,182,23,'#163239');dot(155,179,19,'#060912');
 dot(148,165,10,'#b5edceac',4,-.4);dot(167,191,3.5,blue);dot(162,195,2,'#fff9ba');
 for(const d of ['M147 196Q42 164 19 331Q-6 447 147 490','M152 201Q67 203 45 326Q16 481 266 495','M153 217Q47 260 88 357Q122 422 207 393','M168 220Q118 253 116 338T288 429']){
  path(d,null,'#44121d',3);path(d,null,'#f7ac75',1.3);
 }
 for(const [x,y,r] of bulbs){
  dot(x,y,r+6,'#e29356',r+5);dot(x,y,r+4,'#381525');
  dot(x,y,r+2,'#237470');dot(x,y,r,blue);
 }
}
function shell(c,{path,dot,gradient},random){
 path('M11 491Q344 645 701 487Q542 685 117 599Z',gradient(470,145,'#de7548','#c5573a','#6a2131','#35131a'),'#f8b66b',3);
 for(let i=0;i<72;i++){
  const x=12+9.5*i,y=495+75*sin(Math.PI*i/72);
  path('M'+x+' '+y+'q12 37 -33 144',null,i%3?'#ffc1766b':'#351421',i%3?2:7);
 }
 for(let i=0;i<190;i++){
  const x=random()*675+18,y=492+75*sin((x-16)*Math.PI/680);
  dot(x,y+random()*12,random()**2*9,i%3?'#ffcd779c':'#984636',2+random()*8,x/320);
 }
 c.fillStyle=gradient(530,118,'#0d071000','#100810');c.fillRect(0,530,W,118);
}
function sprig(c,{dot,line},x,y,a,size,color,ripe){
 c.save();c.translate(x,y);c.rotate(a);c.scale(size,size);
 // Two valves, a central seam and rows of pores.
 dot(0,0,8.7,'#092c2c',18);
 dot(0,0,8,color,17);dot(0,0,6.3,ripe?'#78ac25':'#168355',15);
 for(let j=-3;j<=3;j++){
  const k=6-.32*j*j;
  line(-k,j*3,k,j*3,color,1);
 }
 line(0,-14,0,14,'#e4ff9e',1.2);dot(0,-3,2,'#fbffba',3);c.restore();
}
function orchard(c,body,tray,pens,t,farm,glow){
 const {path,dot,line,wash}=pens,level=Math.max(0,farm.growth),day=farm.growth>=0;
 const ripe=level===1;
 c.save();c.translate(0,2.6*sin(t*.91));c.drawImage(body,0,0,W,H);
 c.globalCompositeOperation='lighter';
 for(let [x,y,r] of bulbs){
  const w=.83+.17*sin(3*t+x);
  wash(x,y,48*w*Math.pow(glow,.32),'#36e6bf87');dot(x,y,r*w,'#bdfff5');
  c.globalAlpha=.36;wash(x,y+48,108,'#00cfb143');c.globalAlpha=1;
 }
 c.restore();
 for(let i=0;i<farm.broods;i++){
  let x=[131,370,574][i]+28*sin(t*.88+2*i),y=326+21*cos(1.8*t+i);
  c.save();c.translate(x,y);c.rotate(.19*cos(1.8*t+i));
  if(cos(t*.88+2*i)>0)c.scale(-1,1);
  // The new watch still swims. Its legs beat in a travelling wave.
  const sweep=sin(t*5+i)*5;
  path('M-21 -2Q-56 -16 -62 9M-20 2Q-40 3 -46 24',null,'#ffc988',1.3);
  for(let j=0;j<8;j++){
   const a=-18+j*4;
   const b=a+sin(8*t+i+j*.72)*4;
   path('M'+a+' 2L'+b+' 13l6 4',null,'#ffd797',1.5);
  }
  dot(-10,0,17,'#d87446',9,-.12);dot(-21,-3,5,'#271321');dot(-22,-4,2,'#ffc9a1');
  for(let j=0;j<6;j++){
   const a=5+5*j,b=j*j*sweep*.04;
   dot(a,b,5,j%2?'#f6b971':'#c9824f',7-j*.7);
   dot(a,b+3,2.7,blue);
  }
  for(let j=-1;j<=1;j++)dot(37,sweep+j*3,8,'#ef976f',2.3,j*.41+sweep*.05);
  c.restore();
  wash(x,y,67,'#67fff3da');
 }
 c.save();c.globalCompositeOperation='lighter';
 wash(361,506,150+263*level,ripe?'#a5ed324a':'#20fa805a');
 c.restore();
 const color=ripe?green:'#7df6ae';
 for(let i=0;i<41;i++){
  const x=53+((i*17)%41)*15.3,phi=7.15*i;
  const root=484+76*sin((x-10)*Math.PI/695)+10*sin(phi);
  const height=(35+18*sin(phi)+level*(106+31*sin(phi*2)))*(1+.24*sin(x/216));
  const n=3+Math.floor(height/20);
  let a=x,b=root;
  for(let j=1;j<=n;j++){
   const progress=j/n;
   const u=x+progress*(19*sin(phi+.93*t+progress)+height*.13*sin(.83*t+progress*3.3));
   const v=root-progress*height;
   line(a,b,u,v,i%3?'#469b61':'#93cf57',2);
   const s=(.31+.54*(day?.36+level*.64:.08))*(1-.24*progress);
   sprig(c,pens,(a+u)/2,(b+v)/2,Math.atan2(u-a,b-v),s,color,ripe);
   if(j%2===1&&level>.28){
    const dir=(i+j)%3?1:-1;
    sprig(c,pens,u+dir*8,v-3,dir*1.05,s*.68,color,ripe);
   }
   a=u;b=v;
  }
  if(day&&i%2){
   wash(a,b,26+level*26,ripe?'#d6f934a4':'#53f78a74');
   dot(a,b,2+4*level,ripe?'#fffdb4':blue);
  }
 }
 c.drawImage(tray,0,0,W,H);
}
function stream(c,pens,net){
 const {path,dot,line,wash,gradient}=pens,t=net.elapsed;
 for(let i=0;i<35;i++){
  const x=92+(i*153.87)%522+39*sin(t*.81+i);
  const y=(t*145+i*177)%1040-210;
  path('M'+x+' '+y+'q34 94 12 229',null,'#93eed71f',i%3?1:3);
 }
 for(const {x,y,bad,spin} of net.items){
  c.save();c.translate(x*W,y*H);c.rotate(spin);
  if(bad){
   wash(0,0,65,'#ff512786');
   path('M-21 21Q-12 -20 18 -28L10 -6L22 -10L3 17L-3 11Z',gradient(-22,48,'#ffa46b','#db4f35','#541228'),'#ffab76',2.5);
   for(let j=0;j<5;j++)line(-9+j*3,-5-j*3,3+j*3,8-j*3,'#fca075',1.7);
  }else{
   wash(0,0,77,'#9eff42ab');
   for(let i=-1;i<=1;i++)sprig(c,pens,i*21,2*cos(i*3),1.63,.98,green,true);
  }
  c.restore();
 }
 const x=W*net.x,y=H*.77;
 c.save();c.translate(x,y);c.rotate((net.aim-net.x)*.6);
 const color=net.clog?'#ff845d':'#a2ffef';
 path('M-100 0Q-66 136 0 119Q73 123 100 0Z','#131420aa',ochre,3);
 for(let i=0;i<13;i++){
  let j=15*i-90;
  path('M'+j+' 0Q'+(j*.69+33)+' 75 '+(j*.24)+' 117M'+j+' 0Q'+(j*.69-33)+' 75 '+(j*.24)+' 117',null,'#ffc18d9e',1.7);
 }
 for(let i of [-1,1]){
  line(99*i,0,176*i,188,'#d37a54',7);line(99*i,0,176*i,188,'#ffcb91',1.5);
 }
 dot(0,0,105,'#71332a',19);dot(0,0,101,color,16);dot(0,0,95,'#0c1e21',12);
 if(net.clog)path('M-75 -3L17 -7L64 6L-74 3Z','#ff916a');
 for(let i=-4;i<=4;i++)dot(i*21,14-9*(i/4)**2,4,'#fff7cd');
 wash(0,0,90,net.clog?'#d4493155':'#69ffde45');c.restore();
}
export function illustration(canvas){
 const c=canvas.getContext('2d',{alpha:false}),pens=paint(c);
 const bg=texture(wall),body=texture(ancestor),tray=texture(shell);
 c.scale(canvas.width/W,canvas.height/H);c.lineCap='round';
 return function draw(t,farm,glow,net){
  c.drawImage(bg,0,0,W,H);
  for(let i=0;i<170;i++){
   const x=(i*157.8+31*sin(i+t*.4))%W,y=(17.1*i+(i%7+1)*t*(net?18:3))%H;
   pens.dot(x,y,i%4*.6+.5,i%3?'#95ffe04e':'#ffc67351',net?4:1.7);
  }
  if(net)stream(c,pens,net);
  else orchard(c,body,tray,pens,t,farm,glow);
 };
}

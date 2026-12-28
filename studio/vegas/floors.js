import {rng,gold,cream,lit,red,bronze,teal,ink} from './hall-kit.js'
import {seat,shop,chandelier,palm,crowd,column,lantern} from './fixtures.js'
const pi=Math.PI
const carpet=0x762643
function palette({site,level}){
 const seed=Math.abs(site.osm)+level
 return [red,teal,0x4c305f,0x1b3c65,0x984257,0x594632,0x98351e][seed%7]
}
function perimeter(k,m,h,c,open=false){
 const {w,l}=m
 for(const d of [-1,1]){
  k.box(d*(w+.11),h/2,0,.22,h,l*2,c)
  k.box(0,h/2,d*(l+.1),w*2,h,.2,c)
  for(const y of [.18,h-.47,h-.24]){
   k.box(d*(w-.04),y,0,.15,.12,l*2,gold,-.72)
   k.box(0,y,d*(l-.05),w*2,.12,.19,gold,-.72)
  }
 }
 if(!open)k.box(0,h+.14,0,2*w,.28,2*l,c)
}
function rug(k,x,z,w,l,c){
 k.box(x,.012,z,w,.024,l,c)
 for(const d of [-1,1]){
  k.box(x+d*(w/2-.13),.03,z,.045,.011,l-.18,gold)
  k.box(x,.03,z+d*(l/2-.13),w-.18,.011,.045,gold)
 }
}
function bar(k,m,x,z,d,c,width=4){
 const {block}=m
 k.box(x,.58,z,1,1.16,width,c)
 k.box(x,1.19,z,1.29,.14,width+.16,cream)
 k.box(x,.26,z,.92,.13,width+.06,gold,-1)
 k.box(x+1.25*d,1.7,z,.28,3.4,width,ink)
 for(const y of [1.34,1.97,2.6]){
  k.box(x+d*1.12,y,z,.49,.07,width,gold,-1)
  for(let i=0;i<width*3;i++){
   const u=z-width/2+i/3+.16
   k.drum(x+d*1.03,y+.19,u,.079,.35,[gold,red,teal][i%3],1)
   k.drum(x+d*1.03,y+.42,u,.034,.14,lit,1.36)
  }
 }
 for(let i=-1;i<=1;i++)seat(k,x-d,z+width*.31*i,c,-d*pi/2)
 block(x,z,3.03,width+.2)
}
function slots(k,m,x,z,d,n,c){
 for(let j=0;j<n;j++){
  const a=z+1.09*(j-(n-1)/2)
  k.box(x,1.1,a,.89,2.2,1.02,ink)
  k.box(x-.55*d,.9,a,.64,.16,.98,gold,-1)
  k.box(x-.46*d,1.53,a,.1,1.04,.88,c,1.4)
  k.box(x-.53*d,1.49,a,.07,.39,.86,0x210d2e)
  for(const h of [-1,1])k.box(x-.52*d,1.5,a+h*.45,.06,1.24,.045,lit,1.72)
  for(let i=-1;i<=1;i++){
   k.orb(x-.578*d,1.5,a+.252*i,.056,.132,.102,(j+i)%3?lit:red,1.52)
   k.drum(x-.76*d,.99,a+.22*i,.053,.05,0x96ffdf,1.45)
  }
  k.orb(x,2.25,a,.13,.15,.14,red,1.64)
  seat(k,x-1.34*d,a,c,-d*pi/2)
 }
 m.block(x-d*.47,z,2.39,n*1.09)
}
function blackjack(k,m,x,z,d,c){
 k.drum(x,.5,z,.29,1,gold,-1)
 k.orb(x,.91,z,1.28,.17,1.28,bronze)
 k.drum(x,1.056,z,1.21,.06,c===teal?0x2a4867:0x046649)
 k.ring(x,1.091,z,.95,gold,-1)
 for(let i=-2;i<=2;i++){
  const a=i*.57,u=x-d*Math.cos(a)*1.62,b=z+Math.sin(a)*1.62
  seat(k,u,b,c,-d*(pi/2-a))
  for(let j=0;j<2;j++){
   k.box(x-d*Math.cos(a)*.72,1.103+j*.01,z+Math.sin(a)*.72+j*.15,.18,.012,.117,cream,1,a*d)
   k.drum(x-d*Math.cos(a)*.94,1.124+j*.06,z+Math.sin(a)*.94,.064,.046,j?red:cream)
  }
 }
 m.block(x-.28*d,z,3.46,3.68)
 m.spot(x-d*2.55,z,'Play at Flamingo','game',d*pi/2,1.95)
}
function casino(k,m,c,rand){
 const {site,w,l,block,shared}=m
 const light=site.key==='luxor'?gold:0xeab482
 m.stone=[.44,.25,.3]
 perimeter(k,m,6.65,0x472934)
 rug(k,0,0,4,l*2-5,c)
 for(let i=-Math.floor(l/6)+1;i<=Math.floor(l/6)-1;i++){
  const z=i*6
  if(i%2===0||site.key==='cosmo')chandelier(k,0,5.75,z,site.key==='cosmo'?1.85:1.26)
  for(const d of [-1,1]){
   const x=w*.48*d
   column(k,d*(w-1),z,6.65,.33,light)
   block(d*(w-1),z,1,1)
   if(shared&&Math.abs(z)<10){
    bar(k,m,x,z,d,c)
    k.sign(i?'TRATTORIA':'RESTAURANT ROW',x-d*.77,3.02,z,4,.52,-d*pi/2)
   }else if((i+(d===1?1:0))%2)slots(k,m,x,z,d,4,rand()>.5?red:0x4378dc)
   else blackjack(k,m,x,z,d,c)
  }
  for(let j=0;j<3;j++){
   const r=.23+j*.15
   k.ring(0,6.57,z,r+1.86,light,j===1?1.48:-1)
  }
 }
 for(const d of [-1,1]){
  const title=shared?(d===1?'THE  VENETIAN':'THE  PALAZZO'):site.name.toUpperCase()
  k.sign(title,0,4.44,d*(l-.25),Math.min(12,w*1.55),1.21,d===1?pi:0)
  for(let j=-2;j<=2;j++)k.box(j*w*.32,6.46,0,.114,.09,2*l,lit,1.37)
  palm(k,(w-1.3)*d,l-2,1.35);block((w-1.3)*d,l-2,1.33,1.33)
 }
}
function bouquet(k,x,z,n,s){
 for(let i=0;i<n;i++){
  const a=i*2.4,r=Math.sqrt(i/n)*s,y=.49+1.58*(1-r/s)
  k.orb(x+Math.sin(a)*r,y,z+Math.cos(a)*r,.235,.228,.228,[0xff87ab,0xf3304c,0xffb358,0x45814b,cream][i%5],.92)
 }
}
function gallery(k,m,c,rand){
 const {site,w,l,block}=m
 const lush=['bellagio','flamingo','wynn','encore'].includes(site.key),egypt=site.key==='luxor'
 perimeter(k,m,10,egypt?0xe3a74f:0xc18568,true)
 const names=['CAFFÈ','JEWELS','PARFUMS','THE LOUNGE','GELATO','BOUTIQUE','ARTS','GALLERIA']
 const n=Math.max(3,Math.floor((2*l-4)/5.4)),span=(2*l-4)/n
 for(const d of [-1,1]){
  for(let i=0;i<n;i++){
   const z=-l+2+span*(i+.5)
   shop(k,d*w,z,d,span-.25,names[(i+(d===1?3:0))%names.length],c,!egypt)
   column(k,d*(w-2.6),z-span/2,8,.39,egypt?gold:cream)
   block(d*(w-2.6),z-span/2,1.07,1.07)
   for(let j=-1;j<=1;j++)k.box((w-.19)*d,6.22,z+j*1.54,.27,2.58,1.18,teal)
   for(const y of [4.26,7.94,9.96])k.box(d*(w-1.4),y,z,3.72,.22,span,cream)
   if(i%2===0){
    k.box(0,8.15,z,2*w,.16,.2,gold)
    chandelier(k,0,7.23,z,1.2)
   }
  }
  block(d*(w-.24),0,.65,l*2)
 }
 for(let z=-l+9;z<l-7;z+=8){
  if(egypt){
   k.box(0,.35,z,3,.7,3,bronze)
   k.cone(0,3.2,z,1.23,5,gold,-1)
  }else{
   k.drum(0,.32,z,1.79,.64,bronze)
   k.drum(0,.66,z,1.87,.12,gold,-1)
   if(lush)bouquet(k,0,z,137,1.65)
   else palm(k,0,z,1.83)
   for(const d of [-1,1])lantern(k,1.72*d,1.53,z)
  }
  block(0,z,3.66,3.66)
 }
 for(const d of [-1,1])k.sign(site.name.toUpperCase(),0,5.35,d*(l-.33),10,1.25,d>0?pi:0)
}
function skyline(k,m,rnd){
 const h=m.level*3.5
 for(const d of [-1,1]){
  for(let i=-16;i<=16;i++){
   const depth=92+rnd()*34,top=(rnd()*rnd()*74-h)*.48,z=i*4
   k.box(depth*d,top-54,z,5.8,108,3.92,0x192044)
   for(let j=0;j<24;j++){
    if(rnd()<.43)continue
    k.box((depth-3)*d,top-j*1.36,z, .12,.4,2.6,rnd()>.4?0xffbe69:0x6bd5f3,1.24)
   }
   k.box((depth-3)*d,top,z,.22,.18,3.92,i%3?0xdf4188:0x45f8ff,1.7)
  }
  for(let j=0;j<72;j++)k.orb((38+rnd()*20)*d,rnd()*28,rnd()*108-54,.068,.076,.087,cream,1.4)
 }
}
function bed(k,m,x,z,d,c){
 const b=(u,y,v,w,h,l,t,f)=>k.box(x+u,y,z+d*v,w,h,l,t,f)
 b(0,.24,0,2,.48,2.28,bronze);b(0,.59,0,2.06,.34,2.31,0xffefce)
 b(0,.76,.69,2.09,.11,.63,c)
 b(0,1,-1.17,2.47,1.82,.13,c)
 b(0,1.95,-1.16,2.51,.08,.14,gold,-1)
 for(const i of [-1,1]){
  k.orb(x+i*.5,.87,z-d*.72,.47,.19,.32,cream)
  b(i*1.53,.28,-.85,.63,.56,.63,bronze)
  k.drum(x+i*1.53,.86,z-d*.85,.043,.59,gold,-1)
  k.drum(x+i*1.53,1.24,z-d*.85,.23,.32,lit,1.77)
 }
 m.block(x,z,2.1,2.45);m.block(x,z-.95*d,3.67,.65)
}
function suites(k,m,c,rnd){
 const {w,l,block,level}=m
 m.stone=[.62,.38,.36]
 skyline(k,m,rnd)
 k.box(0,3.41,0,2*w,.22,l*2,0x885b57)
 for(const d of [-1,1])k.box(0,1.65,l*d,w*2,3.31,.16,c)
 rug(k,0,0,2.49,l*2,c)
 for(let j=0;j<5;j++){
  const z=-16+j*6.3+3.15
  k.drum(0,3.26,z,.29,.065,lit,1.36)
  k.drum(0,3.26,z+2.9,.15,.065,lit,1.36)
  for(const d of [-1,1]){
   const x=1.46*d, number=level*100+1+2*j+(d===1?1:0)
   const wall=(x,z,w,l,t)=>{k.box(x,1.65,z,w,3.3,l,t);block(x,z,w,l)}
   wall(5.7*d,z-3.15,8.6,.17,0x9c6959)
   wall(x,z-1.91,.14,2.48,0xb47a64)
   wall(x,z+1.91,.14,2.48,0xb47a64)
   for(const a of [-1,1])k.box(x,1.34,z+.69*a,.27,2.68,.12,gold,-1)
   k.box(x,2.99,z,.18,.62,1.5,bronze)
   k.sign(String(number),x-d*.1,1.56,z+1.16,.69,.35,-d*pi/2)
   k.box(9.91*d,.37,z,.18,.73,6.3,bronze)
   for(const u of [-3,-1.52,0,1.52,3])k.box(d*9.91,1.97,z+u,.16,2.69,.083,gold)
   for(const a of [-1,1])for(let i=0;i<4;i++)k.drum(9.69*d,1.69,z+a*(2.28+i*.19),.153,3.36,c)
   const clr=[teal,c,carpet][(number+level)%3]
   rug(k,d*6,z,6.9,4.96,clr)
   bed(k,m,d*5.77,z-1.71,1,clr)
   wall(d*3.04,z+1.07,2.98,.11,0x985641)
   k.box(d*2.18,.5,z+2.62,1.14,1,.81,cream)
   k.orb(d*2.18,1,z+2.62,.34,.068,.26,teal)
   k.box(d*2.18,1.78,z+2.98,1.26,1.21,.12,0x87b9ca)
   block(d*2.18,z+2.62,1.14,.86)
   k.box(d*6.29,.43,z+2.71,2.73,.86,.61,bronze)
   k.box(d*6.29,1.69,z+2.96,1.94,1.11,.15,ink)
   k.box(d*6.29,1.69,z+2.862,1.77,.98,.04,teal)
   block(d*6.29,z+2.71,2.73,.61)
   seat(k,d*8.48,z+1.67,clr,d*.65);block(d*8.48,z+1.67,.75,.73)
   k.drum(6*d,3.24,z,.55,.1,lit,1.34)
   if(j===4&&d===1){
    m.spot(0,z,'Suite '+number,()=>{},pi/2,1.65)
    m.points.at(-1).room=[3.1,z,pi/2]
   }
  }
 }
 for(const d of [-1,1]){
  k.box(d*5.68,1.65,15.5,8.6,3.3,.19,c)
  block(d*5.68,15.5,8.6,.19)
 }
 Object.assign(m.spawn,{x:3,z:12.25,yaw:1.31,pitch:-.12})
}
function auditorium(k,m,c){
 const {w,l}=m
 perimeter(k,m,12,0x311326)
 k.box(0,.46,-l+4,27,.92,8,bronze);m.block(0,-l+4,27,8)
 k.box(0,5.9,-l+.35,20,9,.38,ink)
 for(let j=-12;j<=12;j++){
  const y=3+2.2*Math.sin(j*.53)
  k.box(j*.78,y/2+4,-l+.63,.59,y,.25,j%2?0xe83e79:0x39d1d7,1.52)
 }
 k.sign(m.site.name.toUpperCase(),0,3,-l+.8,16,1.3)
 for(let i=0;i<12;i++){
  const z=-11+2.42*i
  for(const d of [-1,1]){
   for(let j=0;j<9;j++)seat(k,d*(2+j*1.17),z,c)
   m.block(d*6.68,z,10.1,.85)
   lantern(k,d*(w-.47),3.62,z)
  }
 }
}
function utility(k,m,c,rand){
 const {w,l,kind,block}=m,planes=kind==='hangar'
 perimeter(k,m,planes?12:4.81,0x44414a)
 m.stone=[.37,.38,.43]
 for(const d of [-1,1]){
  for(let z=-18;z<=18;z+=6){
   column(k,11*d,z,planes?12:4.8,.43,0x998d82)
   block(11*d,z,1.05,1.05)
   k.box(4*d,planes?11.73:4.6,z,4,.11,.23,0xe0fffb,1.65)
   if(planes){
    if(z%12)continue
    k.orb(6*d,1.52,z,3.46,.79,.76,cream)
    k.orb(4*d,1.87,z,1.11,.48,.64,teal)
    k.box(6*d,1.39,z,1.44,.17,9,cream)
    k.box(8.96*d,2.02,z,.86,1.66,.13,red)
    k.box(6*d,1.56,z,6,.18,1.44,red)
    for(const n of [-1,1])k.orb(6*d,.45,z+n,.24,.52,.24,ink)
    block(6*d,z,1.65,9);block(6*d,z,7,1.65)
   }else{
    for(const off of [0,3]){
     const a=z+off,x=7.5*d
     k.box(x,.022,a-1.5,5.38,.04,.13,cream)
     if(rand()>.7)continue
     k.box(x,.67,a,4.54,.79,1.96,[teal,c,red,cream,ink][Math.floor(rand()*5)])
     k.box(x+d*.24,1.27,a,2.42,.67,1.76,ink)
     for(const side of [-1,1]){
      k.box(x-d*2.3,.76,a+.69*side,.076,.22,.39,lit,1.25)
      for(const f of [-1,1])k.orb(x+side*1.48,.36,a+f*.91,.38,.38,.22,ink)
     }
     block(x,a,4.7,2.04)
    }
   }
  }
 }
 k.sign(planes?'FLIGHT DECK':'P  /  '+m.level,0,2.67,-l+.12,4,.9)
}
function room(k,m,c,rand){
 const {w,l,kind,block}=m
 perimeter(k,m,4.2,0x87574b)
 if(kind==='home'){
  bed(k,m,-w*.48,-l+1.64,1,c)
  rug(k,0,0,5,4,teal)
  k.box(w-.74,.47,0,1.24,.73,3.7,c)
  k.box(w-.28,.92,0,.35,1.16,3.8,c);block(w-.74,0,1.34,3.8)
  k.box(-w+.29,1.59,0,.18,1.39,2.26,ink)
  for(let j=-1;j<=1;j++){
   k.box(w*.55+1.14*j,.5,-l+.52,1.1,1,.91,cream)
   k.box(w*.55+1.14*j,2.2,-l+.2,1.1,.76,.41,c)
  }
  block(w*.55,-l+.52,3.5,1.05)
 }else if(kind==='chapel'){
  rug(k,0,0,2.6,2*l-2,c)
  for(let z=-l+4;z<l-4;z+=1.77)for(const d of [-1,1]){
   const x=w*.57*d
   k.box(x,.39,z,w*.56,.44,.64,bronze)
   k.box(x,.84,z+.3,w*.56,.98,.11,bronze)
   block(x,z,w*.56,.85)
  }
  k.box(0,2.4,-l+.36,.22,2.51,.23,lit,1.5);k.box(0,2.8,-l+.36,1.64,.21,.23,lit,1.5)
 }else{
  const shopfront=kind==='shop'
  if(shopfront||kind==='cafe')bar(k,m,-w+1.85,-l+4,-1,c,5)
  for(let j=-l+2.7;j<l-3;j+=4.46){
   for(const d of [-1,1]){
    if(d===-1&&j<-l+8&&kind!=='office')continue
    if(shopfront){
     shop(k,d*w,j,d,4.24,['SILK','CASHMERE','GOLD','DESIGN'][Math.floor(rand()*4)],c)
     block(d*(w-.23),j,.52,4.23)
    }
    const x=(shopfront?w*.5:Math.max(2.93,w*.61))*d
    if(kind==='cafe'){
     k.drum(x,.42,j,.11,.84,bronze);k.drum(x,.88,j,.72,.1,cream)
     for(const a of [-1,1]){
      seat(k,x,j+a*1.04,c,a===1?0:pi)
      k.drum(x,.959,j+a*.43,.19,.04,gold)
     }
     k.drum(x,1.1,j,.073,.4,lit,1.35)
    }else{
     k.box(x,.39,j,1.28,.78,2.3,bronze);k.box(x,.81,j,1.42,.1,2.49,cream)
     if(shopfront)for(let i=-1;i<=1;i++)k.box(x,1.1,j+i*.72,.55,.48,.56,i?c:gold)
     else{seat(k,x+d,j,ink,d*pi/2);k.box(x,1.39,j,.14,.76,1.16,ink)}
    }
    block(x,j,2.43,2.88)
   }
  }
  k.sign(m.site.name,0,2.38,-l+.2,Math.min(7,w*1.42),1)
 }
 for(let z=-l+3;z<l-1;z+=5.5)k.drum(0,4.09,z,.44,.11,lit,1.5)
}
function expo(k,m,c){
 const {l,w}=m
 m.stone=[.47,.42,.48]
 perimeter(k,m,8,0x60515c)
 const aisles=Math.max(0,Math.floor((l-7)/7))
 for(let i=-aisles;i<=aisles;i++){
  for(let d of [-1,1]){
   const z=i*7,x=d*Math.min(7.8,w-3)
   k.box(x,1.76,z,5.75,3.52,.14,c)
   k.box(x+d*2.85,1.76,z+1.5,.15,3.52,3,c)
   k.box(x,.69,z+1.4,3.4,1.38,.83,bronze)
   k.sign('EXPO   /   '+(m.level*100+5+i*2+d),x,2.86,z+.16,4,.61)
   m.block(x,z+1.46,5.8,3.12)
   k.box(d*w*.5,7.9,z,w*.82,.18,.18,lit,1.53)
  }
 }
 k.sign(m.site.name,0,4,-l+.24,Math.min(14,w*1.62),1.62)
}
function arcade(k,m,rand){
 const {w,l,block}=m
 perimeter(k,m,5.6,0x271931)
 const colors=[0x03bbef,0xff1c62,0xf49513,0x4ce5ac,0x934dff]
 k.sign('P I N B A L L    /    H A L L   O F   F A M E',0,3.47,-l+.14,13,1.48,0,'#35072c','#ffcab0')
 for(const d of [-1,1]){
  for(let row=0;row<3;row++){
   const x=d*(3.7+4.25*row)
   k.box(x-d*1.7,5.48,0,.08,.16,2*l,colors[row],1.52)
   for(let j=-6;j<=6;j++){
    const z=j*2.74
    const c=colors[Math.floor(rand()*colors.length)]
    k.box(x,1.05,z,1.45,.47,.84,ink)
    k.box(x,.85,z,1.52,.096,.87,c,1)
    k.box(x+d*.57,1.72,z,.28,1.12,.95,ink)
    k.box(x+d*.41,1.82,z,.056,.72,.85,c,1.31)
    k.box(x+d*.409,1.92,z,.066,.41,.69,ink)
    k.ring(x,1.3,z,.22,c,1.42)
    for(const a of [-1,1]){
     for(const b of [-1,1])k.box(x+b*.57,.44,z+a*.34,.061,.88,.067,gold,-1)
     k.box(x,1.31,z+a*.39,1.46,.065,.061,gold,-1)
     k.drum(x+.13*d,1.34,z+a*.19,.093,.09,lit,1.37)
     k.box(x-.46*d,1.34,z+a*.16,.07,.055,.23,c,1.6,-a*d*.41)
    }
    for(let a=-1;a<=1;a++)k.orb(x+d*.36,1.92,z+a*.2,.047,.12,.069,a?lit:c,1.53)
    k.orb(x-d*.25,1.38,z+.14,.07,.07,.07,cream,1.35)
    block(x,z,1.52,.96)
   }
  }
 }
 for(let j=-5;j<=5;j++)k.box(0,5.44,j*4,2.7,.06,.09,colors[(j+5)%5],1.72)
}
function station(k,m,c){
 const {w,l,block}=m
 perimeter(k,m,6.3,0x383943)
 k.sign(m.site.name.toUpperCase(),0,3.5,-l+.12,10,1.2)
 for(const d of [-1,1]){
  k.box(d*5.33,.021,0,.34,.042,l*2,0xffcb45,1.04)
  k.box(d*10.35,.029,0,9.2,.058,l*2,ink)
  block(d*10.35,0,9.2,l*2)
  for(let j=-1;j<=1;j++){
   const z=j*13,x=8*d
   k.box(x,1.64,z,3.6,3.12,12.8,cream)
   k.box(x,1.96,z,3.65,1.55,12.65,ink)
   k.box(x,.92,z,3.67,.28,12.67,teal)
   for(const side of [-1,1]){
    k.box(x,1.68,z+side*3.58,3.7,2.94,2.13,c)
    for(const a of [-1,1])k.box(x,1.93,z+side*3.58+a*.5,3.75,1.49,.81,ink)
    k.box(x,1.04,z+6.43,2.73,.12,.1,lit,1.57)
   }
  }
  for(let j=-4;j<=4;j++){
   k.box(4.25*d,6.16,j*5,.3,.17,4.72,lit,1.61)
   if(j%2===0)continue
   column(k,2.72*d,j*5,6.3,.28,gold)
   block(2.72*d,j*5,.62,.62)
  }
 }
}
export function build(root,k,map){
 const {site,level,kind,l}=map
 const c=palette(map),rand=rng(site.osm+level*656)
 if(kind==='casino')casino(k,map,c,rand)
 else if(kind==='suite')suites(k,map,c,rand)
 else if(kind==='gallery'||kind==='mall')gallery(k,map,c,rand)
 else if(kind==='hangar'||kind==='garage')utility(k,map,c,rand)
 else if(kind==='theater')auditorium(k,map,c)
 else if(kind==='expo')expo(k,map,c)
 else if(kind==='arcade')arcade(k,map,rand)
 else if(kind==='station')station(k,map,c)
 else room(k,map,c,rand)
 if(['mall','casino','gallery','expo'].includes(kind)){
  const x=kind==='casino'?1.39:2.73
  return crowd(root,[[x,-l+4,l-6],[-x,-l+4,l-4],[x+.24,-l*.62,l-7],[-x+.34,-l*.7,l*.7]])
 }
}

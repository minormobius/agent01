import {kin,lights} from './neighbours.js';
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const {sin,cos}=Math;
function bead(x,y,r,color='#ffeeb3',cls=''){
 return '<g class="'+cls+'" transform="translate('+x+' '+y+')"><circle r="'+r*6+'" fill="url(#shineHalo)" color="'+color+'"/><circle r="'+r+'" fill="'+color+'"/><circle r="'+r*.52+'" fill="#fffbd7"/></g>';
}
const defs=`<defs>
<radialGradient id="shineHalo"><stop stop-color="currentColor" stop-opacity=".86"/><stop offset=".34" stop-color="currentColor" stop-opacity=".24"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>
<radialGradient id="burrow"><stop stop-color="#125351"/><stop offset=".58" stop-color="#102f35"/><stop offset="1" stop-color="#150a16"/></radialGradient>
<linearGradient id="nacre" x2="0" y2="1"><stop stop-color="#f2c488"/><stop offset=".24" stop-color="#d06a44"/><stop offset=".67" stop-color="#732d37"/><stop offset="1" stop-color="#311320"/></linearGradient>
<linearGradient id="ivory" x2=".2" y2="1"><stop stop-color="#fff0c5"/><stop offset=".54" stop-color="#bd8050"/><stop offset="1" stop-color="#521d28"/></linearGradient>
<linearGradient id="night" x2="0" y2="1"><stop stop-color="#0a0f1d"/><stop offset=".56" stop-color="#692933"/><stop offset="1" stop-color="#0d1017"/></linearGradient>
<pattern id="etch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-23)"><path stroke="#ffe699" opacity=".35" stroke-width=".9" d="M0 0V4"/></pattern>
</defs>`;
function plate(h,body,label){
 return `<svg viewBox="0 0 520 ${h}" role="img" aria-label="${label}">${defs}
 <rect width="520" height="${h}" fill="url(#burrow)"/>
 ${repeat(2,i=>`<g transform="translate(${520*i} 0) scale(${i?-1:1} ${h/400})">
 ${repeat(8,j=>`<path fill="url(#night)" stroke="#a94e41" stroke-opacity=".5" stroke-width="1.3" d="M${132-j*15} -6 C-39 102 ${127-j*14} 154 ${54-j*7} 246 S${105-j*14} 352 ${98-j*10} 411H-20V-8Z"/>`)}
 <path stroke="#f89069" stroke-width="1.5" fill="none" opacity=".45" d="M0 112Q55 170 25 240T49 385M22 147Q46 216 0 264M12 265Q37 277 3 319M36 355L62 376"/>
 </g>`)}
 ${repeat(135,i=>`<circle cx="${260+Math.sin(i*6.9)*239}" cy="${h*(.5+.49*sin(47*i))}" r="${.3+i%7*.18}" fill="${i%3?'#aedba5':'#fca14d'}" opacity="${.18+i%4*.11}"/>`)}
 ${body}</svg>`;
}
function festoon(x,y,w,d,n,color){
 return `<path d="M${x} ${y}q${w*.5} ${d*2} ${w} 0" fill="none" stroke="#cb9266" stroke-width="1.2"/>
 ${repeat(n,i=>{let a=(i+1)/(n+1),b=x+a*w,c=y+4*d*a*(1-a),l=7+i%3*3;return `<path d="M${b} ${c}v${l}" stroke="#ffb77d"/>`+bead(b,c+l,2.4,color)})}`;
}
function shell(i){
 const color=kin[i].color;
 return `<g stroke="#f0b274" stroke-width="1">
 <path d="M-46 -20L-73 -122M-32 -25L-25 -142M50 -28L41 -113" stroke="#af7448" fill="none"/>
 <path d="M-92 22Q-37 44 85 23Q55 57 -62 48Z" fill="url(#ivory)"/>
 ${repeat(5,j=>`<g transform="translate(${-30-j*11} ${j*j*1.3-9}) rotate(${-j*15})"><ellipse rx="${22-2*j}" ry="${31-j*3.4}" fill="url(#nacre)"/><ellipse rx="${18-2*j}" ry="${31-j*3.4}" fill="url(#etch)"/></g>`)}
 <path d="M-39 11Q-59 -53 16 -53Q54 -54 66 -15L103 -5L58 -3Q39 41 -34 22Z" fill="url(#nacre)"/>
 ${repeat(8,j=>`<path d="M${-32+9*j} ${-42-9*sin(.39*j)}q-22 39 2 76" fill="none" stroke="url(#ivory)" stroke-width="3.1"/>`)}
 <path d="M-46 -21Q-6 -77 63 -24Q11 -41 -46 -12Z" fill="url(#ivory)"/>
 <ellipse cx="36" cy="-16" rx="24" ry="23" fill="#301622" stroke="#ba714d" stroke-width="4"/>
 <circle cx="36" cy="-16" r="19" fill="#0a141b"/>
 <ellipse cx="36" cy="-16" rx="14" ry="16" fill="url(#shineHalo)" color="${color}"/>
 <path d="M35 -34V2M18 -15h37M52 1Q115 3 84 -69M57 -2Q123 8 107 61" fill="none" stroke-width="1.4"/>
 <path d="M-18 31V2Q-6 -17 7 2V31Z" fill="#281520"/>
 <path d="M-18 24V31H7V24" fill="none" stroke="${color}"/>
 </g>${bead(36,-16,6,color,'knock')}${festoon(-62,10,51,9,4,color)}
 ${repeat(4,j=>`<path d="M${j*17-21} 40q0 13 -9 19t-3 14" stroke="#de906d" stroke-width="2" fill="none"/>`) }`;
}
function shrine(s,selected=-1){
 return `<path d="M-112 62L-76 44L-55 -36L0 -112L55 -36L76 44L112 62Z" fill="url(#night)" stroke="#ce916d"/>
 ${repeat(4,j=>`<path d="M-108 ${58+j*10}Q0 ${67+j*10} 108 ${58+j*10}L${116+j*3} ${67+j*10}H${-116-j*3}Z" fill="url(#ivory)" stroke="#632535"/>`)}
 ${repeat(2,j=>`<g transform="scale(${j?-1:1} 1)">
 ${repeat(4,k=>`<path d="M${-96+16*k} 58Q${-113+k*16} -28 0 ${-115+k*18}Q${-89+14*k} -22 ${-74+k*15} 53Z" fill="url(#ivory)" stroke="#f4ca88" stroke-width=".9"/>`)}
 <path d="M-125 51Q-135 -12 -88 -64Q-108 -15 -86 56Z" stroke="#bc7751" fill="url(#nacre)"/>
 ${repeat(7,k=>bead(-111+k*1.8,36-k*10,1.9,'#ffb96a'))}</g>`)}
 <path d="M0 -143Q-35 -91 0 -59Q35 -91 0 -143Z" fill="url(#nacre)" stroke="#efc884"/>
 ${bead(0,-94,9,s.supper?'#caffe3':'#ffc36d','knock')}
 ${kin.map((p,i)=>`<g transform="translate(${(i-1.5)*46} ${i===0||i===3?6:-6})">
 <path d="M-17 42Q-19 20 -21 1Q-27 -27 0 -39Q27 -26 21 1L18 42Z" stroke="${i===selected?p.color:'#dd9e61'}" stroke-width="${i===selected?3:1.3}" fill="url(#nacre)"/>
 ${repeat(4,n=>`<path d="M-17 ${10+n*7}q16 8 34 0" fill="none" stroke="#ebb97a"/>`)}
 <ellipse rx="13" ry="16" cy="-9" stroke="#ffce97" fill="#120d19"/>
 <g class="${i===selected?'answering':''}">${bead(0,-9,lights(s)[i]?10:2,p.color,lights(s)[i]?'knock':'')}</g></g>`).join('')}`;
}
export function villageArt(s){
 let art=festoon(28,5,464,38,16,'#ed9b4c');
 for(const y of [136,337])art+=`<g stroke="#bd8252" fill="none">
 <path stroke-width="5" d="M0 ${y}Q250 ${y+73} 520 ${y}"/>
 <path d="M0 ${y-14}Q250 ${y+51} 520 ${y-14}"/>
 ${repeat(41,i=>`<path stroke-width="1.8" d="M${i*13} ${y+36*sin(i*.0785)}l-3 -18"/>`)}</g>`;
 art+=festoon(62,268,396,38,14,'#fe8b54');
 for(let i=0;i<4;i++)art+=`<g transform="translate(${i%2?418:102} ${i<2?106:306}) scale(${i%2?-.85:.85} .85)">${shell(i)}</g>`;
 art+='<g transform="translate(260 215) scale(.8)">'+shrine(s)+'</g>';
 return plate(410,art,'Four inhabited shells and a temple built across two bridges');
}
export function templeArt(s,index){
 return plate(308,festoon(8,0,504,76,18,'#ffa251')+
  '<g transform="translate(260 175) scale(1.17)">'+shrine(s,index)+'</g>','Four ancestral shells set into a vault of jaws');
}
function portrait(i){
 const color=kin[i].color;
 let prop=[
  '<path d="M-45 -42q-38 -35 -9 -33q15 3 9 33q-3 -54 15 -41t-15 41" fill="#98ce70" stroke="#cdffb3"/>',
  '<ellipse cx="-59" cy="-36" rx="37" ry="18" fill="#bd563a" stroke="#efbb7a"/><path d="M-106 -24Q-67 -34 -18 -36" stroke="#ffe49a" stroke-width="5"/>',
  '<path d="M-2 -33q49 74 -46 103q67 -45 22 -108" fill="#3fe3fc80" stroke="#baffff"/>'+repeat(12,j=>bead(-20+25*sin(j*3.6),45+16*cos(j*4),2.2,color)),
  '<path d="M-99 -22L-106 -64L-78 -42L-67 -74L-50 -43L-27 -62L-25 -26Z" fill="url(#ivory)" stroke="#ffe18c"/>'+bead(-67,-47,5,color)
 ][i];
 return `<g stroke="#ffcd88" fill="none" stroke-width="1.8">
 <path d="M-82 1Q-213 -22 -210 69M-77 7Q-193 -10 -159 90M-98 -4Q-191 -92 -239 -52" />
 ${repeat(8,j=>`<path d="M${-74+j*11} 12l-8 33l26 ${21-j}l-15 -28Z" fill="url(#ivory)"/>`)}
 ${repeat(5,j=>`<path transform="rotate(${j*17-31} 115 30)" d="M115 30Q137 -17 178 9Q143 38 115 30Z" fill="url(#nacre)"/>`)}
 ${repeat(7,j=>`<g transform="translate(${11+(6-j)*17} ${(6-j)**2*.84}) rotate(${6*(6-j)})">
 <ellipse rx="${12+j*1.5}" ry="${11+j*3.5}" fill="url(#nacre)"/>
 <path d="M0 3q0 28 25 39L14 19" fill="url(#ivory)"/></g>`)}
 <path d="M-139 -24L-93 -21Q-65 -46 21 -32Q-3 -7 19 15L-63 34L-100 1Z" fill="url(#nacre)"/>
 <path d="M-130 -23L-85 -16Q-42 -37 15 -30L-14 4L-68 24Z" fill="url(#etch)" stroke="none"/>
 ${repeat(6,j=>`<path d="M${-47+j*10} -32q-19 33 9 51" opacity=".56"/>`)}
 <circle cx="-84" cy="-7" r="19" fill="#140f1c" stroke-width="4"/>
 <ellipse cx="-91" cy="-14" rx="6.1" ry="4.3" fill="#d9fff9" stroke="none"/>
 <circle cx="-76" cy="1" r="3" fill="${color}" stroke="none"/></g>
 ${prop}
 <g class="replyGlow">${repeat(9,j=>bead(-60+j*19,20-6*sin(.48*j),5.7-j*.25,color))}</g>`;
}
function ornaments(goods){
 let out='';
 if(goods&1)out+=repeat(6,i=>`<path d="M${53+i*12} 0v${48+16*sin(i)}" stroke="#e9a35b"/>${bead(53+i*12,48+16*sin(i),5,'#ffb657')}`);
 if(goods&2)out+=repeat(9,j=>`<path d="M${421+j*10} 0q${12*sin(j)} 41 0 77t5 ${45+48*sin(j)}" stroke="#84c479" fill="none" stroke-width="7" stroke-dasharray="11 2"/>`);
 if(goods&4)out+='<path d="M26 100Q153 242 295 165Q170 292 26 100Z" fill="url(#etch)" stroke="#f9bf77" stroke-width="2"/>';
 return out;
}
export function houseArt(s,i){
 const color=kin[i].color;
 let art=festoon(17,0,487,35,12,color);
 art+=`<g opacity=".74">${repeat(2,k=>`<g transform="translate(${520*k} 0) scale(${k?-1:1} 1)">${repeat(6,j=>`<path d="M${5+15*j} 258Q${-35+j*13} 83 ${132+12*j} -16Q${j*9} 122 ${27+j*16} 277Z" fill="url(#nacre)" stroke="#eca965"/>`)}</g>`)}</g>`;
 if(i===0)art+=ornaments(s.goods);
 if(i===1)art+=repeat(4,j=>`<g transform="translate(${56+j*26} ${181+17*sin(j)})"><rect x="-10" width="20" y="-22" height="46" rx="3" fill="url(#ivory)"/>${repeat(11,n=>`<path d="M-12 ${-15+n*3}l24 2" stroke="#8c3426" stroke-width="2"/>`)}</g>`);
 if(i===2)art+=repeat(41,j=>bead(409+54*sin(j*2)*Math.sqrt(j/41),164+46*cos(j*2)*Math.sqrt(j/41),4,'#ffa860'));
 if(i===3)art+=repeat(4,j=>`<path d="M${62+j*23} 38v122" stroke="#dd9453"/>`+bead(62+j*23,164-j*8,7,kin[j].color));
 art+=`<g transform="translate(268 122)"><g class="listening">${portrait(i)}</g></g>`;
 return plate(240,art,kin[i].name+' at home in '+kin[i].home);
}
export function tableArt(s){
 let art=ornaments(s.goods)+festoon(15,-5,490,36,14,'#f8b761');
 art+=`<path d="M24 174Q260 221 496 174L423 237H108Z" stroke="#ffd185" stroke-width="3" fill="url(#nacre)"/>`;
 for(let i=0;i<4;i++)art+=`<g transform="translate(${70+i*125} ${108+24*cos(i*2)}) scale(${i<2?-.34:.34} .34)"><g class="listening" style="animation-delay:-${i}s">${portrait(i)}</g></g>${bead(88+i*114,167+14*sin(i),9,kin[i].color)}`;
 return plate(240,art,'Miri, Sedge, Pip and Orr sharing a meal in your window');
}

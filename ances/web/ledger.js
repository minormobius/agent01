import {stations,routes} from './navigation.js';

// Pip's chart shares its junctions with the pilot's route finder.
function passage(){
 const figure=document.createElement('figure'),ns='http://www.w3.org/2000/svg';
 const svg=document.createElementNS(ns,'svg');
 svg.setAttribute('viewBox','0 0 420 154');
 svg.setAttribute('role','img');svg.setAttribute('aria-label','Both branches of the first fork rejoin and lead to the bowel. Four side passages are blind.');
 function mark(kind,attrs,label=''){
  const n=document.createElementNS(ns,kind);
  for(const [key,v] of Object.entries(attrs))n.setAttribute(key,v);
  n.textContent=label;svg.append(n);
 }
 const point=i=>[26+(11-stations[i].z)*5.17,76+stations[i].x*5.6];
 for(let pass=0;pass<2;pass++){
  for(let j=routes.length-1;j>=0;j--){
   const color=j<2?'#9af8e2':'#ce6f65';
   mark('polyline',{points:routes[j].map(i=>point(i).join(',')).join(' '),fill:'none',
    stroke:color,opacity:pass?1:.12,'stroke-width':pass?1.6:11,'stroke-linejoin':'round','stroke-linecap':'round'});
  }
 }
 for(const i of [0,3,7,19,20]){
  const [cx,cy]=point(i);
  mark('circle',{cx,cy,r:i===19?6:3,stroke:i===19?'#ffb86a':'#9af8e2',fill:'#1e1014','stroke-width':2});
 }
 for(const [x,y,label] of [[7,57,'NEST'],[117,61,'FORK'],[316,104,'NARROWS'],[370,57,'GUT']])
  mark('text',{x,y,fill:'#ffd69e','font-size':11,'letter-spacing':1.5,'font-family':'monospace'},label);
 const note=document.createElement('figcaption');
 note.textContent='Pip’s chart  /  The gold ring marks the narrowest crossing to the bowel.';
 figure.append(svg,note);
 return figure;
}
const pages=[
 ['The lease',
  'Grandmother is the three rooms above the east bridge. Six families sleep in her. We get the one behind her good eye.',
  'I remember the morning they took the soft parts out. The cutters gave us the first bowl. Then my sister and I had to sit on the roof, kicking, until the last of the red came off our feet.',
  'The roof is ours for as long as we keep a lamp in the window. Last week I slept through my watch. Someone had already chalked a name on the door.'],
 ['What a light buys',
  'A light is a bead of oil, small enough to hold under the tongue. It will keep a nursery lamp burning for one beat of the big heart. I can burn it in my belly instead.',
  'A hard kick costs eight. Pip charges twenty-four to show a stranger through the cuts. I asked how she set her price. She opened her pouch and let me count the eggs.',
  'There are forty-one.'],
 ['The second funeral',
  'Grandmother lived forty-one tides. On the eighty-third tide after her death, my sister and I put a new cord through her back. We raised her another inch so the tops of the crop would stop burning.',
  'At school they measure us in a dark room. The brightest children get two bowls. The dim ones learn to mend the nets.',
  'Our family has been trying to save up for her second funeral. Every year we get a little closer. Every year there is another mouth.'],
 ['The school of wind',
  'When I was little, Father tied a hair through my belt and let me swim out past the teeth. I was to raise a hand when I felt the whale move.',
  'I raised it every time the wind came. He kept shaking his head. On the fifth try I noticed the crumbs going the wrong way. Both my feelers bent towards the cut. I raised my hand.',
  'He pulled in the hair with a whole heartbeat to spare.'],
 ['A mortgage',
  'The clerk measures me from the hinge of my jaw to the tip of my tail. She taps my back twice with a pick. I have never heard my own shell from the outside.',
  'She offers up to twenty-eight lights today in exchange for my body when I die. If I go to sea I can buy it back for what I borrowed, plus eight.',
  'My sister puts her mark beneath mine. Whatever I cannot pay, she will.'],
 ['The Cornerstones',
  'The four who stopped the wind have been dead so long that their names are shorter than ours. Nel. Brin. Ila. Toll.',
  'Orr says the first words we ever spoke were directions. Come in. Hold fast. I am here. Remember. He makes us practise with our eyes shut, belly against belly, so we know how to say them if our lights go out.',
  'Tonight I carried a bowl to the floor. Something on the other side tapped twice.'],
 ['Salt',
  'The old cuts close as the whale heals. Every morning the miners eat their way back to work. Sometimes a shaft opens into yesterday’s shaft and they find their own footprints in the pink.',
  'The miners say you can always find the way home by following the heart. Last night I asked Pip what you follow when you want to leave.',
  'She touched the tips of her feelers to mine and held them there until we could feel the faint, cold pull from the left.'],
 ['The other bank',
  'As a child I thought the dark at the mouth was the sky. Then a green chain crossed it sideways. Behind the chain I saw a vein.',
  'The left bank is warm. Swim up that way and you can feel the rough edges of the whale’s last meal. Straight across is the great blind bag where our old skins collect.',
  'On the right, everything goes the same way. Pip says the sea lies past the last ring of muscle. She will take me as far as the light.'],
 ['Proof of passage',
  'Pip scratched the two cuts into the soft side of a shell. “Even where the cuts run thinnest, even when the walls kiss my whiskers, there’s room for one of us.”',
  '“Then why doesn’t everybody leave?”',
  '“I said there was room.”']
];
export function ledger(){
 const $=id=>document.getElementById(id);
 const d=$('book');let i=0;
 function show(n){
  i=(n+pages.length)%pages.length;
  $('number').textContent='The shell ledger   /   '+(i+1)+' of '+pages.length;
  $('chapter').textContent=pages[i][0];
  $('sheet').replaceChildren(...pages[i].slice(1).map(t=>{let p=document.createElement('p');p.textContent=t;return p}));
  if(i===pages.length-1){
   $('sheet').prepend(passage());
   $('sheet').append($('proofNote').content.cloneNode(true));
  }
  d.scrollTop=0;
 }
 function deepLink(){
  if(location.hash==='#passage'){show(pages.length-1);if(!d.open)d.showModal()}
 }
 addEventListener('hashchange',deepLink);deepLink();
 d.addEventListener('close',()=>{if(location.hash==='#passage')history.replaceState(null,'',location.pathname+location.search)});
 $('read').onclick=()=>{show(i);d.showModal()};
 $('close').onclick=()=>d.close();
 $('prev').onclick=()=>show(i-1);$('next').onclick=()=>show(i+1);
 d.onkeydown=e=>{if(e.key==='ArrowRight')show(i+1);if(e.key==='ArrowLeft')show(i-1)};
}

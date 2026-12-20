const pages=[
 ['The lease',
  'Grandmother is the three rooms above the east bridge. Six families sleep in her. We get the one behind her good eye.',
  'I remember the morning they took the soft parts out. The cutters gave us the first bowl. Then my sister and I had to sit on the roof, kicking, until the last of the red came off our feet.',
  'The roof is ours for as long as we keep a lamp in the window. Last week I slept through my watch. Someone had already chalked a name on the door.'],
 ['What a light buys',
  'A light is a bead of oil, small enough to hold under the tongue. It will keep a nursery lamp burning for one beat of the big heart. I can burn it in my belly instead.',
  'A hard kick costs eight. Pip charges twenty-four to show a stranger through the cuts. I asked how she set her price. She opened her pouch and let me count the eggs.',
  'There are forty-one.'],
 ['The school of wind',
  'When I was little, Father tied a hair through my belt and let me swim out past the teeth. I was to raise a hand when I felt the whale move.',
  'I raised it every time the wind came. He kept shaking his head. On the fifth try I noticed the crumbs going the wrong way. Both my feelers bent towards the cut. I raised my hand.',
  'He pulled in the hair with a whole heartbeat to spare.'],
 ['A mortgage',
  'The clerk measures me from the hinge of my jaw to the tip of my tail. She taps my back twice with a pick. I have never heard my own shell from the outside.',
  'She offers up to twenty-eight lights today in exchange for my body when I die. If I go to sea I can buy it back for what I borrowed, plus eight.',
  'My sister puts her mark beneath mine. Whatever I cannot pay, she will.'],
 ['Salt',
  'The old cuts close as the whale heals. Every morning the miners eat their way back to work. Sometimes a shaft opens into yesterday’s shaft and they find their own footprints in the pink.',
  'The miners say you can always find the way home by following the heart. Last night I asked Pip what you follow when you want to leave.',
  'She touched the tips of her feelers to mine and held them there until we could feel the faint, cold pull from the left.']
];
export function ledger(){
 const $=id=>document.getElementById(id);
 const d=$('book');let i=0;
 function show(n){
  i=(n+pages.length)%pages.length;
  $('number').textContent='The shell ledger   /   '+(i+1)+' of '+pages.length;
  $('chapter').textContent=pages[i][0];
  $('sheet').replaceChildren(...pages[i].slice(1).map(t=>{let p=document.createElement('p');p.textContent=t;return p}));
  d.scrollTop=0;
 }
 $('read').onclick=()=>{show(i);d.showModal()};
 $('close').onclick=()=>d.close();
 $('prev').onclick=()=>show(i-1);$('next').onclick=()=>show(i+1);
 d.onkeydown=e=>{if(e.key==='ArrowRight')show(i+1);if(e.key==='ArrowLeft')show(i-1)};
}

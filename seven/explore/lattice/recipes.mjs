import {random,words} from './lattice.mjs'
// Canonicalize rotations, reversal and renaming of the three layer offsets.
// The generated list therefore varies more than the chosen starting layer.
function canonical(w){
 const rotations=[]
 for(const word of [w,Array.from(w).reverse().join('')])for(let i=0;i<w.length;i++){
  const t=word.slice(i)+word.slice(0,i),names=Array.from(new Set(t))
  rotations.push(Array.from(t,c=>'ABC'[names.indexOf(c)]).join(''))
 }
 return rotations.sort()[0]
}
let catalog
export function recipes(seed,spread,count=24){
 if(!catalog)catalog=[...new Set(Array.from({length:8},(_,i)=>words(5+i)).flat().map(canonical))]
 const pool=catalog.slice(),rng=random(seed),out=[]
 for(let i=0;i<count;i++){
  let word=pool.splice(Math.floor(rng()*pool.length),1)[0]
  if(rng()<.5)word=Array.from(word).reverse().join('')
  let j=Math.floor(rng()*word.length);word=word.slice(j)+word.slice(0,j)
  const [a,b,skew]=[[3,3,0],[3,4,1],[3,2,2],[5,2,4],[4,4,0]][i%5]
  out.push({word,a,b,skew,seed:(seed+i)%1000000,spread})
 }
 return out
}

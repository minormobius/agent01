// Run the owner's unmodified zero-age solver for the two adjacent masses
// bracketing the analogue. Input roots differ only in their eps4.json grid.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const [src,alt]=process.argv.slice(2);
const load = (root, path) => import(pathToFileURL(resolve(root, 'four/atom', path)));
const G=1e-17, s=1.7, gyr=3.15576e16;
const target=JSON.parse(readFileSync(resolve(src,'four/papers/p2/data/lifetimes.json'))).ours.thGyr;
async function bracket(root) {
  const {fourNet,firstStar}=await load(root,'tools/mainseq.mjs');
  const {toPinned,nextPinned,rhoOf,teff}=await load(root,'js/mainseq.js');
  const o=fourNet(G,s,'ladder',1);
  const initial=firstStar(o,o.Mch);
  const upper=toPinned({...o,M:o.Mch},initial);
  if (!upper.ok) throw Error(upper.why);
  const lower=nextPinned({...o,M:.8*o.Mch},upper.p,q=>upper.f(q*o.Mch));
  if (!lower.ok) throw Error(lower.why);
  const row=(m,star)=>{
    const rho=rhoOf(4,star.Pc,star.Tc,o.comp);
    return {m,Tc:star.Tc,rhoc:rho,L:star.L,Teff:teff(4,star),R:star.R,thGyr:o.th(rho,star.Tc)/gyr};
  };
  const lo=row(.8,lower), hi=row(1,upper);
  const w=Math.log(target/lo.thGyr)/Math.log(hi.thGyr/lo.thGyr);
  if (!(w>=0 && w<=1)) throw Error('Missing bracket');
  const sun=Object.fromEntries(Object.keys(lo).map(k=>[k,Math.exp((1-w)*Math.log(lo[k])+w*Math.log(hi[k]))]));
  return {lo,hi,sun};
}
const posted=await bracket(src), comparison=await bracket(alt);
const change_pct=Object.fromEntries(Object.keys(posted.sun).map(k=>[k,100*(comparison.sun[k]/posted.sun[k]-1)]));
console.log(JSON.stringify({G,s,target,posted,comparison,change_pct},null,2));

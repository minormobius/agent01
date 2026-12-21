// Diagnostic only. Call the pinned JS solver without modifying it and locate its last bracket.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const src = path => resolve(process.argv[2], 'four', path);
const get = path => JSON.parse(readFileSync(src(path)));
const { model } = await import(pathToFileURL(src('fusion/js/net4.js')));
const check = get('papers/p2/data/eps4check.json'), E = get('fusion/eps4.json');
const near = (a, x) => a.reduce((i,y,j)=>Math.abs(Math.log(y/x))<Math.abs(Math.log(a[i]/x))?j:i,0);
const X0 = { '1-1': .75, '2-4': .25 }, target = .375;
const out = [];
for (const p of [...check.points,check.corner]) {
  const T=E.T[near(E.T,p.T)], rho=E.rho[near(E.rho,p.rho)], m=model(p.s);
  const r=m.run({ T, rhoX:rho/p.rhoRef, X0, fuel:'1-1', until:.5, tmax:1e22, maxSteps:4000 });
  const y0=m.toY(X0), h=m.idx['1-1'], [a,b]=r.snaps.slice(-2);
  const power = (Y,t) => m.species.reduce((q,v,i)=>q+(y0[i]-Y[i])*(938.783*v.Z+939.565*v.N-v.B),0)
                         *1.602176634e-13/(1.66053906660e-27*t);
  const w=(a.Y[h]-target)/(a.Y[h]-b.Y[h]), t=a.t+w*(b.t-a.t), Y=a.Y.map((x,i)=>x+w*(b.Y[i]-x));
  const eps=power(b.Y,b.t);
  if (!(w>=0 && w<=1 && Number(b.t.toPrecision(5))===p.now.th && Number(eps.toPrecision(5))===p.now.eps))
    throw new Error('Replay mismatch at '+T);
  out.push({name:p===check.corner?'hot':String(p.s),steps:r.snaps.length-1,stop:r.stop,
    previous_s:a.t,previous_H:a.Y[h],stop_s:b.t,stop_H:b.Y[h],stop_eps:eps,linear_s:t,linear_eps:power(Y,t)});
}
console.log(JSON.stringify(out,null,2));

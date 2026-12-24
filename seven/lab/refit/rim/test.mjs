// Unit tests for the generated page, independent of a browser and the network.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'

const html=readFileSync(new URL('../../../frame/index.html', import.meta.url),'utf8')
const source=html.split('<script>')[1].split('</script>')[0]
class Element {
  constructor(text,value) {
    this.textContent=text
    this.value=value
    this.style={setProperty(k,v){this[k]=v}}
    this.children=[]
    this.classList={toggle:(key,on)=>{this[key]=on}}
    this.clientWidth=139
    this.clientHeight=105
  }
  addEventListener(){}
  setAttribute(k,v){this[k]=v}
  append(el){this.children.push(el)}
  replaceChildren(...items){this.children=items}
  get selectedIndex(){return this.children.findIndex(c=>c.value==this.value)}
  focus(){}
  scrollIntoView(){}
  getContext(){
    return {
      createImageData:(w,h)=>({data:new Uint8ClampedArray(4*w*h)}),
      putImageData:img=>{this.pixels=img.data},
      measureText:text=>({width:text.length*9}),
      save(){},restore(){},scale(){},fill(){},stroke(){},beginPath(){},moveTo(){},lineTo(){},
      arc(){},fillText(){},fillRect(){},setLineDash(){}
    }
  }
}
const byId=new Map([...html.matchAll(/\bid="(.*?)"/g)].map(m=>[m[1],new Element()]))
const location={hash:''}
const ctx=vm.createContext({
  assert, console, document:{getElementById:id=>byId.get(id),createElement:()=>new Element(),querySelector:()=>new Element()},
  window:{addEventListener(){},devicePixelRatio:1}, Option:Element,location,history:{replaceState:(a,b,url)=>{location.hash=url}},
  clearTimeout(){},cancelAnimationFrame(){},requestAnimationFrame(cb){cb()},ResizeObserver:class{observe(){}}
})
vm.runInContext(source,ctx)
vm.runInContext(`
assert.equal(total,2112)
assert.equal(selected.i,409)
assert.equal(stars.length,385)
assert.equal(new Set(stars.map(s=>s.i)).size,385)
assert.equal(completed,269)
assert.equal(changes.length,21)
assert.equal(new Set(changes.flatMap(s=>s.delta.map(t=>t.join()))).size,total-2085)
assert.equal(el('map').children.length,385)
assert.equal(el('d0').textContent.trim().split(' ').pop(),'0.394279')
for(const k of ['barriers','context','measure','reset'])el(k).onclick()
for(const k of ['barriers','context','measure'])el(k).onclick()
el('grow').onclick()
assert.equal(el('angle').value,'-2.893')
assert.ok(el('r1').good && !el('r0').good)
for(let a=-90;a<=90;a++){
 el('angle').value=a
 el('angle').oninput()
 assert.ok(!el('r0').good)
}
el('actual').onclick()
assert.ok(el('r1').good)
el('trial').onclick()
assert.equal(selected.i,251)
assert.equal(location.hash,'#crossing-251')
assert.ok(selected.models.every(m=>m.cut&&m.P.length===9))
el('barriers').onclick()
assert.ok(!obstacles)
el('more').onclick()
assert.equal(location.hash,'#test-251')
assert.equal(tests.length,19)
for(const s of tests){
 showTrial(s)
 for(const m of selected.models){
  assert.ok(m.values.some(x=>x<0))
  for(const p of m.P.slice(0,3))assert.ok(Math.abs(Math.hypot(...sub(p,m.P[3]))-1)<1e-9)
 }
}
el('latest').onclick()
assert.equal(selected.labels[1],total)
assert.equal(selected.i,262)
assert.equal(selected.labels[0],2111)
location.hash='#travel'
navigate()
assert.equal(location.hash,'#travel')
assert.equal(selected.i,262)
assert.match(el('bound').textContent,/0.062/)
assert.equal(el('distribution').children.length,88)
for(const [v,n] of [[10,87],[40,83],[250,52],[500,10],[800,0]]){
 el('radius').value=v
 el('radius').oninput()
 assert.equal(el('distribution').children.filter(b=>b.above).length,n)
 assert.ok(el('moves').textContent.startsWith(n?'At least '+n+' ':'No movement'))
}
for(const s of [...changes,...stars]){
 select(s)
 assert.equal(selected.i,s.i)
 for(const [j,m] of selected.models.entries()){
  assert.ok([...m.labels,...m.T.flat()].every(k=>m.P[k]?.length===3))
  assert.equal(m.T.filter(t=>t.includes(m.labels[0])).length,m.count)
  assert.ok(el(j?'mesh':'oldmesh').pixels.some(v=>v>0))
 }
 assert.equal(selected.models[1].count-selected.models[0].count,s.delta.length)
}
el('map').children[0].onclick()
assert.equal(mode,'all')
el('more').onclick()
assert.equal(selected.i,stars[1].i)
for(const key of ['#gain-410','#rim-254','#test-251']){
 location.hash=key
 navigate()
 assert.equal(selected.i,+key.split('-')[1])
 assert.equal(location.hash,key)
}
console.log('385 sites, 21 gains, 38 trial positions, slider and links passed')
`,ctx)

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {point,frame,width,radius,wrap,length as L} from '../vegas/ribbon.js'

const map=JSON.parse(readFileSync(new URL('../vegas/assets/city.json',import.meta.url)))
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0)
const near=(a,b,epsilon=1e-7)=>assert.ok(Math.abs(a-b)<epsilon,a+' vs '+b)
test('one half turn reverses local height and lateral offset, two restore both',()=>{
 for(let i=-50;i<=50;i++){
  const s=i*L/41
  for(const [x,y] of [[0,0],[-23,1.76],[800,112],[-34,350]]){
   near(distance(point(s,x,y),point(s+L,-x,-y)),0)
   near(distance(point(s,x,y),point(s+2*L,x,y)),0)
  }
  near(dot(frame(s).up,frame(s+L).up),-1)
  near(dot(frame(s).forward,frame(s+L).forward),1)
 }
 assert.equal(wrap(-1,2*L),2*L-1)
 assert.equal(wrap(L),0)
})
test('camera basis stays orthonormal at joins, through the underside and back',()=>{
 for(let s=0;s<=2*L;s+=5){
  const {up,right,forward,origin}=frame(s)
  for(const v of [up,right,forward])near(dot(v,v),1)
  near(dot(up,right),0)
  near(dot(up,forward),0)
  near(dot(forward,right),0)
  near(distance(origin,point(s)),0)
  near(distance(origin,point(s+1)),1)
  assert.ok(width(s)<radius)
 }
})
test('centreline, local widths and vertical lengths are in metres',()=>{
 assert.equal(map.length,L)
 assert.equal(map.landmarks.strat[2],350)
 assert.equal(map.landmarks.wheel[2],167.6)
 assert.equal(Object.keys(map.landmarks).length,22)
 for(const [x,s,h] of Object.values(map.landmarks)){
  assert.ok(s>=0&&s<L&&Math.abs(x)<width(s,x))
  near(distance(point(s),point(s,x)),Math.abs(x))
  near(distance(point(s,x,2),point(s,x,2+h)),h)
 }
})
test('finite city geometry and a clear walking corridor',()=>{
 assert.equal(map.buildings.length,1149)
 assert.equal(map.roads.length,2934)
 for(const [h,xy] of map.buildings){
  assert.ok(xy.length>=6&&xy.length%2===0&&h>0&&h<=350)
  for(let i=0;i<xy.length;i+=2){
   const x=xy[i],s=xy[i+1]
   assert.ok(Math.abs(x)>=31&&Math.abs(x)<=width(s,x)+1&&s>=0&&s<=L)
  }
 }
})

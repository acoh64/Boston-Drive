import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {world} from '../river/map.js'
import {rims,parseRim,unpack,lowered,paintIntervals} from '../../streets/rim.js'
import {paving} from '../../streets/asphalt.js'
import {nearby} from '../../nearby.js'

const {scene,g}=await world()
const {hypot,abs,round,max}=Math
const buf=gunzipSync(readFileSync(new URL('../../dist/curbs.bin',import.meta.url)))
const cbuf=buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length)
const curbs=rims(scene,g,cbuf)
const atS=(s,t,d=0)=>{const p=paving(s,t);return {x:p.x-s.dz*d,z:p.z+s.dx*d,dx:s.dx,dz:s.dz}}
const uv=(q,p)=>[(p.x-q.x)*q.dx+(p.z-q.z)*q.dz,(p.z-q.z)*q.dx-(p.x-q.x)*q.dz]
function meetR(p,q,minOverlap=.01){
 for(const [a,b] of [[p,q],[q,p]]){
  const [x,z]=uv(a,b),u=abs(a.dx*b.dx+a.dz*b.dz),v=abs(a.dx*b.dz-a.dz*b.dx)
  if(abs(x)>a.h+u*b.h+v*b.w-minOverlap||abs(z)>a.w+u*b.w+v*b.h-minOverlap)return false
 }
 return true
}

const zebra=[],strokes=[],bars=[],grid=nearby([],17)
for(const s of g.segments){
 const a=s.paint
 if(!a)continue
 for(const i of [0,3]){
   const d=i?s.len-.01*a[i]:a[i]*.01
   if(a[i]){
    const item={...atS(s,d),w:paving(s,d).w-.302,h:1.04,s}
    zebra.push(item);grid.add(item)
   }
   if(a[i+1]){
    const d=i?s.len-.01*a[i+1]:.01*a[i+1]
    const {w}=paving(s,d)
    bars.push({...atS(s,d,s.road.o?0:(i?1:-1)*w*.5),w:w*(s.road.o?1:.5)-.196,h:.152,s})
   }
 }
 const l=a[2]*.01,r=s.len-a[5]*.01
 if(r>l&&s.w>3.145){
   for(const dir of s.w>=4.42?[0,1,-1]:[0])paintIntervals(a.gaps||[],l,r,(l,r)=>{
    const t=(l+r)*.5
    const d=dir*(paving(s,t).w-.37)
    const shift=s.pave?s.pave.k+dir*s.pave.m:0
    const length=hypot(1,shift)
    strokes.push({...atS(s,t,d),dx:(s.dx-s.dz*shift)/length,dz:(s.dz+s.dx*shift)/length,w:.074,h:length*(r-l)*.5,s})
   })
 }
}
const conflicts=items=>{
 const hits=[]
 for(const a of items)for(const t of grid.within(a.x,a.z,hypot(a.h,a.w)+13)){
  if(a===t)continue
  if(meetR(a,t,.03))hits.push([round(a.x),round(a.z),a.s.road.n,t.s.road.n])
 }
 return hits
}

for(const rows of [zebra,bars,strokes])assert.deepEqual(conflicts(rows),[])
assert(zebra.length>13000&&bars.length>4000&&strokes.length>18000)
// The Broadway / Medford split used to generate a pair of converging
// shoulder stripes right through eastbound and northbound traffic.
const split=g.segments.filter(s=>s.road.n==='Broadway'&&s.road.o&&hypot(s.a.x+2418.9,s.a.z+4819.4)<.2)
assert(split.length)
for(const s of split){
 assert(s.paint.left&&s.paint.right)
 for(const flank of [s.paint.left,s.paint.right])paintIntervals(flank,s.paint[2]*.01,s.len-s.paint[5]*.01,()=>assert.fail('Shoulder across Broadway'))
}
assert(g.segments.filter(s=>s.paint?.left||s.paint?.right).length>4600)
const posts=nearby(g.corners.nodes.flatMap(q=>q[5].map(([x,z,,kind])=>({x:x*.01,z:z*.01,r:kind===2?.36:.205}))),9)
const allPads=[]
for(const q of parseRim(cbuf).values())allPads.push(...unpack(q).footpaths)
const touches=[]
for(const a of allPads){
 for(const p of posts.within(a.x,a.z,1.63)){
  const [x,z]=uv(a,p)
  if(abs(x)<.702+p.r&&z<.878+p.r&&z>.197-p.r)touches.push([p.x,p.z])
 }
}

assert.deepEqual(touches,[])
assert(allPads.length>30000)
const tiles=[...parseRim(cbuf).values()]
assert(tiles.reduce((n,t)=>n+t.holes,0)>5500)
assert(tiles.reduce((n,t)=>n+t.count,0)>139000)
const places=[[-2386.5,-1287.8],[-192.8,434.4],[-1047.8,744.2],[-1488,-465.8],[-3632,-2349.6],[-1795,578],[-2418.9,-4819.4],[1469.7,1237.3],[859.6,181],[-2417,-1159]]
let rounded=0,covered=0,curved=0,flat=0
for(const [x,z] of places){
 curbs.update(x,z)
 assert(curbs.active.size>2&&curbs.active.size<21)
 for(const t of curbs.active){
  assert(t.mesh.geometry.attributes.position.array.every(Number.isFinite))
  for(const p of t.raw.footpaths){
   const {x:X,z:Z}=p
   if(abs(X-x)>126||abs(Z-z)>126)continue
   const q=curbs.closest(X,Z)
   if(q&&q.distance<.1){
    covered++
    const H=curbs.contact(X-.13*p.dz,Z+.13*p.dx,false)
    if(H<.019)flat++
   }
  }
  for(const p of t.raw.edges){
   if(p.arc){
    rounded++
    assert(p.type!==16)
    assert(t.raw.edges.some(t=>t!==p&&(
      hypot(p.x+p.L*p.dx-t.x,p.z+p.L*p.dz-t.z)<.001||
      hypot(t.x+t.L*t.dx-p.x,t.z+t.L*t.dz-p.z)<.001)))
   }
   const d=p.L*.5
   if(d<.313||lowered(p,d)<.98)continue
   const x=p.x+p.dx*d,z=p.z+p.dz*d
   if(curbs.contact(x-.124*p.dz,z+.124*p.dx,false)>.085&&curbs.contact(x+.144*p.dz,z-.144*p.dx,true)<.006)curved++
  }
 }
}
assert(rounded>1000&&covered>300&&flat>=.992*covered&&curved>3500)
console.log(zebra.length+' separate crossings · '+allPads.length+' clear warning plates · '+flat+' lowered ramps · '+curved+' raised curb contacts')

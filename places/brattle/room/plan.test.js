import assert from 'node:assert/strict'
import {plan,pitch,flights,racks,displays} from './plan.js'

const {abs,max,hypot,ceil}=Math
const stops=[plan.spawn,...plan.menu]
for(const [i,level] of racks.entries()){
 for(const {a,d} of [...level,...displays[i]])assert(!plan.free(a,d,false,i))
 for(const s of plan.menu){
  if(s.level===i)assert(plan.free(s.a,s.d,false,i))
 }
}

let trips=0,crossings=0
function check(from,to){
 const path=plan.route(from,to)
 assert(path.length,'No route to '+to.id)
 assert.equal(path.at(-1),to)
 let p=from,i=p.level||0,y=plan.floor(p.x,p.z,i)
 for(const target of path){
  const count=max(72,ceil(hypot(target.x-p.x,target.z-p.z)*28))
  for(let j=0;j<=count;++j){
   const x=p.x+(target.x-p.x)*j/count,z=p.z+(target.z-p.z)*j/count
   const {a,d}=plan.local(x,z)
   assert(plan.free(a,d,false,i),'Blocked at '+[a,d,i])
   const n=plan.levelAt(a,d,i),h=plan.floor(x,z,n)
   assert(plan.free(a,d,false,n))
   assert(abs(y-h)<.022)
   if(n!==i)crossings++
   i=n;y=h
  }
  assert.equal(i,target.level)
  p=target
 }
 assert(abs(y-plan.y-pitch*to.level)<1e-7)
 trips++
}
for(const from of stops)for(const to of plan.menu)check(from,to)
// Interrupt the guided walk anywhere on either flight and turn back or
// continue to any other section. Check both edges and the centre line.
for(const f of flights)for(const a of [f.a,f.a-f.half+.345,f.a+f.half-.345]){
 for(let j=0;j<=32;j++){
  const d=f.d+(f.end-f.d)*j/32,i=plan.levelAt(a,d,f.i)
  const pt={...plan.world(a,d),level:i}
  assert(abs(plan.floor(pt.x,pt.z,i)-plan.y-pitch*(f.i+j/32))<1e-7)
  for(const to of plan.menu)check(pt,to)
 }
}
console.log('West St ·',trips,'walks,',crossings,'floor transitions')

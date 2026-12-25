import assert from 'node:assert/strict'
import * as T from 'three'
import {counterControls,visit} from './counter.js'
import {venues} from '../../places/index.js'
import {orderRun} from '../../places/lunchRush.js'
import {colonnade} from '../../places/stalls.js'
import {stepOutPlan} from '../../places/space.js'
import {random} from '../../roads.js'

const q=venues.find(a=>a.id==='quincy'),options=[...q.menu,...q.nearby]
const gate=q.nearby[0],other=q.extraDoors[0]
assert(options.every((s,i)=>options.findIndex(a=>a.id===s.id)===i))
assert.deepEqual(q.exitFor(q.spawn),q.door)
assert.deepEqual(q.exitFor(other.spawn),gate)
const off=stepOutPlan(q,()=>true,gate)
assert(Math.hypot(off.x-other.entrance.x,off.z-other.entrance.z)<.1)
let trips=0
for(const f of [q.spawn,...q.extraDoors.map(e=>e.spawn),...options])for(const t of options){
 let p=f,l=f.level||0,last=q.floor(f.x,f.z,l)
 const path=q.route(f,t)
 assert(path.length,'missing walk to '+t.id)
 for(const r of path){
  const n=Math.max(2,Math.ceil(Math.hypot(p.x-r.x,p.z-r.z)*24))
  for(let i=0;i<=n;i++){
   const x=p.x+(r.x-p.x)*i/n,z=p.z+(r.z-p.z)*i/n
   const {a,d}=q.local(x,z)
   assert(q.free(a,d,false,l),'blocked at '+a+' '+d)
   l=q.levelAt(a,d,l)
   const h=q.floor(x,z,l)
   assert(Math.abs(h-last)<.039,'step to '+h+' m')
   last=h
  }
  p=r
 }
 assert.equal(t.level,l)
 trips++
}
counterControls()
const {v,open,step,press,close,camera}=visit(q)
const walls=v.group.children.filter(p=>p.name.startsWith('Quincy Market · Food Colonnade'))
assert.equal(walls.length,4,'one solid, glazing, two signage sheets')
const count=v.group.children.length
const ray=(a,y,d,u,h,e)=>{
 const p=new T.Vector3(a,y,-d),t=new T.Vector3(u,h,-e)
 const r=new T.Raycaster(p,t.clone().sub(p).normalize(),0,p.distanceTo(t))
 return r.intersectObjects(walls)
}
const check=()=>{
 v.group.updateMatrixWorld(true)
 v.group.traverse(o=>{
  assert(o.matrixWorld.elements.every(Number.isFinite),o.name)
  if(o.geometry){
   const geo=o.geometry
   if(!geo.boundingSphere)geo.computeBoundingSphere()
   assert(Number.isFinite(geo.boundingSphere.radius),o.name)
  }
 })
}
for(const code of ['rotunda','east','view']){
 open(code)
 for(let i=0;i<5;i++){press('Digit1');step()}
 close()
}
const dir=open('directory')
for(let i=0;i<6;i++){
 assert(dir.list.children.length>3)
 press('ArrowRight')
 step()
}
assert.equal(colonnade.length,29)
for(const k of colonnade){
 const a=k.side,d=k.z
 assert(!ray(.529*a,1.638,d,2.421*a,1.076,d).length,'food behind pillar at '+k.id)
 assert(!ray(.529*a,1.638,d,3.803*a,1.612,d).length,'staff behind pillar at '+k.id)
 open('food-'+k.id);press('Digit1');step()
 check()
 press('Digit2');step()
 assert(camera.position.y>q.y+5)
 press('Digit3');step()
 press('Digit3');press('ArrowLeft')
 for(let i=0;i<4;i++){press('Digit1');step()}
 close()
 assert.equal(v.group.children.length,count)
}
assert.equal(v.stamps,29)
const game=open('chowda'),title=()=>game.title.querySelector('strong').textContent
press('Space');game.release('Space')
assert.equal(title(),'Too little')
step(1.41)
press('Digit1')
for(let j=0;j<167;j++)step()
assert.equal(title(),'Too much')
step(1.41)
for(const ticks of [120,87,95,92]){
 press('Space')
 for(let n=0;n<ticks;n++)step()
 game.release('Space')
 assert.equal(title(),'Right to the line')
 step(1.41)
}
assert.equal(v.stamps,30)
press('Digit1');press('Space');game.reset();step()
assert.equal(title(),'First loaf')
close()
const randomize=random(421)
const picked=new Set()
for(let n=0;n<340;n++){
 const run=orderRun(randomize),dt=[1/30,1/60,1/90,1/144][n%4]
 const wrong=n%3===1
 let did=false
 while(!run.result){
  run.step(dt,1,n%2)
  if(run.ready()){
   const k=run.current
   picked.add(k.id)
   if(wrong&&!did){
    const before=run.seconds
    assert.equal(run.take(-run.dir()*k.side),'no')
    assert(run.seconds<before-2)
    did=true
   }
   run.take(k.side*run.dir())
  }
 }
 assert.equal(run.result,'win')
}
assert.equal(picked.size,colonnade.length)
const rush=open('lunch')
press('Space');step(150)
assert.equal(rush.race.result,'lost')
press('Space')
let n=0
while(n++<5500&&!rush.race.result){
 const r=rush.race
 if(r.ready()){
  rush.release('KeyW')
  press(r.bringing?'KeyE':r.dir()*r.current.side<0?'KeyA':'KeyD')
 }else press('KeyW')
 step()
}
assert.equal(rush.race.result,'win')
assert.equal(v.stamps,31)
close()
assert.equal(v.group.children.length,count)
console.log('Quincy Market ·',trips,'walks, 29 counters, 4 bowls, 340 lunch runs, four entrances')

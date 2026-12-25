import assert from 'node:assert/strict'
import * as T from 'three'
import {counterControls,visit} from '../../tools/places/counter.js'
import {random} from '../../roads.js'
import {disposeObject} from '../../raceMarks.js'
import {library as q} from './index.js'
import {axis,desks,floorY} from './plan.js'
import {challenge,deal,duration,size,volumes} from './slips.js'

const seen=new Set()
for(let seed=0;seed<256;seed++){
 const slips=deal(random(seed))
 assert.equal(new Set(slips.map(s=>s.answer)).size,size)
 const count=[0,0,0]
 for(const {answer,books} of slips){
  assert.equal(new Set(books).size,3)
  assert(books.includes(answer))
  count[books.indexOf(answer)]++
  seen.add(answer)
 }
 assert.deepEqual(count,[2,2,2])
}
assert.equal(seen.size,volumes.length)
assert.equal(new Set(volumes.map(b=>b.title)).size,12)
const right=({slip})=>slip.books.indexOf(slip.answer)
const wrong=run=>(right(run)+1)%3
const timed=challenge(true,random(706))
timed.tick(3.5)
assert.equal(timed.pick(wrong(timed)),false)
assert.equal(timed.pick(wrong(timed)),undefined)
assert.equal(timed.left,duration-7.5)
assert.equal(timed.misses,1)
timed.pick(right(timed))
assert.equal(timed.points,60)
timed.tick(60)
assert.equal(timed.left,duration-7.5,'pause to read the book note')
timed.next()
assert.equal(timed.ruledOut.size,0)
timed.hint()
timed.pick(right(timed))
assert.equal(timed.points,120)
timed.next()
assert.equal(timed.hinted,false)
timed.tick(timed.left-2)
timed.pick(wrong(timed))
assert.equal(timed.phase,'expired')
assert.equal(timed.left,0)
assert.equal(timed.pick(right(timed)),undefined)

counterControls()
const a=visit(q),{room,v,camera,open,close,press,step}=a
const group=v.group
room.step(1/60)
assert(!group.visible&&!group.children.length,'no interiors built from the street')
room.enter()
group.updateMatrixWorld(true)
const meshes=group.children.length
assert(group.visible&&meshes>0&&meshes<=13)
for(const m of group.children){
 for(const attr of Object.values(m.geometry.attributes))assert(attr.array.every(Number.isFinite),m.name)
}
const instances=group.children.filter(m=>m.isInstancedMesh).map(m=>m.count)
for(const n of [desks.length,desks.length*2,desks.length*8])assert(instances.includes(n))
const hands=group.getObjectByName('Clock · hours').instanceMatrix
const before=hands.array.slice()
v.g.weather={hour:5.5}
step()
assert.notDeepEqual(before,hands.array)
assert(hands.array.every(Number.isFinite))

// Test real meshes as well as the plan. Break rays at slope changes and
// remove duplicate segments common to the different walks.
const checks=new Set(),ray=new T.Raycaster()
function clear(p,q){
 const length=p.distanceTo(q)
 if(!length)return
 const key=[p,q].map(t=>t.toArray().map(v=>v.toFixed(2)).join(',')).sort().join('/')
 if(checks.has(key))return
 checks.add(key)
 const dir=q.clone().sub(p).normalize()
 ray.far=length
 for(const h of [.37,1.6]){
  ray.set(p.clone().add(new T.Vector3(0,h,0)),dir)
  const hit=ray.intersectObjects(group.children)[0]
  assert(!hit,'walk hits '+hit?.object.name+' at '+hit?.point.toArray())
 }
}
function walk(from,to){
 const path=q.route(from,to)
 assert(path.length,'route to '+to.id)
 let p=from,level=p.level||0
 function at(x,z){
  const {a,d}=q.local(x,z)
  level=q.levelAt(a,d,level)
  assert(q.free(a,d,false,level),'blocked at '+[a,d,level])
  return new T.Vector3(a,q.floor(x,z,level)-q.y,-d)
 }
 let prev=at(p.x,p.z)
 for(const end of path){
  const dx=end.x-p.x,dz=end.z-p.z
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)*24))
  let start=prev
  for(let j=1;j<=n;j++){
   const here=at(p.x+dx*j/n,p.z+dz*j/n)
   assert(Math.abs(here.y-prev.y)<.033,'smooth staircase')
   if(j===n||Math.abs(here.y-start.y)>.175){clear(start,here);start=here}
   prev=here
  }
  assert.equal(level,end.level||0)
  p=end
 }
 assert(Math.abs(prev.y-(to.level?floorY:to.id==='lions'?3.74:0))<1e-6)
}
for(const from of [q.spawn,...q.menu])for(const to of q.menu)walk(from,to)
for(const side of [-1,1]){
 walk({...q.world(side*5.9,22.12),level:0},q.menu[0])
 walk({...q.world(side*5.9,18.5),level:1},q.door)
 walk({...q.world(side*30.1,axis),level:1},q.door)
}
for(const {x,d} of desks)assert(!q.free(x,d,false,1))
for(let i=0;i<8;i++)assert(Math.abs(q.threshold(0,-7.91+.629*i)+.156*(7-i))<1e-6)
assert.equal(q.threshold(0,-8),undefined)

let exits=0,go
v.done=()=>{exits++}
v.walk=id=>{go=id}
for(const [id,n] of [['lions',3],['bates',3],['mosaic',2],['clock',2]]){
 const view=open(id),title=()=>view.title.querySelector('strong').textContent
 const list=new Set()
 for(let i=0;i<n;i++){
  list.add(title())
  camera.aspect=i%2?.97:16/9
  step();press('ArrowRight')
 }
 assert.equal(list.size,n)
 press('Digit3')
 assert.equal(go,'hunt')
}
const story=open('read')
press('Digit3')
const pages=new Set()
for(let i=0;i<4;i++){
 pages.add(story.title.querySelector('p').textContent)
 press('ArrowRight')
}
assert.equal(pages.size,4)
press('ArrowLeft')
assert.equal(story.row.children[0].lastChild.textContent,'Read again')
close()
assert.equal(group.children.length,meshes)

let game=open('hunt')
press('Digit1')
step(duration)
assert.equal(game.round.phase,'expired')
assert.equal(v.stamps,0)
press('Digit2')
step(300)
assert.equal(game.round.phase,'question')
assert(!game.round.timed)
press('KeyH')
assert(game.round.hinted)
press('Digit'+(1+wrong(game.round)))
assert.equal(game.round.misses,1)
assert.equal(game.round.left,duration)
close()
assert.equal(group.children.length,meshes)
assert.equal(v.stamps,0)

game=open('hunt')
press('KeyE')
step(2)
function solve(){
 const run=game.round
 for(let j=0;j<size;j++){
  if(j)press('KeyE')
  if(j===0){
   // The 3D cover and the caption must fire the same event.
   const target=v.ui.layer.children[1].children[right(run)]
   step(0)
   assert(Number.parseFloat(target.style.width)>0)
   target.click()
  }else press('Digit'+(1+right(run)))
  assert.equal(run.found,j+1)
  step(95)
 }
 assert.equal(run.phase,'complete')
 return run
}
const won=solve()
assert.equal(won.points,750+3*(duration-2))
press('Digit1')
assert.equal(game.round,won,'a repeated answer cannot dismiss the results')
press('KeyE')
assert.equal(exits,1)
assert.equal(game.round,won)
assert.equal(v.stamps,1)
press('KeyR')
assert.equal(game.round.phase,'question')
assert.equal(game.round.points,0)
solve()
press('KeyM')
assert.equal(game.round,null)
press('ArrowRight')
press('Enter')
assert.equal(solve().points,750)
assert.equal(v.stamps,3)
close()
room.leave()
assert(!group.visible)
room.enter()
assert.equal(group.children.length,meshes,'reuse loaded room')
room.leave()
disposeObject(group)
console.log('Library · 62 walks, '+checks.size+' paths clear, 10 views, 4 pages, 256 deals, timed and untimed hunts')

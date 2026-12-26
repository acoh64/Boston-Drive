import assert from 'node:assert/strict'
import * as T from 'three'
import {world,canvas} from '../river/map.js'
import {counterControls,visit} from './counter.js'
import {brothers} from '../../places/brothers/index.js'
import {basket,departments,money} from '../../places/brothers/basket.js'
import {plan,brothersLot,door,patio} from '../../places/brothers/plan.js'
import {brothersFront} from '../../places/brothers/front.js'
import {host} from '../../places/entry.js'
import {cutShops} from '../../shops/recess.js'
import {pavement} from '../../walkSpace.js'
import {doorstep} from '../../places/kerb.js'

const {g,stores,blocks,data,scene,mat}=await world({rail:true,bands:true})
const row=stores.rows.find(s=>s[0]===plan.name)
const id=row[3],building=data.buildings[id]
const neighbors=()=>stores.rows.filter(s=>s[3]===id&&s[0]!==plan.name)
const nearby=JSON.stringify(neighbors()),outline=JSON.stringify(building.p)
const original=row.slice()
g.desktop=false
brothersLot(data,stores,blocks,g)
assert.deepEqual(row.slice(),original)
assert(!g.brothers)
g.desktop=true
brothersLot(data,stores,blocks,g)
brothersLot(data,stores,blocks,g)
assert.equal(row[10],'custom')
assert.equal(stores.rows.filter(s=>s[0]===row[0]).length,1)
assert.equal(JSON.stringify(neighbors()),nearby)
assert.equal(JSON.stringify(building.p),outline)
const center=plan.local((row[4]+row[6])/2,(row[5]+row[7])/2)
assert(Math.hypot(center.a-door,center.d)<.01)
const site=host(blocks,id)
cutShops(blocks.find(block=>block.rows.includes(site)))
assert.equal(g.brothers.cuts.length,2)
assert(g.brothers.cuts.every(item=>item.pierced>0))
assert(site.cutGeo.verts.every(Number.isFinite))
const car={x:0,z:0}
const at=doorstep(g,car,plan)
assert(at&&Math.hypot(at.x-plan.entrance.x,at.z-plan.entrance.z)<plan.radius,'E must work from the street link')
for(let d=-5;d<-.5;d+=.09){
 const {x,z}=plan.world(door,d)
 assert(pavement(g,car,x,z),'Entrance blocked at '+d)
}
for(const a of patio){
 const {x,z}=plan.world(a,-1.75)
 assert(g.collides(x,z,.28,null))
 const p=plan.world(a,-4.22)
 assert(pavement(g,car,p.x,p.z),'Walk blocked beside café')
}
canvas()
const root=brothersFront(scene,g,mat),cam=new T.PerspectiveCamera()
cam.updateMatrixWorld()
root.update(cam)
assert(!g.brothers.front,'building the market at a distance')
cam.position.set(plan.x,plan.y+1.6,plan.z+12)
cam.updateMatrixWorld()
root.update(cam)
let triangles=0
root.traverse(o=>{
 if(o.geometry){
  for(const att of Object.values(o.geometry.attributes))assert(att.array.every(Number.isFinite),o.name)
  triangles+=o.geometry.index.count/3
 }
})
assert(triangles>0&&triangles<55000,'front geometry budget')
console.log('One Broadway · two survey cuts, original tower and neighbors, clear walk and '+triangles+' street triangles')

// Check the model through the same action, camera and keyboard interfaces
// used by the game, including a partially scanned basket and a second visit.
counterControls()
const {v,room,open,close,press,step}=visit(brothers)
let destination
v.walk=id=>{destination=id;close()}
v.done=close
v.current=false
v.g.onFoot=null
room.step(.02,0,4)
assert(!v.group.visible&&v.group.children.length===0,'room built for a car')
v.g.onFoot=plan.entrance
room.step(.02,.02,1)
assert(v.group.visible)
v.current=true
room.enter()
const read=node=>[node.textContent,...node.children.map(read)].join(' ')
const screen=()=>read(v.ui.layer)
function start(id){
 v.ui.layer.replaceChildren()
 return open(id)
}
const fixed=v.group.children.filter(m=>m.isMesh&&!m.isInstancedMesh)
assert.equal(fixed.filter(m=>m.material?.map?.image.width===2048).length,1,'multiple 2048 px lettering sheets')
let budget=0
for(const {geometry} of fixed){
 budget+=geometry.index.count/3
 for(const a of Object.values(geometry.attributes))assert(a.array.every(Number.isFinite))
}
assert(budget>0&&budget<210000,'hall geometry budget')
const bins=v.group.children.filter(m=>m.isInstancedMesh&&m.name.includes('fruit, cut flowers'))
assert(bins.length>1&&bins.length<=19)
assert.equal(new Set(bins.map(m=>m.geometry)).size,1)
assert(bins.reduce((s,m)=>s+m.count,0)<7000)
const register=v.group.getObjectByName('FastLane · register 5')
start('checkout')
assert.match(screen(),/basket is empty/)
press('Space')
assert.equal(destination,'produce')
assert(!register.visible)
const add=start('produce')
press('Digit1')
assert.match(screen(),/Added Honeycrisp/)
add.key('Digit1',true)
assert.match(screen(),/1 item in basket/)
press('Digit1')
assert.match(screen(),/Removed Honeycrisp/)
press('Digit2')
start('bakery')
press('Digit2')
assert.match(screen(),/2 items in basket\s+\$6\.94/)
press('Digit4')
assert.equal(destination,'checkout')
start('checkout')
assert(register.visible)
press('Space')
assert.match(screen(),/1 of 2 scanned/)
assert.match(screen(),/Scanned\s+\$1\.99/)
assert.equal(v.stamps,0)
close()
assert(!register.visible)
start('checkout')
press('Digit1')
assert.match(screen(),/Take bag/)
assert.equal(v.stamps,0)
press('Space')
assert.match(screen(),/All bagged/)
assert.match(screen(),/Total\s+\$6\.94/)
press('Space')
assert.equal(destination,'cafe')
assert.equal(v.stamps,1)
for(const name of ['mural','cafe']){
 start(name)
 for(let i=0;i<3;i++){press('Space');step()}
}
start('checkout')
assert.match(screen(),/All bagged/)
start('pantry')
press('Digit2')
start('checkout')
assert.match(screen(),/0 of 1 scanned/)
room.leave()
assert(!register.visible)
room.enter()
start('checkout')
assert.match(screen(),/basket is empty/)
close()
v.current=false
v.g.onFoot=null
room.step(.03,v.time,3)
assert(!v.group.visible)
// Exercise the physical props for every choice and their motion into the bag.
v.current=true
room.enter()
for(const dept of Object.keys(departments)){
 start(dept)
 for(let n=1;n<=3;n++)press('Digit'+n)
}
start('checkout')
for(const [product] of Object.values(departments).flat()){
 const item=register.getObjectByName(product)?.parent
 assert(item?.visible,'Missing product on scanner: '+product)
 press('Space')
 for(let frame=0;frame<8;frame++){
  step(.1)
  assert(item.position.toArray().every(Number.isFinite))
  if(frame===3)assert(item.position.y>1.35,'item must clear the bag')
 }
 assert(!item.visible)
}
assert.match(screen(),/Take bag/)
press('Space')
assert.equal(v.stamps,2)
assert.match(screen(),/Total\s+\$93\.11/)
close()
room.dispose()

const full=basket(),goods=Object.values(departments).flat()
for(const item of goods)full.toggle(item)
assert.equal(full.size,15)
assert.equal(full.bag(),undefined)
full.scan()
full.toggle(goods[1])
assert.equal(full.count,0)
full.toggle(goods[1])
const sum=full.list.reduce((s,item)=>s+item[1],0)
for(const item of full.list)assert.equal(full.scan(),item)
assert.equal(full.scan(),undefined)
assert.equal(full.bag().sum,sum)
assert.equal(full.bag(),undefined)
full.reset()
assert.equal(full.receipt,null)
assert.equal(full.size,0)
console.log('Brothers · on-foot loading, eight activities, 15 products, a '+money(sum)+' basket and a return visit')

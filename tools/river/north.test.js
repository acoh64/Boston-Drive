import assert from 'node:assert/strict'
import {world,canvas} from './map.js'
import {overpasses} from '../../bowker.js'
import {cableBridge} from '../../zakim.js'
import {slipway} from '../../slipway.js'
import {craigieBridge} from '../../craigieBridge.js'
import {viaduct} from '../../viaduct.js'
import {greenLine} from '../../greenLine.js'
import {scienceMuseum} from '../../scienceMuseum.js'
import {lechmere,sciencePark,greenState,greenPoint,trolleyPosition} from '../../greenRoute.js'
import {course} from '../../course.js'

const {scene,g,mat}=await world()
const {north}=g,{dam,entry,pickup}=north
canvas()
overpasses(scene,g,mat,true);cableBridge(scene,g,mat)
slipway(scene,g,mat);craigieBridge(scene,g,mat);viaduct(scene,g,mat)
const move=greenLine(scene,g,mat)
scienceMuseum(scene,g,mat)
const {abs,hypot}=Math
let drives=0
function drive(b,a){
 const p={...a.sample(0)},near=g.nearest(p.x,p.z,s=>s.bridge===b,true)
 g.locateDeck(p,near)
 let y
 for(let d=0;d<=a.length;d+=.441){
  Object.assign(p,a.sample(d))
  g.driveLevel(p)
  const Y=g.driveHeight(p.x,p.z)
  if(y!=null)assert.ok(abs(y-Y)<=.11,`Grade jump at ${a.ids} + ${d}`)
  if(g.over)assert.equal(g.over,b)
  else if(b)assert.ok(b.height(p.x,p.z)<Y+.31)
  assert.ok(!g.collides(p.x,p.z,1.17),`Blocked ${a.ids} at ${d}`)
  y=Y
 }
 drives++
}
for(let b of north.ramps)for(let a of b.all)drive(b,a)
for(let a of [entry,pickup])drive(null,a)
for(let i of [-4,4])drive(dam,course([dam.point(-88,0),dam.point(-65,i),dam.point(65,i)]))
g.locateDeck({x:0,z:0})
for(let b of Object.values(north.paths)){
 const p={deck:null}
 let last
 for(let v=.044;v<b.length;v+=.154){
  const d=b.link?b.length-v:v
  Object.assign(p,b.sample(d))
  assert.ok(!g.collides(p.x,p.z,.282,p.deck),b.name+' obstruction at '+d)
  g.walkLevel(p)
  assert.ok(p.deck?.route===b,b.name+' deck at '+d)
  const y=g.walkY(p)
  if(last!=null)assert.ok(abs(y-last)<.081)
  last=y
 }
}
let stops=new Set(),visits=0
for(let t=0;t<250;t+=.125){
 move(.125,340,-1480)
 const trains=greenState(t)
 for(let v of trains){
  const q=trolleyPosition(v.d,v.dir)
  assert.ok(Number.isFinite(q.y+q.x+q.z+q.angle+q.pitch))
  if(v.opening>0){
   stops.add(v.dir+v.station);assert.equal(v.speed,0)
   assert.equal(v.d,v.station==='Lechmere'?lechmere:sciencePark)
  }
  const n=greenState(t+.125).filter(w=>w.dir===v.dir)
  if(n.length&&v.d>-1269&&v.d<439)assert.ok(n.some(w=>abs(w.d-v.d)<2.03))
  if(hypot(q.x-498.73,q.z+1480.71)<4)visits++
 }
}
assert.equal(stops.size,4)
assert.ok(visits>=9)
const at=greenPoint(0)
assert.ok(abs(dam.dist(at.x,at.z))<.001)
scene.traverse(o=>{
 if(o.isInstancedMesh)assert.ok(o.count<=o.instanceMatrix.count)
 const a=o.geometry?.attributes
 if(a)for(const attr of Object.values(a))assert.ok(attr.array.every(Number.isFinite),o.name)
})
console.log('North Point · '+drives+' road runs, three park bridges, four directional stops and both Green Line consists')

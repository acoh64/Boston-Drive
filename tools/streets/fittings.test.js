import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {world,canvas} from '../river/map.js'
import {pavement} from '../traffic/pavement.js'
import {catalogue,fittings} from '../../streets/inventory.js'
import {placeObjects,occupies} from '../../streets/placements.js'
import {clatter,waterSound} from '../../streets/resonance.js'
import {bump,settle} from '../../streets/looseBody.js'
import {rims} from '../../streets/rim.js'
import {contact} from '../../impact.js'
import {physics,spawn} from '../../sim.js'

canvas()
const {g,scene}=await world()
const {surface}=pavement()
const binary=name=>{
 const b=gunzipSync(readFileSync(new URL('../../dist/'+name+'.bin',import.meta.url)))
 return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)
}
g.rim=rims(scene,g,binary('curbs'))
const props=g.streetProps=placeObjects(scene,g,binary('fittings'),false)
const {rows,n,grid,pool}=props
const counts=fittings.map(()=>0)
assert(rows.length>36000)
const {hypot,sin,cos,abs,PI}=Math
for(const p of rows){
 const {x,z,kind}=p,cam=g.cambridge(x,z)
 assert(Number.isFinite(x+z+p.yaw)&&g.inBounds(x,z)&&abs(p.yaw)<=PI+.0001)
 assert(!g.solids.contains(x,z)&&!g.water.contains(x,z)&&!g.onRoad(x,z,cam?-.68:.021),p.key)
 if(cam)assert(![1,5].includes(surface(x,z)),p.key)
 for(const b of grid.within(x,z,2.21))if(b.key>p.key)assert(!contact(p,b),'Peers '+p.key+' '+b.key)
 counts[kind]++
 assert(occupies(p,x,z,.251))
 assert(!occupies(p,x+(p.halfWidth+.293)*cos(p.yaw),z-(p.halfWidth+.293)*sin(p.yaw),.272))
}
assert(counts.every(n=>n>0))
assert(counts[catalogue.meter.kind]+2*counts[catalogue.double.kind]>8900)
for(const [i,p] of rows.entries()){
 if(i%131!==0)continue
 props.frame(0,p.x,p.z)
 assert(!pool.overflow)
 assert(pool.layers.every(({m,n})=>m.count<=n&&m.visible===!!m.count))
}
for(const {m} of pool.layers){
 const geo=m.geometry
 assert(geo.attributes.position.count>8)
 for(const key of ['position','normal','color'])assert(geo.attributes[key].array.every(Number.isFinite),m.name)
}
const events=[],audio=[]
g.streetClatter=(o,hit)=>audio.push([o.k,hit])
g.onImpact=h=>events.push(h.kind)
const tap=rows.find(p=>p.def.name==='hydrant'&&hypot(p.x+2360,p.z+1309)<2.5)
const meter=rows.find(p=>p.def.effect==='change'&&g.city(p.x,p.z)==='Boston')
function place(p,v,start=.019){
 const {x,z,yaw}=p,L=2.31+p.halfLength+start
 const car=g.player={wheel:0,dist:0}
 spawn(car,{x:x+L*sin(yaw),z:z+L*cos(yaw),yaw:yaw+(v<0?PI:0),s:{road:{},w:2}})
 car.v=v
 g.rim.update(x,z)
 props.frame(0,x,z)
 return car
}
const strike=(p,speed)=>physics(place(p,speed),{turn:0},g,1/120)
assert(g.pedBlocked(tap.x,tap.z,.215))
const low=place(tap,1.46,-.019)
props.impact(low)
assert(low.v<0&&events.pop()==='prop'&&!tap.gone)
for(const field of ['under','over','onFoot','aboard']){
 g[field]={}
 props.impact(place(tap,11,-.022))
 assert(!tap.gone&&!events.length)
 g[field]=null
}
function at(k,dt){props.frame(dt,k.x,k.z)}
strike(tap,8)
assert(tap.gone&&n.loose.length===1&&!g.pedBlocked(tap.x,tap.z,.215))
assert(g.player.v>4&&g.player.v<8&&events.at(-1)==='prop')
assert(!('damage' in g.player))
const o=n.loose[0],water=o.jet.root
assert(water.children.length===3&&water.parent===scene)
assert(water.children.every(p=>p.geometry.attributes.position.array.every(Number.isFinite)))
props.impact(place(tap,14,-.06))
assert.equal(n.loose.length,1)
at(tap,.033)
const pos=o.pos.toArray(),previous=o.matrix.toArray()
for(let i=0;i<30;i++)at(tap,0)
assert.deepEqual(o.matrix.toArray(),previous)
assert.deepEqual(o.pos.toArray(),pos)
for(let i=0;i<844;i++)at(tap,1/30)
assert(!o.jet&&!water.parent&&o.asleep)
assert(audio.length>1&&audio[0][1]==null&&audio.some(([,h])=>h>1))
assert(!n.pieces.items.length)
props.frame(.01,tap.x+317,tap.z)
assert(!tap.gone&&!n.loose.length)
strike(meter,-8)
assert(meter.gone&&events.at(-1)==='meter')
assert(n.pieces.items.filter(k=>k.id==='coin').length===23)
props.reset()
assert(!meter.gone&&!n.pieces.items.length&&props.blocks(meter.x,meter.z))
strike(tap,22)
const jet=n.loose[0].jet.root
props.reset()
assert(!jet.parent&&!tap.gone&&props.blocks(tap.x,tap.z))

// Sweep speeds, angles and simulation rates independently of the map.
// Test a wall and sloping sidewalk as well as an open level surface.
let spins=0
for(const def of fittings){
 for(const dt of [1/120,1/60,1/30])for(const speed of [7.4,19,38])for(const grade of [0,.081]){
  const bs={height:(x,z)=>grade*z,solids:{contains:(x,z)=>grade&&z< -4.1},
   water:{contains:()=>false},onRoad:()=>true}
  const car={x:.314,z:2.28+def.halfLength,yaw:0,v:speed}
  const k={x:0,z:0,yaw:.097,def,halfWidth:def.halfWidth,halfLength:def.halfLength}
  const o=bump(bs,car,k)
  assert(o?.vel.z<0&&o.vel.y>0&&o.omega.length()>.1,def.name)
  const ori=o.rot.clone()
  let tilted=false
  while(!o.asleep&&o.age<9){
   o.age+=dt;settle(o,bs,dt)
   if(ori.angleTo(o.rot)>.361)tilted=true
  }
  assert(o.asleep&&tilted&&o.matrix.elements.every(Number.isFinite),def.name)
  if(grade)assert(o.pos.z>=-4.1)
  assert(abs(o.rot.length()-1)<1e-6)
  const floor=Math.min(...o.base.map(b=>{
   const q=b.clone().applyQuaternion(o.rot).add(o.pos)
   return q.y-bs.height(q.x,q.z)
  }))
  assert(floor>-.02&&floor<.11,def.name+' at '+floor)
  spins++
 }
}
for(const kind of new Set(fittings.map(f=>f.effect))){
 for(const hit of [false,true]){
  const a=clatter(kind,hit)
  assert(a.every(Number.isFinite)&&a.some(v=>abs(v)>.6))
 }
}
assert(waterSound().every(Number.isFinite))
console.log(rows.length+' curb and park sites · '+fittings.length+' builds · '+spins+' fall tests · struck, backed up, paused, reset and restored')

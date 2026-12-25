import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {graph,clamp} from '../roads.js'
import {elevation} from '../relief.js'
import {passages} from '../passage.js'
import {districts} from '../harbor.js'
import {addEastBoston} from '../eastBoston.js'
import {physics,angle} from '../sim.js'
import {jetGeometry} from '../aircraft.js'
import {destinations} from '../instruments.js'

const read=n=>readFileSync(new URL('../dist/'+n,import.meta.url))
const data=JSON.parse(read('city.json')),extra=JSON.parse(read('harbor.json')),grid=read('relief.bin')
addEastBoston(data)
const total=data.buildings.length
districts(data,extra)
districts(data,extra)
assert.equal(data.buildings.length,total+extra.buildings.length)
assert.equal(data.airport.runways.length,6)
assert(data.airport.planes.length>40)
for(let i=0;i<4;i++){
 const m=jetGeometry(i)
 assert(m.attributes.position.array.every(Number.isFinite))
 assert(m.boundingBox.min.z< -18&&m.boundingBox.max.x>16)
 m.dispose()
}
const g=graph(data)
g.height=elevation(grid.buffer.slice(grid.byteOffset,grid.byteOffset+grid.byteLength))
const levels=passages(g)
const pick=(x,z,n)=>g.nearest(x,z,s=>s.road.n===n,true)
const south=pick(1109.5,3725.5,'Boston Street'),boylston=pick(-1246,817.5,'Boylston Street')
assert(south.d<1&&boylston.d<1)
for(const n of g.nodes)assert(g.inBounds(n.x,n.z))
for(const s of g.segments){
 assert(!s.tube)
 for(let t=0;t<s.len;t+=1)assert(!g.portalWall(s.a.x+t*s.dx,s.a.z+t*s.dz,1.17))
}
const airport=destinations(g).find(p=>p.name.startsWith('Logan Airport'))
assert(airport?.s.road.n==='Terminal B')
for(const place of [south,boylston,pick(3262,-2096,'Chelsea Street')]){
 for(const [from,to] of [[place,airport],[airport,place]]){
  const path=g.route(from,to,from.yaw,false)
  assert(path.length>=2&&!path.fallback)
  if(place!==undefined&&place.x<2000)assert(path.some(p=>p.deck))
 }
}
assert.equal(g.tubes.length,2)
for(const tube of g.tubes){
 const {length:L,track}=tube
 assert(L>2800)
 const p={...track.sample(-12),v:9.5,yawSpeed:0,steering:0,slip:0,steer:0,wheel:0,dist:0,pitch:0,roll:0,spin:0}
 let maxSide=0,h=100
 const swaps=[]
 g.deckChange=t=>swaps.push(t?.road.n||'Surface')
 for(let i=0;i<18000;i++){
  const {d,side}=track.project(p.x,p.z)
  maxSide=Math.max(maxSide,Math.abs(side))
  const a=track.sample(d+Math.max(6,p.v*.55))
  const diff=angle(Math.atan2(p.x-a.x,p.z-a.z)-p.yaw)
  const turn=clamp(diff*(p.v>12?3.5:2.4),-1,1)
  assert.equal(physics(p,{turn,gas:p.v<28},g,.01),null)
  if(g.under){
   h=Math.min(h,g.driveHeight(p.x,p.z))
   assert.equal(g.nearest(p.x,p.z).s.tube,tube)
  }
  if(d>L-3)break
 }
 assert.equal(g.under,null)
 assert.deepEqual(swaps,['Ted Williams Tunnel','Surface'])
 assert(h< -35&&p.dist>L&&maxSide<1)
 const q=track.sample(L*.45)
 levels.choose(tube)
 const wall=track.sample(L*.45,5)
 assert(!g.collides(q.x,q.z)&&g.collides(wall.x,wall.z))
 levels.choose(null)
}
console.log('Passed direct Logan routes, six runways, two separate 3D tunnel decks, active wall collisions and both full driving trials.')

import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {graph,clamp} from '../../roads.js'
import {physics,angle} from '../../sim.js'
import {riverLots,riverDecks} from '../../decks.js'
import {elevation} from '../../relief.js'
import {lineState,platform,transitTime,trainPoint} from '../../redRoute.js'
import {stepOut,pavement} from '../../walkSpace.js'
const read=s=>readFileSync(new URL('../../dist/'+s,import.meta.url))
const data=JSON.parse(read('city.json')),grid=read('relief.bin')
const dem=grid.buffer.slice(grid.byteOffset,grid.byteOffset+grid.length)
riverLots(data,dem)
parkLots(data,[])
const g=graph(data),p=g.player={}
g.height=elevation(dem)
import {bowker} from '../../bowker.js'
const ramps=bowker(g,data)
assert.equal(ramps.length,2)
const {H,L}=riverDecks(g)
for(const b of g.bridges)for(const dir of [-1,1]){
 const d=dir===1?b.a-7:b.b+7
 const lane=d=>{
  const [i,o]=b.edges(d,dir)
  return b.point(d,dir*(i?i+(o-i)*.415:2.61))
 }
 const [x,z]=lane(d)
 g.over=null
 Object.assign(p,{x,z,yaw:Math.atan2(-dir*b.u,-dir*b.v),v:11,slip:0,spin:0,steering:0,
  steer:0,delay:0,wheel:0,dist:0,pitch:0,roll:0})
 const end=dir>0?b.b:b.a
 let last=g.height(x,z),parked=false
 for(let j=0;j<3600&&dir*(b.dist(p.x,p.z)-end)<6;j++){
  const D=b.dist(p.x,p.z),target=lane(D+dir*16)
  const err=angle(Math.atan2(p.x-target[0],p.z-target[1])-p.yaw)
  const q=physics(p,{gas:p.v<17,turn:clamp(err*2.87,-1,1)},g,.02)
  assert.equal(q,null,b.name+' approach '+D.toFixed(1))
  const y=g.driveHeight(p.x,p.z)
  assert(Math.abs(y-last)<.115,b.name+' vertical step '+D)
  last=y
  if(D<b.a+9||D>b.b-9)continue
  assert.equal(g.over,b)
  if(!parked&&Math.abs(D-b.a-(b.b-b.a)*.5)<1){
   parked=true
   assert(stepOut(g,p))
   const [x,z]=b.point(D,dir*(b.edges(D,dir)[1]+1.45))
   assert(pavement(g,p,x,z))
   assert(g.collides(...b.point(D,dir*b.edges(D,dir)[1]),.99))
  }
 }
 assert(parked&&dir*(b.dist(p.x,p.z)-end)>5)
 assert.equal(g.over,null)
}
// No accidental jumps from the parkway. Cross under eight raised lanes
// and verify the level selected by the navigator and collision system.
const checked=new Set()
for(const s of g.segments){
 const n=s.road.n
 if(!['Storrow Drive','Memorial Drive','Soldiers Field Road','Back Street'].includes(n))continue
 if(s.bridge)continue
 g.over=null
 for(let d=0;d<s.len;d+=.31){
  const x=s.a.x+d*s.dx,z=s.a.z+d*s.dz
  const b=g.bridges.find(b=>b.contains(x,z,1.6))
  if(!b)continue
  g.driveLevel({x,z})
  checked.add(n+' > '+b.name)
  assert(!g.collides(x,z,.94),n+' blocked '+x+','+z)
  if(n==='Back Street'||b===H&&H.side(x,z)>14)continue
  assert(!g.over,n+' false crossing')
  assert(!g.nearest(x,z).s.bridge)
 }
}
assert(checked.size>=5)
for(let t=0;t<transitTime;t+=.05)for(const train of Object.values(lineState(t))){
 if(train.opening>0)assert(train.speed===0&&train.d===platform)
 const next=lineState(t+.01)[train.dir===1?'south':'north']
 if(!train.visible||!next.visible)continue
 const a=trainPoint(train.d,train.dir),b=trainPoint(next.d,next.dir)
 assert(Math.hypot(...b.map((v,i)=>v-a[i]))<.169)
}
console.log('Six river crossings, Back Street, separated parkways, sidewalks and both train timetables passed.')

import {riverTrails} from '../../riverTrails.js'
const trails=riverTrails(g)
for(const b of trails)for(const s of b.link?[-1]:[1,-1]){
 const visitor={deck:null}
 let y
 for(let t=0;t<b.length+.7;t+=.081){
  const d=s===1?t:b.length-t
  Object.assign(visitor,b.sample(d))
  assert(!g.collides(visitor.x,visitor.z,.282,visitor.deck),b.name+' blocked at '+d)
  g.walkLevel(visitor)
  const h=g.walkY(visitor)
  if(y!=null)assert(Math.abs(h-y)<.244,b.name+' step '+d+' '+(h-y))
  y=h
  if(t>.3&&t<b.length-.9&&(!b.link||d>1)){
   assert.equal(visitor.deck?.route,b)
   assert(Math.abs(visitor.deck.d-d)<.24)
  }
 }
 assert(b.link?visitor.deck?.route===trails[0]:!visitor.deck)
}
console.log('Checked twelve pedestrian bridges in both directions and both stair connections.')

import {promenades} from '../../esplanade.js'
import {parkLots} from '../../hatch.js'
promenades(data,g)
const {main,all}=g.esplanade
assert(main.length>4190&&main.length<4200&&all.length>190)
for(let d=0;d<=main.length;d+=.479){
 const {x,z}=main.sample(d)
 assert(!g.water.contains(x,z)&&!g.collides(x,z,.3,null),'shared path blocked at '+d)
}
console.log('The shared path stays on land over all 4.2 kilometres.')

import {course} from '../../course.js'
const branches=[[8133,8124,8169,8125],[8133,7847,8170,8167,8166,8117],[8117,8166,8167,8171,7784,8143,8144,7782],[8117,8166,8167,8173,7783,7835],[8117,8166,8141,8147,7779],[7857,8148,8166,8117],[7850,7852,8172,8167,8166,8117],[7747,7785,8145,8144,7782],[7992,8008,8070,8156,7984,8040],[8137,8126],[7850,7854,7845],[8011,8158,8034,8012]]
for(const [i,ids] of branches.entries()){
 const pts=[]
 for(const id of ids){
  const row=data.roads[id].p.slice()
  if(pts.length&&String(pts.at(-1))!==String(row[0]))row.reverse()
  if(pts.length)assert.deepEqual(pts.at(-1),row[0])
  pts.push(...row)
 }
 g.over=null
 let y,highest=0
 const path=course(pts)
 for(let d=0;d<=path.length;d+=.31){
  const p=path.sample(d)
  g.driveLevel(p)
  const {x,z}=p,h=g.driveHeight(x,z)
  assert(!g.collides(x,z,1.026),'barrier on route '+i+' at '+d)
  if(y!=null)assert(Math.abs(h-y)<.101,'step at '+d+' on '+i)
  highest=Math.max(highest,h-g.height(x,z))
  y=h
 }
 if(i<8)assert(highest>5)
 else assert(highest<.103)
}
console.log('Charlesgate passed eight elevated runs and four separate crossings below.')

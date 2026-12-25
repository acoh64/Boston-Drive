// Exercise the same map records, collision graph, paths, fittings and
// procedural meshes as a desktop start. Run after the normal data build.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {world,canvas} from '../river/map.js'
import {elevation} from '../../relief.js'
import {site} from '../../publicWorks.js'
import {stock} from '../../woods/species.js'
import {nearby} from '../../nearby.js'
import {standardsOnStreet} from '../../streets/lighting.js'
import {locations} from '../../streets/placements.js'
import {air} from '../../atmosphere.js'
import {common} from '../../common.js'
import {commonPlan,stage,pondY,fountainY,fountain,hill} from '../../common/plan.js'
import {pond,courts,footways} from '../../common/survey.js'
import {rink} from '../../common/seasons.js'
import {walkLink,viewpoints} from '../../common/walks.js'
import {checkWalks} from './directions.js'

function bytes(file,packed=false){
 const raw=readFileSync(new URL('../../dist/'+file,import.meta.url))
 const b=packed?gunzipSync(raw):raw
 return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
}
const grid=bytes('relief.bin'),before=new Uint16Array(grid.slice(0))
let park
const {g,scene,data,blocks,mat}=await world({
 prepare:(d,b)=>{park=commonPlan(d,grid,b)}
})
assert(park,'The base map should contain the Common')
g.common=park
g.height=elevation(grid)
canvas()
common(scene,g,mat)
const forest=stock(bytes('forest.bin',true)).filter(t=>park.inside(t.x,t.z)&&!g.skipTree?.(t)&&!g.clearFixture?.(t.x,t.z))
g.sightlines=nearby(forest,16)
g.lightingMap=bytes('lighting.bin',true)
const updateLamps=standardsOnStreet(scene,g,nearby([],16))
const lamps=g.masts.items.filter(p=>park.inside(p.x,p.z))
assert(lamps.length>=240)
for(const p of lamps){
 const {x,z}=p
 for(const q of g.masts.grid.within(x,z,2.24))assert(q===p,'Overlapping lamp posts')
 updateLamps(x,z)
 assert.equal(g.masts.overflow,0)
}
const props=locations(g,bytes('fittings.bin',true))
checkWalks(g,props,forest)

const after=new Uint16Array(grid)
let graded=0
for(let i=0;i<before.length;i++){
 if(after[i]===before[i])continue
 const x=(i%1200-656)*12,z=(Math.floor(i/1200)-660)*12
 assert(park.inside(x,z)&&!g.onRoad(x,z,7),'Grading escaped park ground at '+[x,z])
 graded++
}
assert(graded>70&&graded<920)
assert(!park.inside(331,-108),'Public Garden must remain separate')
assert.equal(g.height(...hill),12.57)
assert(g.height(937,-366)>g.height(...hill)&&g.height(...hill)>g.height(...fountain))
assert.equal(g.height(...fountain),fountainY)
assert(g.water.contains(...fountain)&&g.water.contains(767,-235))
assert(park.pondDistance(767,-235)===0&&park.pondDistance(771,-258)>0)
assert(park.pondDistance(-1000,1000)>500)
for(const p of pond)assert.equal(g.height(...p),pondY)
for(const p of rink)assert(g.water.contains(...p),'Ice went outside the pool')
for(const p of courts)assert(Math.abs(g.height(...p)-6.81)<1e-8)
for(const id of [5064,17775,17379,66138,67360,8653,8654,8631,11220,67527,70764,17776,66276,66297,66474]){
 assert.equal(data.buildings[id].retired,true,'Duplicate building '+id)
 assert(!blocks.some(block=>block.rows.some(row=>row.id===id)),'Duplicate metro geometry '+id)
}
assert(!data.buildings[66575].retired&&!data.buildings[66576].retired,'Preserve Park Street')
assert(!g.collides(750.08,22.49,.46,null),'The brick walk leads through the east tennis gate')
assert(!g.collides(835.07,-227.08,.46,null),'The Tadpole arch stays open')
assert(g.collides(741.31,23.98,.18,null)&&g.collides(726.91,26.2,.18,null),'Court nets')
assert(!g.collides(650.44,89.51,.46,null)&&!g.collides(652.75,-55.6,.46,null),'Clear home plates')

function clear(x,z){
 return !(g.collides(x,z,.46,null)||g.water.contains(x,z)||g.onRoad(x,z,.45)||props.blocks(x,z,.46))
}
let walked=0
assert.equal(footways.length,129)
assert.equal(park.trails.length,36)
for(const {id,road} of park.trails){
 for(let d=0;d<road.length;d+=.45){
  const {x,z}=road.sample(d)
  assert(clear(x,z),'Obstruction on '+id+' at '+[x,z])
 }
 walked+=road.length
}
assert(walked>6300)
assert.equal(walkLink('#boston-common').id,'pond')
assert.equal(walkLink('#common=unknown'),undefined)
assert(viewpoints.length>=10)
for(const v of viewpoints){
 assert.equal(walkLink('#'+v.walkKey).id,v.id)
 assert(park.inside(v.x,v.z)&&clear(v.x,v.z),'Unsafe start at '+v.name)
 assert(forest.every(t=>Math.hypot(t.x-v.x,t.z-v.z)>t.r+.55),'Tree at '+v.name)
 assert([v.yaw,v.pitch,v.fov].every(Number.isFinite))
}

// Trace both curved flights and continue across the raised deck.
const C=site(null,g,...stage,.078)
for(const side of [-1,1]){
 const path=[]
 for(let i=0;i<48;i++){
  const a=side*(1-i/48)
  path.push(C.world(6.2*Math.sin(a),-6.2*Math.cos(a)))
 }
 for(let d=6.2;d>=0;d-=.19)path.push(C.world(0,-d))
 let last
 for(const [x,z] of path){
  const y=g.walkY({x,z})
  assert(!g.collides(x,z,.282,null),'Step wall across the walking line')
  if(last!=null)assert(Math.abs(y-last)<.2,'Vertical jump at '+[x,z])
  last=y
 }
 assert(last-g.height(...stage)>1.97)
}

const object=name=>scene.getObjectByName(name)
function move(season,x=768,z=-236){
 air.bdSeason.value=season
 air.bdTime.value+=1.5
 park.tick(.016,x,z)
}
move(1)
assert(object('Frog Pond · summer spray').visible)
assert(object('Tadpole · spray pad').visible)
assert(!object('Frog Pond · winter skating'),'Avoid allocating skaters in warm weather')
move(1,...fountain)
assert(object('Brewer Fountain · cascades').visible)
const carousel=object('Frog Pond · carousel horses')
const angle=carousel.rotation.y
move(2)
assert.notEqual(carousel.rotation.y,angle,'Carousel needs to rotate')
move(3)
assert.equal(carousel.rotation.y,0)
assert(!object('Frog Pond · summer spray').visible&&!object('Brewer Fountain · cascades').visible)
assert(!object('Tadpole · spray pad').visible)
const ice=object('Frog Pond · winter skating')
assert(ice.visible)
assert.equal(object('Frog Pond skaters · feet').count,35)
move(3,-812,1014)
assert(!ice.visible)
move(3)
assert.equal(object('Frog Pond · winter skating'),ice,'Reuse the ice buffers')
move(0)
assert(!ice.visible&&!object('Frog Pond · summer spray').visible)
assert.equal(scene.children.filter(o=>o.name==='Massachusetts State House · dome').length,1)

let vertices=0,draws=0
for(const root of scene.children){
 if(!/^(Boston Common|Massachusetts State House) ·/.test(root.name))continue
 assert(root.isLOD)
 root.traverse(o=>{
  const geo=o.geometry
  if(!geo)return
  for(const a of Object.values(geo.attributes))assert(a.array.every(Number.isFinite),'Invalid vertex in '+o.name)
  if(geo.index)assert(geo.index.array.every(v=>v<geo.attributes.position.count),'Invalid index in '+o.name)
  vertices+=geo.attributes.position.count
  draws++
 })
}
assert(vertices<370000&&draws<82,'Check the Common mesh budget')
console.log('Common •',graded,'height samples,',Math.round(walked),'m of clear paths,',viewpoints.length,'starts,',lamps.length,'lamps,',draws,'meshes,',vertices,'vertices')

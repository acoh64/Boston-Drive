import * as T from 'three'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {graph,clamp} from '../../roads.js'
import {physics,angle} from '../../sim.js'
import {riverLots,riverDecks} from '../../decks.js'
import {elevation} from '../../relief.js'
import {course} from '../../course.js'
import {restoreTunnel,storrowTrench} from '../../storrowTunnel.js'
import {parkway,parkwayRoads} from '../../parkway.js'
import {parkwayArt} from '../../parkwayArt.js'
import {storrowed} from '../../storrowed.js'
import {storrowLining} from '../../storrowLining.js'
const read=s=>readFileSync(new URL('../../dist/'+s,import.meta.url))
const data=JSON.parse(read('city.json')),grid=read('relief.bin')
const dem=grid.buffer.slice(grid.byteOffset,grid.byteOffset+grid.length)
riverLots(data,dem)
restoreTunnel(data)
const roads=parkwayRoads(data)
const g=graph(data)
g.height=elevation(dem)
riverDecks(g)
const cut=storrowTrench(g)
const pk=parkway(g,roads)
const [main,exit,berk]=cut.lines
const {max,min,abs,hypot}=Math
const S=i=>g.nearest(...data.roads[i].p[0],s=>s.road===data.roads[i],true)
const route=(i,j)=>{
 const path=g.route(S(i),S(j))
 assert.equal(path.fallback,false)
 return course(path)
}
function testLane(a,w,back=false,isRamp=false){
 const dir=back?-1:1
 g.over=null
 let last
 for(let j=0;j<a.length;j+=.2194){
  const d=back?a.length-j:j,p=a.sample(d,w,5.6)
  g.driveLevel(p)
  const y=g.driveHeight(p.x,p.z)
  if(last!==undefined)assert.ok(abs(y-last)<.037,'Grade break at '+[p.x,p.z,y,last])
  last=y
  if(d>2&&d<a.length-2&&!isRamp)assert.equal(g.over?.trench,true)
  assert.ok(!g.collides(p.x,p.z,.961),'Lane blocked at '+[p.x,p.z,dir,w])
 }
}
for(const dir of [false,true]){
 for(const side of [-3.266,-1.844,0,1.844,3.266])testLane(main,side,dir)
 for(const side of [-1.1,.188,.93])testLane(berk,side,dir)
 testLane(route(10906,10335),.463,dir,true)
}
// A legal road crossing above must never switch the player's level.
for(const i of [10906,10912,10909,10913,10335,10330,10269,10244,10177]){
 const c=course(data.roads[i].p)
 g.over=null
 for(let d=0;d<c.length;d+=.1997){
  const p=c.sample(d)
  g.driveLevel(p)
  assert(!g.over&&!g.collides(p.x,p.z,.967),'Surface lane blocked on '+i)
 }
}
function drive(a){
 const p=g.player={...a.sample(.016),v:11,slip:0,spin:0,steering:0,steer:0,delay:0,wheel:0,dist:0,pitch:0,roll:0}
 g.over=null;g.driveHeight=g.height
 let low=false
 for(let j=0;j<8300;j++){
  const d=a.project(p.x,p.z).d
  if(d>a.length-.33){
   assert(low);return
  }
  const b=a.sample(d+7.482)
  const delta=angle(Math.atan2(p.x-b.x,p.z-b.z)-p.yaw)
  const hit=physics(p,{gas:p.v<12,brake:p.v>14,hand:false,turn:clamp(2.65*delta,-1,1)},g,.01)
  if(g.submerged(p.x,p.z))low=true
  assert(!hit,'Collision at '+[p.x,p.z,d])
 }
 assert.fail('Could not finish drive')
}
drive(route(10906,10912));drive(route(10906,10335));drive(route(10177,10330))
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>new Proxy({
 measureText:s=>({width:String(s).length*35}),createLinearGradient:()=>({addColorStop(){}}),
 createRadialGradient:()=>({addColorStop(){}})
},{get:(o,k)=>o[k]||(()=>{})})})}

const scene=new T.Scene()
storrowLining(scene,g,new T.MeshLambertMaterial())
const mesh=scene.getObjectByName('Storrow · cut and cover, Otter exit and Berkeley underpass')
const a=mesh.geometry.attributes
for(const attr of Object.values(a))assert(attr.array.every(Number.isFinite))
let count=0
for(let j=0;j<a.position.count;j+=4){
 if(![1,4].includes(a.finishId.getX(j)))continue
 const pt=i=>new T.Vector3().fromBufferAttribute(a.position,j+i)
 const v=[0,1,2,3].map(pt)
 for(const m of [.116,.5,.884]){
  const p=v[0].clone().lerp(v[1],.5).lerp(v[3].clone().lerp(v[2],.5),m)
  assert(abs(cut.height(p.x,p.z)+.022-p.y)<.098,'Road not flush at '+[p.x,p.z,p.y])
  count++
 }
}
assert(count>800)
console.log('Drove three Storrow routes, checked upper roads, reverse lanes and',count,'points on the tunnel pavement.')

g.over=null
parkwayArt(scene,g,new T.MeshLambertMaterial())
const flash=storrowed(scene,g,new T.MeshLambertMaterial())
assert(pk.low.length>=14)
const {wb,eb,ne,jam}=pk
assert(g.collides(jam.x,jam.z,1.221))
for(const d of [2401,2421]){
 const q=wb.sample(d,2.21,5)
 assert(g.collides(q.x,q.z,1.167))
 flash(.031,q.x,q.z)
}
const pass=course([2347,2388,2400,2406,2412,2418,2423,2429,2433,2468].map(d=>wb.sample(d,-2.166,3)))
for(let d=0;d<pass.length;d+=.33){
 const q=pass.sample(d)
 assert(!g.collides(q.x,q.z,1.312))
}
for(const path of [wb,eb,ne])for(let d=21;d<Math.min(path.length-5,4704);d+=.794){
 for(const l of [-2.19,0,2.34]){
  const p=path.sample(d,path===wb?pk.weave(d,l):l,4)
  g.driveLevel(p)
  assert(!g.collides(p.x,p.z,1.242),'Storrow barrier at '+[path.dir,d,l])
 }
}
console.log('Checked six parkway lanes, the collision scene and clearance around the taper.')

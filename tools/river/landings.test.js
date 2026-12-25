import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {graph} from '../../roads.js'
import {elevation} from '../../relief.js'
const read=name=>readFileSync(new URL('../../dist/'+name,import.meta.url))
import {addEastBoston} from '../../eastBoston.js'
import {districts} from '../../harbor.js'
import {passages} from '../../passage.js'
const data=JSON.parse(read('city.json'))
addEastBoston(data);districts(data,JSON.parse(read('harbor.json')))
import {mergeModels} from '../../cityModel.js'
import {gunzipSync}from 'node:zlib'
import {MeshoptDecoder} from 'meshoptimizer/decoder'
await MeshoptDecoder.ready
const cityBuf=gunzipSync(read('metro.bin')),stores=JSON.parse(read('storefronts.json'))
const blocks=mergeModels(data,stores,cityBuf.buffer.slice(cityBuf.byteOffset,cityBuf.byteOffset+cityBuf.length))
import {squareLots} from "../../copley.js"
squareLots(data,blocks)
import {riverDecks,riverLots} from '../../decks.js'
const grid=read('relief.bin')
riverLots(data,grid.buffer,blocks)
import {parkLots} from '../../hatch.js'
parkLots(data,blocks)
import {clubLots,memorialBank,landings,stations} from '../../wharves.js'
clubLots(data,blocks)
import {parkService,embankment} from '../../embankment.js'
parkService(data,blocks)
const g=graph(data)
g.height=elevation(grid.buffer.slice(grid.byteOffset,grid.byteOffset+grid.length))
import {bowker} from '../../bowker.js'
memorialBank(g)
bowker(g,data)
passages(g);riverDecks(g)
const {abs}=Math
import {course} from '../../course.js'
import {riverTrails} from '../../riverTrails.js'
import {promenades} from '../../esplanade.js'
riverTrails(g)
promenades(data,g)

import {site} from '../../publicWorks.js'
const land=landings(g),[cb,mi,uc,ha,re]=Object.values(stations).map(k=>site(null,g,...k))

// Exercise the real artwork and every post it adds. The runner and bike lanes
// follow this centerline, even at narrow points beside the play equipment.
import * as T from 'three'
import {esplanade} from '../../esplanade.js'
import {fleet} from '../../fleet.js'
import {boatHouses} from '../../clubs.js'
import {hatchShell} from '../../hatch.js'
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>new Proxy({
 measureText:s=>({width:String(s).length*35}),createLinearGradient:()=>({addColorStop(){}}),
 createRadialGradient:()=>({addColorStop(){}})
},{get:(o,k)=>o[k]||(()=>{})})})}

const scene=new T.Scene(),mat=new T.MeshLambertMaterial()
for(const add of [hatchShell,boatHouses,fleet,embankment,esplanade])add(scene,g,mat)
scene.traverse(o=>{
 if(o.geometry)for(const attr of Object.values(o.geometry.attributes))assert.ok(attr.array.every(Number.isFinite),o.name)
})
for(let d=0;d<g.esplanade.main.length;d+=.326){
 const {x,z}=g.esplanade.main.sample(d)
 assert.equal(g.collides(x,z,.35,null),false,'Shared-use path obstruction at '+[x,z])
}
function take(s,points){
 const path=course(points.map(([x,z])=>s.world(x,z)))
 const errors=[]
 let y
 for(let d=0;d<=path.length;d+=.0471){
  const {x,z}=path.sample(d),h=g.walkY({x,z})
  if(g.collides(x,z,.282,null)||y!=null&&abs(h-y)>.23)errors.push([d.toFixed(2),h.toFixed(2),s.local(x,z).map(v=>v.toFixed(1))])
  y=h
 }
 assert.deepEqual(errors,[])
}
take(mi,[[0,-27],[0,-13],[31.947,-13],[31.947,5],[1,6],[-60,6]])
take(cb,[[12,8],[12,.9],[-4,.92],[-4,-25.6],[17,-25.6],[17,-18]])
for(const d of land.pontoons)if(d.gangway){
 const [a,b,c,e]=d.p.slice([813505791,813542633].includes(d.id)?2:3)
 const center=(v,w)=>v.map((x,i)=>(x+w[i])*.5)
 take(site(null,g,0,0),[center(b,c),center(a,e),center(d.p[0],d.p[1]).map((v,i)=>v*.74+center(a,e)[i]*.26)])
}
assert(land.count>175)
for(const {start:{x,z,yaw},gate} of Object.values(land.launch)){
 assert(!land.hit(x,z,2.32))
 assert(land.dock(gate.x,gate.z))
 assert(!g.collides(gate.x,gate.z,.31))
 for(let d=-2.31;d<102;d+=.339){
  const a=x-Math.sin(yaw)*d,b=z-Math.cos(yaw)*d
  assert(g.water.contains(a,b)&&!land.hit(a,b,1.061),'No clear sailing channel')
 }
}
const grades=[]
for(const s of g.segments)if(s.road.n==='Memorial Drive'&&s.a.x>-2078&&s.a.x< -370){
 let grade=0
 for(let l of [-s.w+1,0,s.w-1])for(let d=0;d<s.len;d+=.597){
  const pos=d=>g.height(s.a.x+s.dx*d-s.dz*l,s.a.z+s.dz*d+s.dx*l)
  grade=Math.max(grade,abs(pos(d+1)-pos(d)))
 }
 if(grade>.071)grades.push([grade.toFixed(3),s.a.x,s.a.z])
}

assert.deepEqual(grades,[])
console.log('Verified Wood Pavilion stair descent, Community Boating, six gangways and Memorial Drive grades.')

import * as T from 'three'
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {canvas,world} from '../river/map.js'
import {civic} from '../../civic.js'
import {busNetwork} from '../../traffic/transit.js'
import {curbPlan} from '../../traffic/stops.js'
import network from '../../dist/bus.json' with {type:'json'}
import {mass,reserveStation,stairs,escalators,lifts,shelters,coveredStops} from '../../streets/headhouses.js'
import {centralSquare} from '../../streets/central.js'

canvas()
const create=document.createElement
document.createElement=()=>{
 const c=create(),ctx=c.getContext('2d')
 ctx.createImageData=(w,h)=>({data:new Uint8ClampedArray(w*h*4)})
 c.getContext=()=>ctx
 return c
}
const {scene,g,blocks,mat}=await world()
const read=name=>gunzipSync(readFileSync(new URL('../../dist/'+name,import.meta.url)))
const p=read('asphalt.bin')
const detail=JSON.parse(read('details.bin'))
g.transit=busNetwork(g,network)
curbPlan(g)
reserveStation(g,detail)
assert.equal(detail.subway.length,5)
assert.equal(g.portals.length,8)
assert.equal(g.transit.stops.filter(s=>coveredStops.has(s.id)&&s.flag&&!s.seating).length,2)
const u=Math.cos(mass[2]),v=Math.sin(mass[2])
const xy=(a,b)=>[mass[0]+a*u-b*v,mass[1]+a*v+b*u]
const [x,z]=xy(55,0)
const pavement=new T.Scene()
civic(pavement,g,detail,p.buffer.slice(p.byteOffset,p.byteOffset+p.byteLength))(x,z)
pavement.updateMatrixWorld(true)
function trace(a,b){
 const [x,z]=xy(a,b)
 return new T.Raycaster(new T.Vector3(x,21,z),new T.Vector3(0,-1,0)).intersectObjects(pavement.children)
}
for(const [id,x,z]of [...escalators,...shelters]){
 assert.ok(!blocks.some(b=>b.rows.some(r=>r.id===id)))
}
for(const [x,z]of [...stairs,...lifts])assert.ok(g.collides(...xy(x,z),.1))
for(const [,x,z]of shelters)assert.ok(!g.solids.contains(...xy(x,z)))
for(const [x,z,d,w]of [...stairs,...escalators.map(([,x,z,,d])=>[x,z,d-1.154,.969])]){
 for(const a of [-.76,0,.76])for(const b of [-.61,0,.61])assert.equal(trace(x+a*d,z+b*w).length,0)
}
assert.ok(trace(54,8).length>0)
const move=centralSquare(scene,g,mat)
const tread=scene.getObjectByName('Central · up escalator 85184')
const before=tread.instanceMatrix.array.slice()
for(let i=0;i<110;i++)move(.1,x,z)
assert.notDeepEqual(tread.instanceMatrix.array,before)
let parts=0
scene.getObjectByName('Central Square station').traverse(o=>{
 if(o.geometry){
  assert(o.geometry.attributes.position.array.every(Number.isFinite),o.name)
  if(o.instanceMatrix)assert(o.instanceMatrix.array.every(Number.isFinite),o.name)
  parts++
 }
})
assert.ok(parts>=8)
console.log('Central · six stairways, two moving escalators, eight pavement cuts, two lifts and two covered stops')

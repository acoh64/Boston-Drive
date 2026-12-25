import * as T from 'three'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {world} from '../river/map.js'
import {roofSurface} from './roof.js'
import {piece,rooftops} from '../../houses/roofline.js'
import {captureView,skyFlight,heading,skyView,skyline,encodeView} from '../../skyCamera.js'

const {abs,min,cos,sin,hypot,PI}=Math
const buffer=readFileSync(new URL('../../dist/roofs.bin',import.meta.url))
const data=JSON.parse(gunzipSync(buffer))
const {g,scene,blocks,mat}=await world({paint:false})
const hosts=new Map(blocks.flatMap(b=>b.rows).map(r=>[r.id,r]))
const cache=new Map(),counts=Array(9).fill(0)
for(const row of data){
 assert(row.length===12&&row.every(Number.isSafeInteger))
 const {id,k,x,z,y,w,d,h,base,u,v,dx,dz}=piece(row)
 assert(k>=0&&k<9&&min(w,d,h,base)>0&&w<=64&&d<=22&&h<4)
 counts[k]++
 if(!cache.has(id))cache.set(id,roofSurface(hosts.get(id)))
 const support=cache.get(id).seat(x,z,u,v,w,d)
 assert(support,'Roof missing under '+row)
 if(k===3){
  // Include the 76 mm return, the tilt mismatch at the most
  // exposed corner and local variation along the roof surface.
  const margin=(abs(dx-support.dx)*w+abs(dz-support.dz)*d)*.5+support.err
  assert(y-support.mid-margin>.105,'Panel hits the roof at '+row)
 }else{
  assert(abs(y-support.hi)<.00501)
  assert(y-base<support.lo-.024)
 }
}
const surveyed=counts.slice(0,4).reduce((a,b)=>a+b,0)
assert(surveyed>7750&&counts[3]>1200&&data.length>38000&&cache.size>16000)
const lod=rooftops(scene,mat,data),camera=new T.PerspectiveCamera()
let last,peak=0
for(let index=0;index<skyline.length;index++){
 const q=skyView(g,index)
 assert(g.inBounds(q.x,q.z)&&g.nearest(q.x,q.z,null,true)?.d<172)
 assert(skyView(g,index,4/3).fov>q.fov)
 const v=captureView(g,q,1),height=v.altitude
 for(let t=0;t<=45;t+=.75){
  const x=q.x-t*sin(q.yaw),z=q.z-t*cos(q.yaw)
  assert(height+t*Math.tan(q.pitch)>g.height(x,z)+g.solids.top(x,z)+.41,q.title+' composition blocked')
 }
 for(let i=0;i<6;i++)skyFlight(g,v,new Set(),.016,0,0)
 assert(!v.modified&&v.altitude===height)
 camera.position.set(v.x,height,v.z)
 camera.updateMatrixWorld();lod.update(camera)
 if(last)assert.equal(last.parent,null)
 last=lod.children[0]
 let triangles=0
 for(const o of lod.children){
  assert(o.geometry.boundingSphere.radius<138)
  triangles+=o.geometry.index.count/3
 }
 peak=Math.max(peak,triangles)
 const loc=encodeView(v,-2.243,.071,-.051,{x:29.98,z:-135.887}).map(Number)
 assert(loc.length===9&&loc.every(Number.isFinite))
 assert(abs(Math.cos(loc[3])-cos(v.yaw+.071))<.000006&&abs(loc[4]-v.pitch+.051)<.000006)
 assert.deepEqual(loc.slice(6),[q.eye,29.98,-135.887])
}
assert(peak>20000&&peak<120000)
assert.equal(heading(PI),'180°')
assert.equal(heading(-PI/2),'090°')
const surface={height:()=>1,solids:{top:(x,z)=>x>3?9:0},inBounds:(x,z)=>x<19}
const c=captureView(surface,{x:0,z:0,yaw:0,pitch:.1,fov:54,eye:3})
function move(n,...keys){
 const controls=new Set(keys)
 for(let i=0;i<n;i++)skyFlight(surface,c,controls,1/60,0,0)
}
move(70,'KeyD')
assert(c.x>2.86&&c.x<=3&&c.limit&&c.modified)
move(87,'KeyD','Space')
assert(c.x>7&&c.eye>10&&!c.limit)
move(125,'ShiftRight')
assert(abs(c.eye-9.28)<.0001)
move(660,'KeyD','Space','ArrowUp')
assert(c.x<19&&c.x>18&&c.eye===221&&c.pitch===1.44)
move(60,'ArrowLeft')
assert(c.yaw>1&&hypot(c.vx,c.vz)<.01)
console.log('Roof fit across',cache.size,'buildings ·',surveyed,'mapped ·',counts[3],'solar ·',data.length,'total ·',skyline.length,'clear tour stops · peak',peak,'triangles')

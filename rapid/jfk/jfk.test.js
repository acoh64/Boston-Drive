// Run with node rapid/jfk/jfk.test.js after the desktop data build.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {MeshoptDecoder} from 'meshoptimizer/decoder'
import {addEastBoston} from '../../eastBoston.js'
import {districts} from '../../harbor.js'
import {mergeModels,buildSurvey} from '../../cityModel.js'
import {graph} from '../../roads.js'
import {elevation} from '../../relief.js'
import {riverDecks} from '../../decks.js'
import {terrain} from '../../landscape.js'
import {canvas} from '../../tools/river/map.js'
import {redPath as path,columbia,platformHeight,carPose,localRide} from '../red.js'
import {doorCenters} from '../cars/layout.js'
import {rapidTransit} from '../index.js'
import {buildJFK,cutJFK,decksJFK,reserveJFK} from './index.js'
import {jfkFollow} from './profile.js'
import {shore,sides} from './islands.js'

const {floor,hypot,abs,max,min,sin,cos}=Math
const read=name=>readFileSync(new URL('../../dist/'+name,import.meta.url))
const buffer=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)
const data=JSON.parse(read('city.json')),stores=JSON.parse(read('storefronts.json'))
addEastBoston(data);districts(data,JSON.parse(read('harbor.json')))
await MeshoptDecoder.ready
const blocks=mergeModels(data,stores,buffer(gunzipSync(read('metro.bin'))))
const before=blocks.flatMap(b=>b.rows)
reserveJFK(data,blocks)
const after=new Set(blocks.flatMap(b=>b.rows))
assert.deepEqual(before.filter(row=>!after.has(row)).map(row=>row.id).sort(),[54729,56120])
for(const i of [54729,54730,54731,54732,54733,56120])assert(data.buildings[i].retired)
for(const i of [58027,58072])assert(!data.buildings[i].retired)
const g=graph(data)
g.height=elevation(buffer(read('relief.bin')))
decksJFK(g,data);riverDecks(g)
g.rapid=rapidTransit(g);cutJFK(g)
canvas()
const make=document.createElement
document.createElement=()=>{
 const el=make(),ctx=el.getContext('2d')
 ctx.createImageData=(w,h)=>({data:new Uint8ClampedArray(w*h*4)})
 el.getContext=()=>ctx
 return el
}
const scene=new T.Scene(),mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const stop=path.lookup.get('jfk'),camera=new T.PerspectiveCamera()
terrain(scene,data,g)
buildSurvey(scene,blocks,g,mat)
buildJFK(scene,g,mat)
const local=scene.children.filter(o=>o.name.includes('Columbia')||o.name.includes('JFK'))
assert.equal(local.length,4)
function focus(x,z){
 camera.position.set(x,7,z);camera.updateMatrixWorld(true)
 for(const lod of local)lod.update(camera)
}
focus(0,0)
assert(local.every(lod=>!lod.children[0].visible))
focus(stop.x,stop.z)
assert(local.every(lod=>lod.children[0].visible))
const board=scene.getObjectByName('JFK/UMass · next train').material.map
const original=g.rapid.arrival,version=board.version
g.rapid.arrival=()=>({eta:0,t:3,dwell:13})
focus(0,0)
assert.equal(board.version,version)
focus(stop.x,stop.z)
assert(board.version>version)
const settled=board.version
focus(stop.x,stop.z)
assert.equal(board.version,settled)
g.rapid.arrival=original

// Index rendered triangles in 4 m cells. Include the real DEM, roads
// and nearby surveyed buildings so a roof-only lot cannot grow through
// the train, and a terrain triangle cannot close the open cutting.
const cells=new Map(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
const tri=new T.Triangle(a,b,c),box=new T.Box3()
function index(mesh){
 const {attributes,index}=mesh.geometry,p=attributes.position
 const idx=index?.array??Uint32Array.from({length:p.count},(_,i)=>i)
 for(let i=0;i<idx.length;i+=3){
  a.fromBufferAttribute(p,idx[i]);b.fromBufferAttribute(p,idx[i+1]);c.fromBufferAttribute(p,idx[i+2])
  box.setFromPoints([a,b,c])
  if(box.max.x<1482||box.min.x>2050||box.max.z<3080||box.min.z>3960)continue
  for(let x=floor((box.min.x-1.92)/4);x<=floor((box.max.x+1.92)/4);x++){
   for(let z=floor((box.min.z-1.92)/4);z<=floor((box.max.z+1.92)/4);z++){
    const key=x*3000+z,pool=cells.get(key)??[]
    if(!pool.length)cells.set(key,pool)
    pool.push(mesh,idx,i,box.min.y,box.max.y)
   }
  }
 }
}
let count=0
for(const lod of local)lod.traverse(o=>{
 if(!o.isMesh)return
 for(const attr of Object.values(o.geometry.attributes))assert(attr.array.every(Number.isFinite))
 count+=o.geometry.index.count/3
})
assert(count<235000)
focus(stop.x-170,stop.z-348)
for(const o of scene.children)if(o.isLOD)o.update(camera)
scene.traverse(m=>{if(m.isMesh)index(m)})
function clear(p,low,high,halfWidth,label){
 const rows=cells.get(floor(p.x/4)*3000+floor(p.z/4))||[]
 box.min.set(-.256,low,-halfWidth);box.max.set(.256,high,halfWidth)
 for(let i=0;i<rows.length;i+=5){
  if(rows[i+4]<p.y+low||rows[i+3]>p.y+high)continue
  const mesh=rows[i],idx=rows[i+1],attr=mesh.geometry.attributes.position,j=rows[i+2]
  function localPoint(v,k){
   const n=idx[j+k],x=attr.getX(n)-p.x,z=attr.getZ(n)-p.z
   v.set(x*p.dx+z*p.dz,attr.getY(n)-p.y,z*p.dx-x*p.dz)
  }
  localPoint(a,0);localPoint(b,1);localPoint(c,2)
  if(box.intersectsTriangle(tri))assert.fail(label+' hit '+mesh.name+' triangle '+j/3+' at '+p.x+', '+p.z)
 }
}
for(const dir of sides){
 for(let d=columbia+.5;d<=14486;d+=.5){
  clear(path.track(d,dir),.244,4.94,1.588,'Track '+dir+' at '+d)
  const h=d<columbia+48?3.781:d>14140?jfkFollow(d):6.85
  clear(path.track(d,dir,0,h),-.21,.21,.21,'Follow camera '+dir+' at '+d)
  if(abs(d-stop.d)<62.25)clear(path.track(d,dir,-2.689,platformHeight),.035,2.069,.862,'Platform '+dir+' at '+d)
 }
}

// Invert the smoothed tangent used by the train and traveler poses.
function location({x,z}){
 let d=stop.d,p
 for(let i=0;i<4;i++){
  p=path.sample(d)
  d+=(x-p.x)*p.dx+(z-p.z)*p.dz
 }
 return [d-stop.d,(z-p.z)*p.dx-(x-p.x)*p.dz,p]
}
const room=scene.getObjectByName('JFK/UMass · Ashmont and Braintree platforms')
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0)
for(const dir of sides){
 for(const t of [-69,-62.24,-36.8,-15,0,17,36.8,62.24,69]){
  for(const width of [1.667,1.693,1.94,2.64,3.438]){
   const p=path.track(stop.d+t,dir,-width,platformHeight+.126)
   ray.set(new T.Vector3(p.x,p.y,p.z),down)
   ray.far=.132
   assert.equal(ray.intersectObject(room,false).length>0,width>1.68,'Platform edge at '+t+' '+dir+' '+width)
  }
 }
 for(let i=0;i<6;i++){
  const car=carPose(path,stop.d+dir*(i-2.5)*path.spacing,dir)
  for(const x of doorCenters){
   const [,l]=location(localRide(car,x,platformHeight,-1.51))
   const gap=1.68-dir*(path.offset(stop.d,dir)-l)
   assert(gap>.01&&gap<.205,'Door gap '+gap)
  }
 }
}
const waiting=g.rapid.jfkPeople
assert(waiting.length>14&&waiting.length<64)
for(const person of waiting){
 const [t,l,p]=location(person)
 const branch=l<shore*.5,mid=branch?shore:0,side=Math.sign(l-mid)
 assert(abs(l-mid)>2.281&&abs(l-mid)<2.965)
 assert(abs(person.y-path.level(stop.d)-platformHeight)<.002)
 const toward=side*(-sin(person.yaw)*p.dz+cos(person.yaw)*p.dx)
 assert(toward>.841,'Passenger facing away from track')
 for(let i=0;i<6;i++)for(const x of doorCenters){
  assert(abs(t-(i-2.5)*path.spacing-x)>.88,'Passenger blocking doors')
 }
}
const gates=g.rapid.gates
g.player=gates.park(stop,-1)
assert.equal(g.player.s.road.n,'William T. Morrissey Boulevard')
const street=gates.outside(stop,-1),gate=gates.door(street)
assert.equal(gate.key,'busway')
for(let i=0;i<=180;i++){
 const t=i/180,x=g.player.x+(gate.x-g.player.x)*t,z=g.player.z+(gate.z-g.player.z)*t
 assert(!g.collides(x,z,.294,null),'Blocked approach at '+x+', '+z)
}
for(const o of g.offStreet)assert(!g.collides(o.x,o.z,1.16,null))
for(const o of g.planted)assert(!g.onRoad(o.x,o.z,.52))

// Sweep existing street centerlines, checking both physical collision
// and visual clearance under bridges even when the road graph is clear.
for(const s of g.segments){
 if(max(s.a.x,s.b.x)<1450||min(s.a.x,s.b.x)>2000||max(s.a.z,s.b.z)<3060||min(s.a.z,s.b.z)>3970)continue
 const dx=(s.b.x-s.a.x)/s.len,dz=(s.b.z-s.a.z)/s.len
 for(let d=.016;d<s.len;d+=.45){
  const x=s.a.x+dx*d,z=s.a.z+dz*d
  const y=(s.bridge?s.bridge.height:g.height)(x,z)
  assert(!g.collides(x,z,.974,s.bridge||null),'Obstacle on '+s.road.n)
  clear({x,y,z,dx,dz},.281,2.211,1.085,'Car on '+s.road.n)
 }
}
const [main,cross]=g.jfkDecks
for(const b of [main,cross])for(const arm of b.all){
 let last
 for(let d=0;d<arm.length;d+=.25){
  const {x,z}=arm.sample(d),h=b.height(x,z)
  assert.equal(Number.isFinite(h),true)
  if(last!=null)assert(abs(h-last)*4<.15,'Steep landing on '+arm.ids)
  last=h
 }
}
for(const [deck,course] of [[main,[0]],[cross,[4,2,1]],[cross,[0,-2,3]],[cross,[4,2,5]],[cross,[6,3]]]){
 g.over=null
 for(const j of course){
  const a=deck.all[abs(j)]
  if(!a.entry&&!a.exit&&g.over==null)g.over=deck
  for(let t=0;t<a.length;t+=.41){
   const p=a.sample(j<0?a.length-t:t)
   g.driveLevel(p)
   assert(!g.collides(p.x,p.z,1.031,g.over))
   assert(abs(deck.height(p.x,p.z)-g.driveHeight(p.x,p.z))<.25)
  }
 }
}
for(const i of [13662,13763]){
 g.over=null
 for(const s of g.segments.filter(s=>s.road===data.roads[i])){
  for(let d=.01;d<s.len;d+=.245){
   const k=d/s.len,x=s.a.x+(s.b.x-s.a.x)*k,z=s.a.z+(s.b.z-s.a.z)*k
   g.driveLevel({x,z})
   assert(!g.over&&!g.collides(x,z,1.07,null),'Through lane on '+i+' mounted ramp')
  }
 }
}
console.log('JFK/UMass',count,'triangles,',waiting.length,'travelers,',main.all.length+cross.all.length,'road spans. Train, follow, street and passenger clearances passed.')

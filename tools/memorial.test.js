// Carmen Park. Exercise the game collision checks and surveyed geometry
// on the real terrain. Only texture painting is stubbed for Node.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {graph} from '../roads.js'
import {elevation,groundObjects} from '../relief.js'
import {dress} from '../street.js'
import {memorial,memorialVisit,nearMemorial} from '../memorial.js'
import {pavement} from '../walkSpace.js'
import {spawn} from '../sim.js'

function read(file){
 const data=readFileSync(new URL('../dist/'+file,import.meta.url))
 return data[0]===31?gunzipSync(data):data
}
const noop=()=>{},gradient=()=>({addColorStop:noop})
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,
 getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??noop})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const city=JSON.parse(read('city.json')),detail=JSON.parse(read('details.bin'))
const scene=new T.Scene(),g=graph(city)
g.height=scene.userData.height=elevation(Uint8Array.from(read('relief.bin')).buffer)
g.parking=detail.parking
memorial(T,scene,g,city)
groundObjects(scene.children,g.height)
const glass=scene.children.find(m=>m.material.isMeshStandardMaterial&&m.material.transparent)
assert(glass,'Missing transparent glass')
assert.equal(glass.geometry.index.count,132*6,'Six towers, each with 22 panes')
const walls=scene.children.filter(m=>!m.material.isShaderMaterial) // Ignore the vapor.
for(const m of walls){
 for(const attr of Object.values(m.geometry.attributes))assert(attr.array.every(Number.isFinite),m.name)
}
dress(scene,g,detail) // Include actual tree, lamp and street furniture collisions.

// Surveyed centers of the first and last covered spans, in game metres.
const start=[1463.38,-795.015],end=[1452.595,-825.96]
const axis=new T.Vector2(end[0]-start[0],end[1]-start[1]),length=axis.length()
axis.normalize()
const point=(d,s=0)=>[start[0]+d*axis.x-s*axis.y,start[1]+d*axis.y+s*axis.x]
const {x,z,yaw,pitch,fov}=memorialVisit,car={}
spawn(car,g.nearest(x,z,s=>s.road.n==='Union Street',true))
const canWalk=(x,z)=>pavement(g,car,x,z)
assert(canWalk(x,z),'The memorial starting point is blocked')
for(const offset of [-.41,0,.41]){
 // Check each lane from one approach to the other at less than half a step.
 const steps=Math.ceil((length+20)/.02)
 for(let i=0;i<=steps;i++){
  const p=point(-10+(length+20)*i/steps,offset)
  assert(nearMemorial({x:p[0],z:p[1]}))
  assert(canWalk(...p),'Blocked memorial walkway at '+p)
 }
}

const eye=(x,z)=>new T.Vector3(x,g.height(x,z)+1.65,z)
const camera=new T.PerspectiveCamera(fov,16/9,.056,100)
camera.position.copy(eye(x,z));camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld()
for(let i=0;i<6;i++){
 const d=length*i/5,center=eye(...point(d)),screen=center.clone().project(camera)
 assert(Math.abs(screen.x)<.02&&Math.abs(screen.y)<.65&&Math.abs(screen.z)<1,'Tower outside the start view')
 const direction=center.clone().sub(camera.position)
 const ray=new T.Raycaster(camera.position,direction.clone().normalize(),0,direction.length())
 assert.equal(ray.intersectObjects(walls,false).length,0,'Obstructed view to tower '+(i+1))
 for(const side of [-1,1]){
  for(let j=-9;j<=9;j++)assert(!canWalk(...point(d+.1*j,side)),'Missing side collision at tower '+(i+1))
  ray.set(center,new T.Vector3(-axis.y*side,0,axis.x*side))
  const hit=ray.intersectObject(glass,false)[0]
  assert(hit&&hit.distance>.9&&hit.distance<1.18,'Missing side pane at tower '+(i+1))
 }
}
console.log('Memorial passed · 3 walk-throughs, 12 glass sides, 132 panes and 6 clear sightlines')

import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {world,canvas} from '../river/map.js'
import {pedestrians} from '../../pedestrians.js'
import {junctions} from '../../signals.js'
import {installSections} from '../../traffic/sections.js'
import {extras,wardrobe} from '../../crowd/body.js'
import {sidewalkKit} from '../../crowd/streetwear.js'
import {animator,width} from '../../crowd/pose.js'
import {pets} from '../../crowd/kennel.js'
import {addTraffic} from '../../traffic.js'

canvas()
const {scene,g,stores}=await world({bands:true})
const {signals,parking}=JSON.parse(gunzipSync(readFileSync('dist/details.bin')))
const step=junctions(g,signals).prepare(scene),buf=readFileSync('dist/sections.bin')
installSections(g,buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length))
g.desktop=true;g.parking=parking
g.shops=stores.rows.map(([name,,,id,x,z,X,Z])=>({name,id,x:(x+X)/2,z:(z+Z)/2}))
g.weather={hour:17.12,season:1,wet:0}
const t=g.traffic=addTraffic(scene,g),walk=pedestrians(scene,g)
const {hypot}=Math
const roles=new Set(),clubs=new Set(),coats=new Set(),dt=.076
const matrix=new Float32Array(width*4),dog=new Float32Array(width*4)
const pose=animator(matrix,sidewalkKit),animal=animator(dog,pets)
let visits=0,joins=0,total=0,wet=0,trips=0,shots=0,leash=0,sniff=0,jogs=0
const belt=scene.getObjectByName('Woven leads').geometry
for(const [x,z] of [[-2386,-1287],[-192.8,434.4],[-1488,-465.8],[-3632,-2349.6],[1469,1237],[-2417,-1159]]){
 Object.assign(g.player,{x:x-110,z:z+260,yaw:0,v:0})
 g.onFoot={x,z}
 t.reset();walk.reset()
 const previous=new Map()
 for(let i=0;i<240;i++){
  g.weather.wet=+(i>153)
  step(dt,x,z);t(x,z,dt);walk.update(dt)
  walk.forEach(p=>{
   const a=previous.get(p)
   assert(Number.isFinite(p.x+p.z+p.yaw+p.motion))
   if(a){
    const move=hypot(a.x-p.x,a.z-p.z)
    assert(move<=dt*4.21,'Corner jump at '+p.s.road.n)
    if(p.role==='runner'&&move>2.15*dt)jogs++
   }
   if(!p.cross){
    assert(!g.onRoad(p.x,p.z,.12))
    assert(!g.collides(p.x,p.z,.287))
   }
   if(p.join&&!a?.join)joins++
   previous.set(p,{x:p.x,z:p.z,join:!!p.join})
   roles.add(p.role);total++
   if(p.print&&p.role==='student')clubs.add(p.print)
   if(i%7===0){
    pose(p,g,i*dt,0)
    assert(matrix.every(Number.isFinite))
    if(matrix[252]&extras.umbrella){
     assert(g.weather.wet&&!(matrix[252]&(extras.camera|extras.cup|extras.bag)));wet++
    }
    if((matrix[252]&extras.camera)&&p.photo>.994){
     // Grip to camera center, transformed into the same local frame.
     for(const k of [10,13]){
      const d=k*12
      const dist=hypot(matrix[d+3]-matrix[171],matrix[d+7]-matrix[175],matrix[d+11]-matrix[179])
      assert(dist<.141&&dist>.074)
     }
     assert(hypot(matrix[15]-matrix[171],matrix[19]+.1-matrix[175],matrix[23]-.091-matrix[179])<.176)
     shots++
    }
   }
   const q=p.dog
   if(!q||p.alpha<.95||i<12)return
   visits++
   if(q.alpha<.734||q.range>40)return
   coats.add(q.style)
   animal(q,g,i*dt,0)
   assert(dog.every(Number.isFinite))
   const length=q.hand.distanceTo(q.ring)
   assert(length>.04&&length<2.67)
   if(q.sniff>.813)sniff++
   if(!p.cross&&!g.onRoad(q.x,q.z,-.23))leash++
   trips++
  })
  assert(belt.drawRange.count%330===0)
  if(i%8===0&&belt.drawRange.count)assert(belt.getAttribute('position').array.every(Number.isFinite))
 }
}
assert(wet>92&&shots>115&&joins>65&&jogs>820)
assert(visits>2100&&trips>562&&leash>trips*.91&&sniff>90)
assert(clubs.has(1)&&clubs.has(2)&&coats.size>=5)
for(const role of ['tourist','dog','local','runner','work','student','shopper'])assert(roles.has(role))
for(let lod=0;lod<3;lod++)for(const geo of [pets.model(lod),wardrobe(lod,sidewalkKit)]){
 const A=geo.getAttribute('bindInfo')
 assert.equal(A.count,geo.getAttribute('position').count)
 for(let i=0;i<A.count;i++)assert(A.getX(i)<15&&A.getY(i)<13)
 for(const a of Object.values(geo.attributes))assert(a.array.every(Number.isFinite))
}
walk.reset()
assert.equal(belt.drawRange.count,0)
assert.equal(scene.getObjectByName('Neighborhood dogs · feet').count,0)
console.log('Sidewalks · '+total+' samples, '+joins+' continuous turns, '+shots+' viewfinder poses, '+coats.size+' dog coats, rain and backpacks')

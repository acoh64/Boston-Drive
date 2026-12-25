// Real road and pub geometry. Only the street textures are stubbed for Node.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {graph} from '../roads.js'
import {dress} from '../street.js'
import {favorites,favoriteStop} from '../favorites.js'
import {spawn} from '../sim.js'
import {addTraffic} from '../traffic.js'
import {pedestrians} from '../pedestrians.js'
import {inward,world,local,gaze,distance,entrance,stationList,pubFree,cameraFree,
 pubPath,atCar,pavement,stepOut} from '../walkSpace.js'

function samples(p,q,check){
 const n=Math.ceil(distance(p,q)/.022)||1
 for(let i=0;i<=n;i++){
  const x=p.x+(q.x-p.x)*i/n,z=p.z+(q.z-p.z)*i/n
  assert(check(x,z),'Blocked route at '+JSON.stringify(local(x,z)))
 }
}

const car={},g=graph(JSON.parse(readFileSync('dist/city.json'))),scene=new T.Scene()
const bytes=readFileSync('dist/details.bin'),detail=JSON.parse(bytes[0]===31?gunzipSync(bytes):bytes)
const ctx=new Proxy({getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]||(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
g.height=scene.userData.height=()=>0
g.parking=detail.parking
dress(scene,g,detail)
const pub=favoriteStop(g,favorites.findIndex(([id])=>id==='pub'))
assert.equal(pub.s.road.n,'Charles Street')
spawn(car,pub)
g.player=car
const traffic=addTraffic(scene,g)
pedestrians(scene,g).update(0)
traffic(car.x,car.z,0)
const exit=stepOut(g,car),outside=world(6.096,-1.62)
assert(exit&&distance(exit,car)<3.66&&!atCar(exit.x,exit.z,car))
const walk=(x,z)=>pavement(g,car,x,z)
samples(exit,entrance,walk)
samples(outside,exit,walk)
assert(distance(outside,entrance)<2.56)
for(const q of [car,world(3.1,-.68),world(6.1,2),{x:349.334,z:-707.413}]){
 assert(!walk(q.x,q.z),'Walked into car, planter, wall or tree')
}
g.walkerOccupied=(x,z)=>distance({x,z},exit)<.1
assert(distance(stepOut(g,car),exit)>.1)
g.trafficNear=()=>true
assert.equal(stepOut(g,car),null)

const bar=world(2.83,3.198),entry=world(7.968,2.665),targets=[...stationList,bar,entry]
assert.deepEqual(stationList.map(s=>s.id),['darts','hoops','golf','foosball','punch','karaoke','door'])
assert(Math.abs(gaze(entrance,stationList.at(-1))-inward)<1e-9)
for(const q of [[5.1,2.772],[9.81,6.57],[9.44,3.26],[6.1,4],[7.21,8.36],[10.21,5.89],[3.45,6]]){
 assert(!pubFree(...q)&&!pubPath(entry,world(...q)).length,'Walkable fixture '+q)
}
const starts=[...targets,world(10.31,3.26),world(6.893,3.6)]
for(let a=1.876;a<10.35;a+=.173)for(let d=1.323;d<9.15;d+=.207){
 const p=world(a,d),back=local(p.x,p.z)
 assert(Math.abs(back.a-a)+Math.abs(back.d-d)<1e-9)
 if(pubFree(a,d))starts.push(p)
}
assert(starts.length>650)
for(const start of starts)for(const end of targets){
 const path=pubPath(start,end)
 assert(path.length&&distance(path.at(-1),end)<1e-9,'Unreachable from '+JSON.stringify(local(start.x,start.z)))
 let last=start
 for(const q of path){
  samples(last,q,(x,z)=>{const {a,d}=local(x,z);return pubFree(a,d)&&cameraFree(a,d)})
  last=q
 }
}
console.log('On foot passed · Charles Street round trip and '+starts.length*targets.length+' pub routes')

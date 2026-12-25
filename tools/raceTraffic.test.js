import assert from 'node:assert/strict'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {addTraffic} from '../traffic.js'
import {graph} from '../roads.js'
import {elevation} from '../relief.js'
import {challenges} from '../challenges.js'
const read=name=>readFileSync(new URL('../dist/'+name,import.meta.url))
const data=JSON.parse(read('city.json')),g=graph(data),grid=read('relief.bin')
g.height=elevation(grid.buffer.slice(grid.byteOffset,grid.byteOffset+grid.length))
const scene=new T.Scene,p=g.player={v:0,slip:0,spin:0,steer:0,steering:0,delay:0,dist:0,wheel:0,roll:0,pitch:0},game=challenges(scene,g)
const {hypot}=Math
const street=(x,z)=>g.nearest(x,z,null,true)
function sampleRace(withRace){
 const traffic=addTraffic(new T.Group(),g)
 const start=game.start('red')
 const gates=scene.children[0].children.filter(o=>o.name.endsWith(' gate')).map(o=>({x:o.position.x,z:o.position.z}))
 let startNode=street(start.x,start.z)
 const nodes=[startNode]
 for(const end of gates)nodes.push(...g.route(nodes.at(-1),street(end.x,end.z),undefined,false).slice(1))
 const route=g.raceTraffic
 if(!withRace)game.clear()
 let total=0,n=0,near=0,onRoute=0
 const cars=new Set()
 for(let i=1;i<nodes.length;i++){
  const a=nodes[i-1],b=nodes[i]
  const d=hypot(b.x-a.x,b.z-a.z)
  if(d<3)continue
  const k=Math.ceil(d/10)
  for(let j=0;j<k;j++){
   const x=a.x+(b.x-a.x)*j/k,z=a.z+(b.z-a.z)*j/k
   p.yaw=Math.atan2(a.x-b.x,a.z-b.z)
   p.v=20
   for(let t=0;t<5;t++){
    Object.assign(p,{x,z,slip:0,spin:0})
    traffic(x,z,.1)
   }
   n++
   traffic.forEachVisible(c=>{
    if(c.parked||c.detached)return
    total++
    if(route(c.x,c.z))onRoute++
    if(hypot(x-c.x,z-c.z)<40){near++;cars.add(c)}
   })
  }
 }
 game.clear();traffic.reset()
 return {avg:total/n,near:near/n,cars:cars.size,onRoute:onRoute/n}
}
const free=sampleRace(false),race=sampleRace(true)
assert(race.avg>free.avg*1.4)
assert(race.cars>free.cars*1.45)
assert(race.onRoute>free.onRoute*1.55)
console.log('Red Line traffic passed ·',race.cars,'different drivers within 40 m vs',free.cars,'in free drive')

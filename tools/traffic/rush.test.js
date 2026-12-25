import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {canvas,world} from '../river/map.js'
import {demand,streetLoad,approach} from '../../traffic/rush.js'
import {section,entries,installSections} from '../../traffic/sections.js'
import {addTraffic} from '../../traffic.js'
import {junctions} from '../../signals.js'
import {busNetwork} from '../../traffic/transit.js'
import {curbPlan} from '../../traffic/stops.js'
import {busOrigin,roadside,rider} from '../../traffic/ride.js'
import network from '../../dist/bus.json' with {type:'json'}

canvas()
const read=name=>readFileSync(new URL('../../dist/'+name,import.meta.url))
const {scene,g}=await world({bands:true})
const bytes=read('sections.bin')
const count=installSections(g,bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
assert.ok(count>=5192)
let sampled=0
for(const s of g.segments){
 if(!s.profile)continue
 for(let j=0;j<s.profile.length;j+=entries){
  const t=j*s.len/(s.profile.length-entries)
  const a=section(s,1,t),b=section(s,-1,s.len-t)
  assert.ok(a.curbL<=a.left&&a.left<=a.median&&a.median<=a.center&&a.center<=a.right&&a.right<=a.curbR)
  assert.ok(Math.abs(a.curbR+b.curbL)+Math.abs(a.left+b.right)+Math.abs(a.median+b.center)<.00001)
  sampled++
 }
}
assert.ok(sampled>60000)
const {signals,parking}=JSON.parse(gunzipSync(read('details.bin')))
const stepLights=junctions(g,signals).prepare(scene)
g.parking=parking
const net=g.transit=busNetwork(g,network)
const weather=g.weather={hour:8.25}
assert.equal(streetLoad(g),0)
g.desktop=true
assert.equal(streetLoad(g),39)
for(const key of ['job','reserved','aboard','raceTraffic']){
 g[key]={}
 assert.equal(streetLoad(g),0)
 delete g[key]
}
g.challengeActive=()=>true
assert.equal(streetLoad(g),0)
g.challengeActive=()=>false
assert.equal(demand(17.25),1)
assert.equal(demand(0),0)
assert.equal(demand(12),0)
const cautious={x:0,z:0,fx:1,fz:0,d:0,speed:1,halfLength:2.25,patience:.93}
const junction={rushHour:1,stopLine:()=>({gap:2,q:{w:7},light:2})}
assert.ok(approach(junction,cautious,6,0,6,6,11,.03,1)<3)
assert.equal(approach(junction,{...cautious,patience:.18},6,0,6,6,11,.03,1),11)

const p=g.player,foot=g.onFoot={x:-2386.5,z:-1287.8,yaw:-2.65}
Object.assign(p,{x:-4512,z:1003,yaw:Math.PI,v:0})
const traffic=g.traffic=addTraffic(scene,g)
function sim(dt){
 stepLights(dt,foot.x,foot.z)
 traffic(foot.x,foot.z,dt)
}
function observe(hour,seconds){
 weather.hour=hour
 traffic.reset()
 let cars=0,near=0,stopped=0,horns=0
 const seen=new Set(),n=seconds*10
 g.impatient=()=>horns++
 for(let i=0;i<n;i++){
  sim(.1)
  traffic.forEachVisible(c=>{
   if(c.parked||c.alpha<.25)return
   assert.ok(Number.isFinite(c.x+c.z+c.speed+c.yaw))
   cars++
   if(Math.hypot(c.x-foot.x,c.z-foot.z)<68){
    near++;seen.add(c)
    if(c.speed<1)stopped++
   }
  })
 }
 return {count:cars/n,near:near/n,unique:seen.size,horns,stopped}
}
const peak=observe(17.25,54),day=observe(14.75,32),dawn=observe(3.35,32)
assert.ok(peak.near>day.near&&day.count>dawn.count*1.55&&peak.count>day.count*1.8)
assert.ok(peak.near>=9&&peak.unique>peak.near*1.67&&peak.horns>0&&peak.stopped>200)
assert.equal(dawn.horns,0)

curbPlan(g)
const fields={}
document.getElementById=id=>fields[id]??={children:[{},{},{}],lastChild:{}}
document.body={classList:{remove(){},toggle(){}}}
const ride=net.rider=rider(g,foot,()=>{},{keys:new Set(),look(){},flash(){}})
const choices=net.stops.flatMap(s=>s.pickups)
function leg(a){
 const to=a.line.visits[a.index+1]
 ride.stop();foot.deck=null;traffic.reset()
 weather.hour=17.25
 Object.assign(foot,roadside(g,a).start)
 ride.on(a)
 assert.ok(ride.use()&&ride.waiting&&net.pickup===a)
 let requested=false,t=0
 while(ride.waiting||ride.active){
  sim(.095)
  ride.step(.095);t+=.095
  if(net.riding&&!requested&&!net.riding.atStop){
   assert.ok(ride.use()&&ride.requested===to)
   requested=true
  }
  assert.ok(t<79+(to.d-a.d)/3.76,a.line.ref+' stuck near '+a.stop.name)
 }
 assert.ok(requested&&Math.hypot(foot.x-to.stop.x,foot.z-to.stop.z)<8)
}
const board=process.argv.includes('--every')?choices.map((v,i)=>choices[(i*377)%choices.length]):
 ['1','47'].map(s=>busOrigin(net,s)).concat(choices.filter(v=>v.stop.index===255&&v.line.ref==='66'||v.stop.index===17&&v.line.ref==='85'))
for(const a of board)leg(a)
console.log(sampled+' measured cross sections, '+peak.near.toFixed(1)+' nearby at rush hour and '+board.length+' passenger trips')

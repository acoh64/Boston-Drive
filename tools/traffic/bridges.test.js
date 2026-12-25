import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {canvas,world} from '../river/map.js'
import {installSections} from '../../traffic/sections.js'
import {cycleWidth} from '../../decks.js'
import {addTraffic} from '../../traffic.js'
import {junctions} from '../../signals.js'
import {busNetwork} from '../../traffic/transit.js'
import {recreation} from '../../crowd/promenades.js'
import {bikeKit} from '../../crowd/bikes.js'
import network from '../../dist/bus.json' with {type:'json'}

canvas()
const read=name=>readFileSync(new URL('../../dist/'+name,import.meta.url))
const {scene,g,data}=await world({bands:true})
const bytes=read('sections.bin')
installSections(g,bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
const {signals,parking}=JSON.parse(gunzipSync(read('details.bin')))
const lights=junctions(g,signals).prepare(scene)
g.parking=parking;g.transit=busNetwork(g,network);g.desktop=true
g.weather={hour:17.25,wet:0,snow:0}
const traffic=g.traffic=addTraffic(scene,g)
const {abs,min,hypot}=Math
const routes=new Set(),seen=new Set()
let inspected=0,clearance=Infinity
for(const b of g.bridges){
 for(let d=b.a+45;d<b.b;d+=118){
  const [x,z]=b.point(d,3)
  Object.assign(g.player,{x:x+700,z:z+700,yaw:-2.65,slip:0,v:0})
  g.onFoot={x,z,yaw:-2.65}
  traffic.reset()
  for(let i=0;i<122;i++){
   lights(.1,x,z);traffic(x,z,.1)
   traffic.forEachVisible(c=>{
    if(c.alpha<.45||c.detached)return
    const t=b.dist(c.x,c.z),l=b.side(c.x,c.z)
    const cos=c.fx*b.u+c.fz*b.v,s=cos>0?1:-1
    const [a,edge]=b.edges(t,s)
    if(abs(cos)<.952||t<b.a+14||t>b.b-14||abs(l)>edge+.25)return
    const w=abs(cos)*c.halfWidth+abs(c.fx*b.v-c.fz*b.u)*c.halfLength
    const gap=edge-cycleWidth(b,t,s)-l*s-w
    const divider=b===g.bridges[2]?s*1.475:a
    const where=c.name+' on '+b.name+' at '+t.toFixed(2)
    assert(c.deck===b,'Wrong deck '+where)
    assert(!c.parked)
    assert(gap>-.035,'Bike lane '+where)
    assert(l*s-w>=divider-.168,'Center line '+where)
    if(c.service)routes.add(c.service.ref)
    clearance=min(clearance,gap);inspected++;seen.add(c)
   })
  }
 }
}
assert(inspected>10242&&seen.size>204)
for(const id of ['1','47','85'])assert(routes.has(id))
const park=recreation(scene,g,data.paths)
const main=g.esplanade.main
assert(park.grid.all.filter(r=>r.bikes).length===6)
const P=(s,d)=>{const p=s.sample(d);return [p.x,p.z]}
let cycling=0,walking=0,running=0,dogs=0,atNight=0
for(const [x,z] of [[414,-21],...g.bridges.map(b=>b.point((b.a+b.b)/2)),P(main,1660),P(main,3279),[840,-202]]){
 g.onFoot={x,z}
 const old=new Map(),dt=.075
 for(let i=0;i<196;i++){
  g.weather.hour=i<141?17.25:23
  park.advance(dt)
  const rows=[...park.walkers,...park.bikes]
  assert(rows.length<=149)
  for(const p of rows){
   if(p.helmet){
    cycling++;assert(Number.isFinite(p.pedal+p.roll+p.grade+p.bank+p.steer))
    if(i>=141)atNight++
   }else{
    if(p.jog)running++
    if(p.leash)dogs++
    walking++
   }
   const before=old.get(p)
   if(before&&before.i===i-1){
    assert(hypot(p.x-before.x,p.z-before.z)<dt*10.591,'Warped on '+p.track.name)
   }
   assert(Number.isFinite(p.base+p.alpha+p.yaw))
   assert(abs(p.lane)<p.track.width/2)
   if(!p.track.bridge)assert(!g.water.contains(p.x,p.z))
   old.set(p,{i,x:p.x,z:p.z})
  }
 }
}
assert(cycling>3500&&walking>14700&&running>5266&&dogs>227&&atNight>117)
for(let k=0;k<3;k++){
 const geo=bikeKit.model(k)
 for(const a of Object.values(geo.attributes))assert(a.array.every(Number.isFinite))
 assert.equal(geo.attributes.bindInfo.count,geo.attributes.position.count)
}
park.reset()
for(const name of ['Park life','Trail bicycles','Cyclists'])assert.equal(scene.getObjectByName(name+' · feet').count,0)
console.log('Three river bridges · '+inspected+' traffic samples · '+seen.size+' vehicles · '+clearance.toFixed(2)+' m minimum buffer clearance · '+cycling+' rider poses')

// Exercise actual walking collision tests while nearby cars keep driving.
// The centreline-only tests never asked a car below a span about the walker.
import {pavement} from '../../walkSpace.js'
let paths=0,trafficChecks=0,lowerCars=0,appletonChecks=0
function crossOnFoot(b,dir){
 const start=dir===1?0:b.length
 const approach=b.sample(start)
 Object.assign(g.player,{x:approach.x+63,z:approach.z+62,yaw:.84,v:0,slip:0})
 const foot=g.onFoot={...approach,deck:null}
 traffic.reset()
 function tick(){
  lights(.1,foot.x,foot.z);traffic(foot.x,foot.z,.1)
 }
 for(let i=0;i<5;i++)tick()
 let low=0,withTraffic=0
 for(let i=0;i<=Math.ceil((b.length+.71)/.042);i++){
  const d=start+dir*i*.042
  // At a stair landing actually turn and walk along the parent span.
  const q=b.link&&d<0?b.links[0].route.sample(b.links[0].at-d):b.sample(d)
  if(!(i%12))tick()
  assert(pavement(g,g.player,q.x,q.z),b.name+' blocked in traffic '+dir+' at '+d.toFixed(2))
  Object.assign(foot,q);g.walkLevel(foot)
  if(d>.6&&d<b.length-.6&&(!b.link||d>1.1)){
   assert.equal(foot.deck?.route?.name,b.name)
   assert(Number.isFinite(g.walkY(foot)))
  }
  if(i%24||!foot.deck?.trail)continue
  traffic.forEachVisible(c=>{
   if(c.detached||c.deck||c.alpha<.6)return
   withTraffic++
   if(g.walkY(foot)-g.height(c.x,c.z)<2.4||hypot(c.x-foot.x,c.z-foot.z)>10)return
   assert(g.trafficNear(c.x,c.z,.25,0,null),'Surface traffic ignored')
   if(!g.trafficNear(c.x,c.z,.25,0,foot.deck))low++
  })
 }
 assert.equal(foot.deck?.route?.name,b.link?b.links[0].route.name:undefined,b.name+' did not exit')
 if(b.style==='appleton'&&!b.link){
  assert(withTraffic>0,'No live vehicles for the Appleton approach')
  appletonChecks++
 }
 paths++;trafficChecks+=withTraffic;lowerCars+=low
}
for(const b of g.trails)for(const dir of b.link?[-1]:[1,-1])crossOnFoot(b,dir)
assert.equal(appletonChecks,2)
assert(trafficChecks>100&&lowerCars>0)
console.log(paths,'footbridge walks,',trafficChecks,'nearby traffic checks,',lowerCars,'cars on streets below')

import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {canvas,world} from '../river/map.js'
import {busNetwork} from '../../traffic/transit.js'
import {curbPlan} from '../../traffic/stops.js'
import {installSections} from '../../traffic/sections.js'
import {axis,pedestrian,phase} from '../../streets/controls.js'
import {caption} from '../../streets/indicators.js'
import {dress} from '../../street.js'
import {pavement} from '../traffic/pavement.js'
import network from '../../dist/bus.json' with {type:'json'}

canvas()
const create=document.createElement
document.createElement=()=>{
 const c=create(),ctx=c.getContext('2d')
 ctx.getImageData=(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})
 c.getContext=()=>ctx
 return c
}
const {sin,cos,hypot,abs}=Math
const read=name=>readFileSync(new URL('../../dist/'+name,import.meta.url))
const {scene,g}=await world()
const detail=JSON.parse(gunzipSync(read('details.bin')))
const bytes=read('sections.bin'),map=pavement()
installSections(g,bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
g.desktop=true
g.parking=detail.parking
g.transit=busNetwork(g,network)
curbPlan(g)
scene.userData.height=g.height
const update=dress(scene,g,detail)
let arms=0,sites=0,matters=0,lights=0,blades=0,peds=0,turns=0,masts=0,cam=0,central=0,stops=0,phases=0
let sign,signCross
for(const row of g.corners.nodes){
 const [u,v,lit,city,enter,poles]=row
 const q=g.signalControls.get(row)
 const mass=u===-23865&&v===-12878
 if(lit){
  lights++
  assert.ok(q&&!q.stop&&enter.length>0)
  if(q.scramble)phases++
 }
 for(const [f,b] of enter){
  const a=f*.001,d=b*.1+2.486
  const car=[q.x+sin(a)*d,q.z+cos(a)*d,-sin(a),-cos(a),2.316]
  const h=g.stopLine(...car)
  assert.ok(h&&abs(h.gap)<.01)
  assert.equal(q,h.q)
  if(!lit&&!sign&&enter.length===1){sign=car;signCross=q}
  arms++
 }
 const heads=poles.filter(p=>p[3]===2).map(p=>p[2]*.001)
 const choose=a=>axis(q,sin(a),cos(a))
 for(const a of heads)for(const b of heads)if(a<b){
  const gap=cos(a-b)
  if(abs(gap)<.62)assert.notEqual(choose(a),choose(b),'transverse streets at '+u+', '+v)
  if(gap<-.96)assert.equal(choose(a),choose(b),'opposing traffic at '+u+', '+v)
  matters++
 }
 for(const [cmX,cmZ,bearing,kind,num,span,walking,names] of poles){
  const x=cmX*.01,z=cmZ*.01,a=bearing*.001
  assert.ok(!g.solids.contains(x,z)&&!g.water.contains(x,z))
  if(kind===1)stops++
  sites++
  if(mass)central++
  if(!city){
   cam++
   const type=map.surface(x,z)
   assert.notEqual(type,1,'support in roadway at '+x+', '+z)
   if(mass)assert.ok(type===2||type===3)
  }else assert.ok(!g.onRoad(x,z,.26))
  if(num>1){
   masts++
   for(let j=0;j<num;j++){
    const d=span*.1*(1-j*(num===3?.307:.481))
    const u=x-cos(a)*d,v=z+sin(a)*d
    assert.ok(!g.solids.contains(u,v)&&g.height(u,v)-g.height(x,z)<.84)
   }
  }
  for(const b of walking){
   peds++
   const along=b*.001
   const walk=pedestrian(q,cos(along),-sin(along))
   for(const t of heads){
    if(abs(cos(along-t))>.003)continue
    assert.notEqual(choose(t),walk)
    assert.equal(phase(q,choose(t),(q.period||28)-q.delay-walk+.01),0)
   }
  }
  for(const [i,angle,offset,dir] of names){
   assert.ok(g.corners.names[i]&&abs(angle)<7000&&abs(offset)===1)
   blades++
   if(dir)turns++
  }
 }
}
assert.equal(central,8)
assert.ok(lights>1000&&sites>12000&&arms>5500&&turns>7000&&blades>17000&&peds>6000&&stops>3000&&cam>2600&&masts>1700&&phases>=3)


// Two drivers at the same stop must yield independently.
for(const patient of [0,.93]){
 const driver={speed:0,patience:patient}
 assert.ok(g.signalSpeed(...sign,driver,.1)<.1)
 let t=0
 while(g.signalSpeed(...sign,driver,.1)<1)t+=.1
 assert.ok(t<=1.3&&driver.served.q===signCross)
}
const chooser=scene.getObjectByName('Walk and clearance intervals')
const lamps=scene.getObjectByName('Live traffic lights')
const glass=scene.getObjectByName('Signal housings')
const physical=scene.getObjectByName('Street names and one-way blades')
const list=[[-2386.5,-1287.8],[-3901,-4695],[341,-771],[523,1537],[1942,-1379],[1354,-1434],[5108,-967]]
for(const [x,z] of list){
 update(x,z)
 const states=new Set(),colors=new Set()
 for(let t=0;t<=56;t+=.25){
  update.signals(.25,x,z)
  assert.equal(lamps.count,scene.getObjectByName('Traffic signal glow').geometry.instanceCount)
  assert.ok(glass.count>=lamps.count)
  const diodes=chooser.geometry.getAttribute('crosswalk')
  if(chooser.count)states.add(diodes.getX(0))
  if(lamps.count){
   const c=lamps.instanceColor
   colors.add(c.getX(0)<.5?2:c.getY(0)<.5?0:1)
  }
  if(t===0){
   for(const o of [chooser,glass,lamps])assert.ok(o.instanceMatrix.array.every(Number.isFinite))
   assert.ok(physical.geometry.attributes.uv.array.every(Number.isFinite))
   assert.ok(physical.geometry.drawRange.count<physical.geometry.index.count)
  }
 }
 if(chooser.count)assert.ok(states.has(0)&&states.has(1)&&states.has(2)&&states.size>=18)
 if(lamps.count)assert.equal(colors.size,3)
}
for(const delay of [0,2,6])for(const a of [0,14]){
 for(let i=0;i<=28;i+=.025){
  const q={delay}
  if(caption(q,a,i)!==1)assert.equal(phase(q,14-a,i),0)
 }
}
console.log(lights+' lit junctions, '+sites+' posts, '+arms+' stop planes, '+matters+' pairs, '+peds+' pedestrian signals, '+blades+' name blades')

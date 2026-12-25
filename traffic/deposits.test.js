import * as T from 'three'
import assert from 'node:assert/strict'
import {air} from '../atmosphere.js'
import {graph} from '../roads.js'
import {addTraffic} from '../traffic.js'
import {windows} from '../glazing/film.js'
import {autoPool} from './pools.js'
import {roadMaterials} from './finish.js'
import {fleetWeather} from './deposits.js'
import {styles} from './spec.js'
import {blades,brushPoint} from './blades.js'
import {contours} from './fender.js'

const g={desktop:true,submerged:(x,z)=>x===54,departures:{roof:(x,z)=>z===27}}
const e=new T.InstancedBufferAttribute(new Float32Array(4),4)
const sample=(actor,t=0,write=fleetWeather(g))=>{
 write(actor,t,e,0)
 assert(e.array.every(Number.isFinite))
 return [...e.array]
}
air.bdSnow.value=1
air.bdRain.value=0
const base={kind:0,tag:13,x:18,z:92,parked:true,speed:0,alpha:1,rgb:new T.Color(.112,.337,.491)}
const drive={...base,parked:false,speed:17}
const test=sample(base)
for(const key of [{pickup:true},{blinker:0},{blinker:.1},{parked:false}]){
 const out=sample({...base,...key})
 assert(out[0]<test[0]&&out[0]>sample(drive)[0]&&out[1]===1)
}
for(const key of [{x:54},{z:27}]){
 const out=sample({...base,...key})
 assert.equal(out[0],0)
 assert.equal(out[2],0)
}
g.under={}
assert.equal(sample(drive)[0],0)
g.under=null
for(const hz of [10,30,60,90,144,240]){
 const record=fleetWeather(g),c={...base}
 const start=sample(c,0,record)
 c.speed=17;c.parked=false
 let current
 for(let j=1;j<=hz*3;j++)current=sample(c,j/hz,record)
 const goal=sample(drive)[0]
 const end=goal+(start[0]-goal)*Math.exp(-3*(.224+.484))
 assert(Math.abs(current[0]-end)<1e-6)
 assert(current[1]>.93&&current[1]<.96)
 assert.deepEqual(sample({...c,source:c},3,record),current)
 assert.deepEqual(sample(c,3,record),current)
}
air.bdSnow.value=0;air.bdRain.value=.77
assert(Math.abs(sample(base)[2]-.77)<1e-6)
assert.equal(sample({...base,x:54})[2],0)
air.bdRain.value=0
assert.equal(sample(base)[0],0)
assert.equal(sample(drive)[2],0)
air.bdSnow.value=1
for(const [pivot,length] of blades){
 for(let a=.069;a<=1.632;a+=.002)for(const edge of [0,1]){
  // Keep the blades on the clear part of the curved screen.
  for(const i of [0,1]){
   const [x,y]=brushPoint(pivot,.128,length,i,edge,a)
   assert(x>-.88&&x<.88&&y>.03&&y<.95)
  }
 }
}
const layers=roadMaterials([],g)
const compact=roadMaterials([],{desktop:false})
assert.equal(compact.exposure,undefined)
const model=new T.Matrix4()
for(const {kind,bus,heavy,H,A,F,W,inset} of styles){
 const seed=new Set()
 for(let tag=0;tag<32;tag++){
  const car={...base,kind,tag},moving={...drive,kind,tag}
  const [snow,hot,wet,style]=sample(car)
  assert(snow>.63&&snow<1&&snow>sample(moving)[0])
  assert.equal(hot+wet,0)
  assert.equal(Math.floor(style),kind)
  seed.add(style)
 }
 assert.equal(seed.size,32)
 const scene=new T.Group(),far=autoPool(scene,kind,false,1,layers),near=autoPool(scene,kind,true,1,layers)
 const c={...base,kind,bus,blinker:.01,indicate:1,braking:true,door:.413,damage:.276,scar:.104}
 far.draw(c,model,0,false);far.flush()
 near.draw(c,model,0,false);near.flush()
 assert.equal(scene.children.length,3)
 assert.equal(near.body.attributes.trafficExposure,near.glass.attributes.trafficExposure)
 for(const m of scene.children){
  const a=m.geometry.attributes
  assert(Object.keys(a).length+4<=16)
  assert.deepEqual([...a.trafficExposure.array],[...far.body.attributes.trafficExposure.array])
  assert.equal(a.trafficUse.getX(0),2)
  assert.equal((a.trafficImpact||a.windowHit).getW(0),5)
  assert(Math.abs(a.trafficScar.getZ(0)-c.scar)<1e-6)
  if(bus||kind===9)assert(Math.abs(a.trafficControl.getZ(0)-c.door)<1e-6)
 }
 const J=near.body.attributes.joint
 const shielded=J.array.filter((v,i)=>i%4===3&&v===-5)
 assert(shielded.length>=24)
 if(!bus&&!heavy){
  const {position:p,joint:j,uv}=near.body.attributes
  const q=contours(styles[kind]),sill=q.line(A)
  let count=0
  for(let k=0;k<j.count;k++){
   if(j.getW(k)!==-4)continue
   const [x,y,h]=brushPoint(j.getX(k),j.getY(k),j.getZ(k),uv.getX(k),uv.getY(k))
   const bow=1-x*x,wave=Math.sin(y*Math.PI)
   const [lower,upper]=[q.width(A,sill),W-inset]
   assert(Math.abs(p.getX(k)-x*((1-y)*lower+y*upper+.019*wave))<1e-6)
   assert(Math.abs(p.getY(k)-((1-y)*sill+y*(H-.071)+bow*(.03+.001*y)))<1e-6)
   assert(Math.abs(p.getZ(k)-((1-y)*A+y*F-h-bow*(.117+.024*wave)))<1e-6)
   count++
  }
  assert(count>48)
 }
}
const small=autoPool(new T.Group(),0,true,2,compact)
assert(!small.body.attributes.trafficExposure&&!small.glass.attributes.trafficExposure)
for(const installed of [0,1]){
 windows.bwInstalled.value=installed
 for(const layers of [compact,roadMaterials([],g)]){
  for(const m of layers){
   const s={...T.ShaderLib.standard,uniforms:{}}
   m.onBeforeCompile(s)
   assert.equal(s.vertexShader.includes('attribute vec4 trafficExposure'),!!layers.exposure)
   assert.equal(s.fragmentShader.includes('float snowLayer='),!!layers.exposure)
   assert.equal(s.fragmentShader.includes('bcCityLight('),!!installed)
   assert(s.fragmentShader.includes('floor(carFinish.w+.5)'))
   if(layers.exposure){
    assert(s.fragmentShader.indexOf('float snowLayer=')<s.fragmentShader.indexOf('#include <normal_fragment_begin>'))
    assert.equal(s.uniforms.fleetDither,air.bdNoise)
    assert.equal(s.uniforms.fleetClock,air.bdTime)
    assert(s.vertexShader.includes('joint.w==-4.'))
   }
  }
 }
}
// Feed a real desktop lane and three marked curb slots through the renderer
// queue. Check the drawn stream, not only the isolated weather sampler.
{
 windows.bwInstalled.value=0
 const area=[[-600,-600],[600,-600],[600,600],[-600,600]]
 const g=graph({driveArea:area,districts:[{name:'Cambridge',p:area}],water:[],buildings:[],parks:[],beaches:[],
  roads:[{o:true,t:'residential',n:'Test',w:5,p:[[0,240],[0,-240]]}]})
 g.offStreet=[0,-11,-22].map(z=>({x:14,z,kind:0,yaw:0}))
 g.desktop=true;g.player={x:0,z:15,yaw:0,v:0};g.weather={snow:1,wet:0}
 const scene=new T.Group(),traffic=addTraffic(scene,g)
 traffic.reset()
 for(let i=0;i<60;i++)traffic(0,15,1/60)
 let parking=0,driving=0
 for(const m of scene.children){
  const a=m.geometry?.attributes
  if(!m.visible||!a?.trafficImpact)continue
  assert(a.trafficExposure)
  for(let j=0;j<m.count;j++){
   const coat=a.trafficExposure.getX(j)
   if(a.trafficImpact.getW(j)>=4){parking++;assert(coat>.6)}
   else {driving++;assert(coat>0&&coat<.6)}
  }
 }
 assert(parking>=3&&driving>=1)
}
console.log('Traffic weather · ten body styles, six clock rates, cold and warm glass, split coats, active blades, shelter and compact fallback')

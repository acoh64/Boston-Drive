import * as T from 'three'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {MeshoptDecoder as decoder} from 'meshoptimizer/decoder'
import {air,climate,skies,daylight,solar,timeLabel} from '../atmosphere.js'
import {nightMix} from '../nightState.js'
import {physics} from '../sim.js'
import {wiperPose} from '../windshield.js'
import {treeParts} from '../canopy.js'
import {surfaceShader} from '../reflections.js'

assert.equal(timeLabel(23.9999),'12:00 AM')
assert.equal(timeLabel(12.5),'12:30 PM')
assert.equal(timeLabel(16.75),'4:45 PM')
assert.equal(solar(3).night,1)
assert.equal(solar(12).night,0)
assert(solar(7).x>0&&solar(18).x<0)
for(let i=1;i<=1440;i++){
 const a=solar((i-1)/60),b=solar(i/60)
 assert(Math.abs(a.night-b.night)<.04&&b.night>=0&&b.night<=1)
}
// Approximate Boston times, azimuths and noon altitudes at sea level.
// https://www.timeanddate.com/sun/usa/boston (Apr 17, Jul 4, Oct 15, Dec 21)
for(const [i,[rise,set,azimuth,altitude]] of [
 [360,1168,75,58.3],[312,1224,57,70.5],[417,1082,101,39],[430,974,122,24.2]
].entries()){
 const {sunrise,sunset,noon}=daylight[i]
 const r=solar(sunrise,i),n=solar(noon,i)
 assert(Math.abs(sunrise*60-rise)<2.01&&Math.abs(sunset*60-set)<2.01)
 assert(Math.abs(Math.atan2(r.x,-r.z)*180/Math.PI-azimuth)<.7)
 assert(Math.abs(Math.asin(n.y)*180/Math.PI-altitude)<.5)
 let a=solar(24,i)
 for(let j=0;j<1440;j++){
  const b=solar(j/60,i)
  assert(Math.abs(Math.hypot(b.x,b.y,b.z)-1)<1e-6)
  assert(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<.005)
  assert(Math.abs(b.night-a.night)<.03)
  a=b
 }
}
assert.equal(solar(17.25,3).night,1)
assert.equal(solar(17.25,1).night,0)
globalThis.matchMedia=()=>({matches:false})
const scene=new T.Scene(),sun=new T.DirectionalLight(),hemi=new T.HemisphereLight()
scene.fog=new T.FogExp2()
const g={height:()=>0,onRoad:()=>true,inBounds:()=>true,collides:()=>false}
const opt={shadowMap:{}},night={set:on=>nightMix.value=+on}
const sky=climate(scene,g,sun,hemi,opt,night,()=>{},false)
const run=dt=>sky.step(dt,0,0)
run(.1)
assert.equal(sky.query(),'')
for(const condition of Object.keys(skies)){
 sky.set({condition,hour:12})
 run(.01)
 assert.equal(sky.condition,condition)
 assert.equal(sky.snow,Number(condition==='snow'))
 assert.equal(sky.wet>0,['rain','storm'].includes(condition))
 assert(Number.isFinite(hemi.intensity+sun.intensity))
 for(let i=0;i<24;i++){
  sky.set({hour:i})
  run(.02)
  assert(Number.isFinite(scene.fog.density))
 }
}
sky.set({hour:23,cycle:false,condition:'clear',season:0})
run(1)
assert.equal(sky.query(),'?night=1&season=spring')
assert.equal(nightMix.value,1)
const settings=sky.config
sky.override({condition:'snow',hour:14})
run(.1)
assert.equal(sky.hour,14)
assert.equal(sky.condition,'snow')
assert.equal(air.bdSeason.value,3)
sky.override(null)
run(.1)
assert.deepEqual(sky.config,settings)
assert.equal(sky.condition,'clear')
sky.set({hour:23.99,cycle:true})
run(.5)
assert(sky.hour<1)

// At the same approach speed a snowy street needs a longer runout.
function braking(condition){
 sky.set({condition});run(.2)
 const p={x:0,z:0,yaw:0,v:19,steering:0,steer:0,wheel:0,pitch:0,roll:0,dist:0}
 for(let i=0;i<900&&p.v>.08;i++)physics(p,{brake:true,turn:0},g,.01)
 return p.dist
}
const dry=braking('clear'),wet=braking('rain'),snow=braking('snow')
assert(wet>dry*1.14&&snow>wet*1.48)

for(let k=0;k<2;k++){
 const {leaves,trunk}=treeParts(k)
 for(const geo of [leaves,trunk]){
  geo.computeBoundingBox()
  assert(geo.boundingBox.max.y>8&&geo.boundingBox.max.y<15)
  assert(geo.boundingBox.max.x>2)
 }
}
for(const kind of ['grass','brick','sidewalk','road','paint','water','city']){
 const s={uniforms:{},fragmentShader:T.ShaderLib.lambert.fragmentShader}
 surfaceShader(s,kind)
 assert(!s.fragmentShader.includes('BD_'))
 assert(s.uniforms.bdNoise.value)
 assert.equal(s.uniforms.bdNight,nightMix)
}

// If a future car export renumbers the chrome and trim meshes, fail
// here before an unrelated piece can start sweeping across the hood.
const stream=readFileSync(new URL('../dist/car.bin',import.meta.url))
const n=stream.readUInt32LE(0)
const parts=JSON.parse(stream.subarray(4,4+n))
await decoder.ready
let off=4+n,seen=0
for(const [name,count,total,vlen,ilen,ulen] of parts){
 const saved=off
 off+=vlen+ilen+ulen
 if(!['trim','chrome'].includes(name))continue
 const v=new Uint8Array(count*12),xyz=new Int16Array(v.buffer)
 decoder.decodeVertexBuffer(v,count,12,stream.subarray(saved,saved+vlen))
 const at=k=>Array.from(xyz.slice(6*k,6*k+3),v=>v/12500)
 if(name==='trim'){
  for(const [lo,hi,hinge] of [[4023,4414,0],[4872,5240,-.657]]){
   for(let j=lo;j<=hi;j++){
    const p=at(j)
    assert(p[1]>1.08&&p[1]<1.19&&p[2]<-.94&&p[2]>-1.15)
    assert.deepEqual(wiperPose(...p,hinge,0),p)
    for(const u of [.25,.5,.75,1]){
     const [x,y,z]=wiperPose(...p,hinge,u)
     assert(Math.abs(x)<.69&&y<1.55&&z<-.46)
    }
   }
   seen++
  }
 }else for(const [lo,hi,side] of [[14380,14445,0],[11461,11677,-1],[11800,12015,1]]){
  for(let j=lo;j<=hi;j++){
   const [x,y,z]=at(j)
   assert(y>1.1&&y<1.49&&z<-.45&&z>-.7)
   assert(side?x*side>.83:Math.abs(x)<.11)
  }
  seen++
 }
}
assert.equal(seen,5)
console.log('Weather, foliage, glass, mirrors, wipers and brake distances (m) passed.',[dry,wet,snow].map(x=>x.toFixed(2)))

import * as T from 'three'
import assert from 'node:assert/strict'
import {canvas,world} from '../river/map.js'
import {storefronts} from '../../storefronts.js'
import {businessDistricts} from '../../shops/districts.js'
import {streetWalls} from '../../glazing/planes.js'
import {setup,windowViews} from '../../glazing/views.js'
import {windows} from '../../glazing/film.js'
import {furnishings,styles} from '../../glazing/dress.js'
import {packedBay} from '../../glazing/interior.js'

const {scene,g,data,stores,blocks}=await world()
businessDistricts(data,stores,blocks,g)
storefronts(T,scene,g,data.buildings,stores,false)
const scout=streetWalls(g)
const {sin,cos,abs}=Math
const eyeAt=(x,z,yaw,pitch=.083,fov=62)=>{
 const cam=new T.PerspectiveCamera(fov,16/9,.075,1800)
 cam.position.set(x,g.height(x,z)+2.51,z);cam.rotation.set(pitch,yaw,0,'YXZ');cam.updateMatrixWorld()
 return cam
}
const sites=[
 [-2276,-1202,-1.073,.304,53],[-2292.3,-1213.7,-2.228,.029,63],
 [-2412.75724,-1320.43188,.65711,.033,46],[-2369.564,-1279.444,-1.891,.024,66],
 [-2369,-1288,-1.124,.004,50],[-2386.5,-1287.8,-2.22],[-1798,-318,-.45],
 [-1310,25,.4],[-617,585,-2.855],[380,-449,1.89,.023,69],[429,-611,-1.933,.32,54]
]
assert.equal(scout(eyeAt(...sites[1])).length,2)
assert.equal(scout(eyeAt(...sites[7])).length,0)

let fragments=0,captures=0
const mirror=new T.PerspectiveCamera()
for(const site of sites)for(let i=0;i<161;i++){
 const cam=eyeAt(site[0]+sin(i*.01)*3,site[1],i*.07,.12*cos(i*.21),38+36*(1+sin(i*.03)))
 const matches=scout(cam)
 assert(matches.length<=2)
 for(const a of matches){
  assert(setup(mirror,cam,a))
  captures++
  const n=new T.Vector3(a.nx,0,a.nz)
  assert(abs(n.length()-1)<1e-10)
  for(let j=-10;j<=10;j++){
   const wall=new T.Vector3(a.x+j*a.w*.1*a.u,cam.position.y,a.z+j*a.w*.1*a.v)
   if(wall.clone().applyMatrix4(cam.matrixWorldInverse).z>=0)continue
   const s=wall.clone().project(cam)
   if(abs(s.x)>1||abs(s.y)>1)continue
   // Clip the panel itself, retain a post one metre in front of it.
   assert(wall.clone().project(mirror).z< -1)
   const r=wall.clone().sub(cam.position).normalize().reflect(n)
   const hit=wall.clone().addScaledVector(r,1/r.dot(n))
   const uv=hit.clone().project(mirror),v=mirror.view
   const x=(.5+.5*uv.x)*v.width/v.fullWidth+v.offsetX/v.fullWidth
   const y=(.5-.5*uv.y)*v.height/v.fullHeight+v.offsetY
   assert(uv.z>=-1&&uv.z<=1)
   assert(abs(x-(.5-.5*s.x))+abs(y-(.5-.5*s.y))<1e-8)
   fragments++
  }
 }
}
assert(fragments>37000)

// Verify exact round trips for the packed metadata of all pane keys.
for(let i=0;i<2048;i++){
 const w=.423+(i*57%712)*.01,h=.619+(i*371%585)*.01
 const v=new Float32Array(packedBay([[0,0,0],[w,0,0],[w,h,0],[0,h,0]],i))
 for(let j=0;j<4;j++){
  const X=-v[j*2],Y=-v[2*j+1]
  assert.equal(Math.floor(X*.5)-1,i)
  assert.equal(X%2,+(j===1||j===2));assert.equal(Y%2,+(j>1))
  const span=Math.floor(Y*.5)-1
  assert(abs((span%256)/32-w)<.016)
  assert(abs(Math.floor(span/256)/32-h)<.016)
 }
}
canvas()
const atlas=furnishings()
assert.equal(styles.length,16)
assert.equal(atlas.image.height/224,9)
assert.equal(atlas.image.width/320,4)
atlas.dispose()

// Other views (the cockpit and wet ground) must never sample an
// attachment currently being rendered. The world LOD and shadow flags
// must be restored even when a capture fails.
const strip=new T.LOD()
scene.add(strip)
let count=0
const home={},camera=eyeAt(...sites[1])
const renderer={
 target:home,shadowMap:{needsUpdate:true},
 setRenderTarget(t){this.target=t},
 getRenderTarget(){return this.target},
 render(s,c){
  assert.equal(s,scene)
  assert(c.userData.reflection)
  assert(this.target.depthTexture.isDepthTexture)
  assert.equal(windows.bwFrameA.value,null)
  assert.equal(windows.bwFrameB.value,null)
  assert.equal(windows.bwWeight.value.length(),0)
  assert(!this.shadowMap.needsUpdate&&!strip.autoUpdate)
  count++
 }
}
const fx={active:true},draw=windowViews(scene,g,renderer,fx)
for(let i=0;i<222;i++){
 const old=count
 draw.begin(camera,i*10,false)
 assert(count-old<=1)
 assert.equal(renderer.target,home)
 assert(strip.autoUpdate&&renderer.shadowMap.needsUpdate)
 if(i>32)assert.deepEqual(windows.bwWeight.value.toArray(),[1,1])
 draw.end()
}
assert(count>=24&&count<94)
draw.begin(camera,2620,true);assert.equal(windows.bwFrameA.value,null)
renderer.render=()=>{throw Error('fixture')}
assert.throws(()=>draw.begin(camera,2833,false),/fixture/)
assert.equal(renderer.target,home)
assert(renderer.shadowMap.needsUpdate&&strip.autoUpdate)
fx.active=false
draw.begin(camera,2987,false)
assert(draw.pool.every(v=>!v.face))
console.log('Window glass ·',fragments,'visible points across',captures,'views, 2048 pane keys, 16 room types, bounded passes and streaming state.')

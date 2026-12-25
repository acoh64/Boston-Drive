import * as T from 'three'
import {buildCar} from './factory.js'
import {roadMaterials} from './finish.js'
import {projectors} from './lamps.js'
import {trafficDepth} from '../daylight/mobility.js'
import {styles} from './spec.js'
const {sin,min,floor}=Math
export const plates=c=>{
 const p=c.path?c.path[0]:c
 return floor(Math.abs(sin(p.x*98.323+p.z*17.076))*1743)%32
}
const travel=(c,time)=>{
 if(c.bus||c.kind===9)return c.door??(c.bus?0:1)
 const remain=c.windowUntil-time
 if(!(remain>0))return 0
 const t=min(1,remain*1.811,((c.shoutFor||3.1)-remain)*1.861)
 return t*t*(3-2*t)
}
export function autoPool(scene,kind,close,capacity,materials,reference=null){
 function reuse(g){
  // Portrait and world share the immutable vertex arrays and index buffers.
  const shell=new T.BufferGeometry()
  shell.setIndex(g.index)
  for(const [key,a] of Object.entries(g.attributes))if(!a.isInstancedBufferAttribute)shell.setAttribute(key,a)
  return shell
 }
 const {body,glass}=reference?{body:reuse(reference.body),glass:reuse(reference.glass)}:buildCar(kind,close)
 const geometry=[body,glass].filter(Boolean),buffers=[]
 const channels=['trafficTint','trafficImpact','trafficControl','trafficScar','trafficUse']
 if(materials.exposure)channels.push('trafficExposure')
 const title=['Sedans','Crossovers','Vans','Hatches','Pickups','Local transit','Patrol','EMS','Fire engine','Step van'][kind]
 let meshesFirst
 const meshes=geometry.map((geo,i)=>{
  const m=new T.InstancedMesh(geo,materials[i],capacity)
  m.name=title+(close?' nearby':'')+(i?' · Glass':'')
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.count=0;m.visible=false;m.frustumCulled=false
  m.receiveShadow=true
  if(!i){
   m.userData.sunCaster=4
   m.sunGeometry=trafficDepth(kind)
   meshesFirst=m.instanceMatrix
   for(const key of channels){
    const attribute=new T.InstancedBufferAttribute(new Float32Array(4*capacity),4).setUsage(T.DynamicDrawUsage)
    body.setAttribute(key,attribute);buffers.push(attribute)
   }
  }else{
   m.instanceMatrix=meshesFirst
   for(const key of channels)
    geo.setAttribute(key==='trafficImpact'?'windowHit':key,body.attributes[key])
  }
  scene.add(m)
  return m
 })
 const [tint,impact,motion,scar,flags,exposure]=buffers
 const first=meshes[0],lamps=projectors(styles[kind])
 let n=0
 function draw(c,matrix,time,flash){
  if(n>=capacity)return
  const {rgb,alpha}=c
  const mode=(c.braking?1:0)+(flash?2:0)+(c.parked?4:0)
  const blink=c.blinker!=null||c.damage>.391?2:c.indicate||0
  const pulse=(time+(c.blinker||0))%.821<.397
  c.hazards=!!c.pickup&&pulse&&blink===2
  c.lamps=lamps
  if(c.tag==null)c.tag=plates(c)
  if(exposure)materials.exposure(c,time,exposure,n)
  tint.setXYZW(n,rgb.r,rgb.g,rgb.b,alpha)
  impact.setXYZW(n,c.hitX||0,c.hitZ||0,c.damage||0,mode)
  scar.setXYZW(n,c.scarX||0,c.scarZ||0,c.scar||0,c.missing||0)
  motion.setXYZW(n,c.rollAt??c.d??0,c.steering||0,travel(c,time),c.zone==null?c.tag:kind===8&&c.zone!==1?230+Number(c.zone===2):224+c.zone*2+Number(kind===7))
  flags.setXYZW(n,pulse?blink:0,c.zone??(c.service?96+c.headsign:32+(c.headsign??31)),c.blue||0,c.red||0)
  first.setMatrixAt(n++,matrix)
 }
 function flush(){
  for(const m of meshes){m.count=n;m.visible=n>0}
  if(n)for(const b of [...buffers,first.instanceMatrix]){
   b.clearUpdateRanges();b.addUpdateRange(0,n*b.itemSize);b.needsUpdate=true
  }
  n=0
 }
 return {draw,flush,body,glass}
}

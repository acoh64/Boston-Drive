import * as T from 'three'
import {enamel} from './enamel.js'
import {fittings} from './inventory.js'
import {foundry,inkColor} from './foundry.js'
import {staticGeometry} from '../staticBuffers.js'

const tint=new T.Color(),actor=new T.Object3D()

export function streetPool(scene){
 const material=enamel(),layers=[]
 function newLayer(s,close){
  const geo=staticGeometry(foundry(s.name,close))
  const n=close?74:276
  const color=new T.InstancedBufferAttribute(new Float32Array(4*n),4)
  color.setUsage(T.DynamicDrawUsage)
  geo.setAttribute('finishTint',color)
  const m=new T.InstancedMesh(geo,material,n)
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.visible=false
  m.frustumCulled=false
  m.castShadow=close;m.receiveShadow=true
  if(close)m.userData.sunCaster=4
  m.matrixAutoUpdate=false
  m.name='Street · '+geo.name;m.count=0
  scene.add(m)
  return {m,color,n}
 }
 for(const def of fittings){
  layers.push(newLayer(def,true),newLayer(def,false))
 }
 let high=0
 function add(p,matrix,close=true){
  const {kind,paint,def}=p
  const {m,color,n}=layers[2*kind+(close?0:1)]
  const k=m.count
  if(k>=n){high++;return}
  tint.set(inkColor(def.name,paint,p.key||0))
  color.setXYZW(k,tint.r,tint.g,tint.b,paint)
  m.setMatrixAt(k,matrix)
  m.count++
 }
 function upright(p,close=true){
  actor.position.set(p.x,p.y,p.z);actor.rotation.set(0,p.yaw,0)
  actor.updateMatrix()
  add(p,actor.matrix,close)
 }
 function start(){
  high=0
  for(const {m}of layers)m.count=0
 }
 function flush(){
  for(const {m,color}of layers){
   m.visible=m.count>0
   if(!m.visible)continue
   for(const a of [m.instanceMatrix,color]){
    a.clearUpdateRanges()
    a.addUpdateRange(0,a.itemSize*m.count);a.needsUpdate=true
   }
  }
 }
 return {start,upright,add,flush,layers,get overflow(){return high}}
}

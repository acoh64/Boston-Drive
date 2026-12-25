import * as T from 'three'
import {cascades,aim} from './atlas.js'

// Caster flags describe a mesh's range. Local details and architecture
// are cached. Moving casters occupy a separate refreshed portion of
// the texture so they cannot leave behind shadows at an old position.
export const local=1,block=2,district=3,actor=4

export function shadowClass(o){
 const k=o.userData.sunCaster
 if(k!==undefined)return k
 if(!o.castShadow)return 0
 if(o.isInstancedMesh)return local
 const box=o.geometry.boundingBox
 if(!box)return local
 const size=box.max.y-box.min.y
 return size>12.6?district:size>3.75?block:local
}

export function sunshine(g,renderer,world,key){
 if(!g.desktop||renderer.capabilities.maxTextureSize<3072)return
 const field=cascades(renderer.capabilities.maxTextureSize)
 const {layers,sun,target,uniforms,overhead}=field
 const clearColor=new T.Color()
 const queue=layers.map(()=>[]),refresh=layers.map(()=>false)
 const skyline=[],stage=new T.Scene(),oldMat=[],oldGeo=[],branches=[],empty=[]
 stage.matrixWorldAutoUpdate=false
 const material=new T.MeshDepthMaterial({side:T.DoubleSide,colorWrite:false})
 const center=new T.Vector3(),dir=new T.Vector3()
 let frame=0,first=true,carDepth
 const hero=g.car
 key.castShadow=false
 function cast(i){
  const roof=i===4,batch=roof?skyline:queue[i],{cam,rect}=roof?overhead:layers[i]
  target.viewport.copy(rect);target.scissor.copy(rect)
  renderer.setRenderTarget(target)
  if(roof){
   const alpha=renderer.getClearAlpha()
   renderer.getClearColor(clearColor)
   renderer.setClearColor(0x000000,0)
   try{renderer.clear(true,true,false)}finally{renderer.setClearColor(clearColor,alpha)}
  }else renderer.clear(false,true,false)
  // Reference the original draw buffers. Rendering a parent's children a
  // second time with their paint shader would also sample this depth map.
  // Flatten just for this pass and restore the exact lists in finally.
  stage.children=batch
  try{
   for(let j=0;j<batch.length;j++){
    const m=batch[j]
    oldMat[j]=m.material;oldGeo[j]=m.geometry;branches[j]=m.children
    if(m.sunGeometry)m.geometry=m.sunGeometry
    m.material=roof?overhead.material:m===carDepth?oldMat[j]:m.customDepthMaterial||material
    m.children=empty
   }
   if(batch.length)renderer.render(stage,cam)
  }finally{
   for(let j=0;j<batch.length;j++){
    const m=batch[j]
    m.material=oldMat[j];m.geometry=oldGeo[j];m.children=branches[j]
   }
   oldMat.length=oldGeo.length=branches.length=batch.length=0
  }
 }
 function step(cam){
  sun.subVectors(key.position,key.target.position).normalize()
  if(!sun.lengthSq())return
  cam.updateMatrixWorld()
  aim(g,cam,center,dir)
  frame++
  for(let i=0;i<layers.length;i++){
   const c=layers[i]
   refresh[i]=first||c.needed(center,sun)
   if(refresh[i])c.focus(center,sun)
  }
  const buildings=first||overhead.needed(center)
  if(buildings)overhead.focus(center)
  const rebuild=refresh[0]||refresh[1]||refresh[2]||buildings
  if(rebuild){
   // Commit LOD decisions using the player's camera. Never let an
   // orthographic shadow camera load or retire city blocks.
   world.traverseVisible(o=>{if(o.isLOD&&o.autoUpdate)o.update(cam)})
   world.updateMatrixWorld()
  }
  world.traverseVisible(o=>{
   if(!o.isMesh||o.count===0||!o.material.visible||!o.geometry.drawRange.count)return
   const k=shadowClass(o)
   if(k===actor){
    if(!rebuild)o.updateWorldMatrix(true,!!o.isSkinnedMesh)
    queue[3].push(o)
   }else if(k&&rebuild){
    if(buildings&&k>=2&&!o.isInstancedMesh)skyline.push(o)
    for(let i=0;i<k;i++)if(refresh[i])queue[i].push(o)
   }
  })
  if(hero?.root.visible&&hero.custom?.bodyDepth){
   const source=hero.custom.bodyDepth
   if(!carDepth)carDepth=new T.Mesh(source.geometry,source.material)
   if(!rebuild)hero.root.updateWorldMatrix(true,false)
   carDepth.matrixWorld.copy(hero.root.matrixWorld)
   queue[3].push(carDepth)
  }
  const previous=renderer.getRenderTarget(),clear=renderer.autoClear
  const shadow=renderer.shadowMap.needsUpdate
  renderer.shadowMap.needsUpdate=false
  renderer.autoClear=false
  let committed=false
  try{
   for(let i=0;i<4;i++)if(refresh[i])cast(i)
   if(buildings)cast(4)
   committed=true
   uniforms.bsOn.value=1
  }finally{
   first=!committed
   if(!committed){
    for(const batch of queue)batch.length=0
    skyline.length=0
    uniforms.bsOn.value=0
   }
   renderer.autoClear=clear
   renderer.shadowMap.needsUpdate=shadow
   renderer.setRenderTarget(previous)
  }
 }
 return {uniforms,step,layers,refresh,get frame(){return frame},reset(){first=true}}
}

import * as T from 'three'
import {batch} from '../architectural.js'
import {staticGeometry} from '../staticBuffers.js'
import {facadeDetail} from './sash.js'
import {hardwareDetail} from './entry.js'

export function thresholdDetail(scene,g,mat){
 const lod=new T.LOD(),current=new Set()
 lod.name='Residential blocks | Railings, panels, brasswork'
 const {cells}=g.houses
 let px=1000000,pz=1000000
 lod.update=function(camera){
  const m=camera.matrixWorld.elements,x=m[12],z=m[14]
  if((x-px)**2+(z-pz)**2<3.8**2)return
  px=x;pz=z
  for(const key of current){
   const q=cells.get(key),d=(q.x-x)**2+(q.z-z)**2
   if(d>104**2){
    lod.remove(q.detail)
    q.detail.geometry.dispose()
    q.detail=null
    current.delete(key)
   }else q.detail.visible=d<83**2
  }
  const I=Math.floor(x/22),J=Math.floor(z/22)
  for(let i=I-4;i<=I+4;i++)for(let j=J-4;j<=J+4;j++){
   const key=i*10000+j,q=cells.get(key)
   if(!q||q.detail||(q.x-x)**2+(q.z-z)**2>72**2)continue
   const B=batch(T,mat)
   for(const s of q.entries){hardwareDetail(B,s);facadeDetail(B,s)}
   q.detail=B.mesh('Door fittings | '+key)
   staticGeometry(q.detail.geometry)
   current.add(key)
   lod.add(q.detail)
   q.detail.updateMatrixWorld(true)
  }
 }
 scene.add(lod)
 return lod
}

import * as T from 'three'
import {batch} from '../architectural.js'
import {staticGeometry} from '../staticBuffers.js'
import {layout} from './layout.js'
import {paint} from './art.js'
import {pads,pave,pylon} from './canopies.js'
import {building} from './buildings.js'
import {equipmentPool} from './pumps.js'
import {spectacular} from './spectacular.js'
export {reserveForecourts} from './layout.js'

function renderLot(site,g,mat,art,detail){
 const group=new T.Group()
 const B=batch(T,mat),S=batch(T,art.material),apron=batch(T,mat)
 const ctx={site,g,art,B,S,detail}
 if(!detail)site.equipment=[]
 pads(ctx)
 pylon(ctx)
 building(ctx)
 pave(apron,g,site,detail)
 group.name='Fuel | '+site.lot.name+' | '+site.lot.address+(detail?' | Detail':'')
 for(const [source,name,solid]of [[B,'Architecture',true],[S,'Signs',false],[apron,'Apron',false]]){
  const mesh=source.mesh(group.name+' | '+name)
  if(!mesh.geometry.index.count){mesh.geometry.dispose();continue}
  mesh.castShadow=solid
  mesh.receiveShadow=source!==S
  mesh.userData.sunCaster=solid?(detail?1:2):0
  staticGeometry(mesh.geometry)
  group.add(mesh)
 }
 return group
}

export function createForecourts(scene,g,mat,data,detail){
 const {sites,stations,near,blocks}=layout(scene,g,data,detail)
 const layer=new T.LOD()
 layer.name='Filling stations | Greater Boston'
 layer.autoUpdate=false
 scene.add(layer)
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 const phase={value:reduced?12:10.32}
 let art,fill,sign,lastX=Infinity,lastZ=Infinity
 function arrive(s,key){
  if(!art){
   art=paint()
   fill=equipmentPool(scene,mat,art)
  }
  const group=s[key]=renderLot(s,g,mat,art,key==='detail')
  layer.add(group)
  group.updateMatrixWorld(true)
 }
 function depart(s,key){
  const group=s[key]
  layer.remove(group)
  for(const m of group.children)m.geometry.dispose()
  s[key]=null
 }
 function step(x,z,dt=0){
  if(!reduced)phase.value=(phase.value+dt)%14
  if((x-lastX)**2+(z-lastZ)**2<3.7**2)return
  lastX=x;lastZ=z
  const distance=(x+3243)**2+(z+311)**2
  if(!sign&&distance<975**2){
   sign=spectacular(g,mat,phase)
   layer.add(sign);sign.updateMatrixWorld(true)
  }
  if(sign)sign.visible=distance<989**2
  let changed=false
  for(const s of sites){
   const d=(x-s.x)**2+(z-s.z)**2
   if(s.detail&&d>165**2){depart(s,'detail');changed=true}
   if(s.shell&&d>498**2)depart(s,'shell')
   if(!s.shell&&d<421**2)arrive(s,'shell')
   if(!s.detail&&d<135**2){arrive(s,'detail');changed=true}
  }
  if(changed)fill(sites.filter(s=>s.detail))
 }
 return {stations,near,blocks,step}
}

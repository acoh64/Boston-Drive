import * as T from 'three'
import {batch} from '../architectural.js'
import {staticGeometry} from '../staticBuffers.js'
import {install} from './apparatus.js'

const {floor,sin,cos,min}=Math
export function piece(a){
 const [id,k,x,z,y,theta,w,d,h,base,dx,dz]=a
 const u=cos(theta*.0001),v=sin(theta*.0001)
 return {id,k,x:x*.01,z:z*.01,y:y*.01,u,v,w:w*.01,d:d*.01,h:h*.01,base:base*.01,
  dx:dx*.001,dz:dz*.001,seed:((x*137)^(z*53)^(id*321))>>>0}
}

// The horizon pass omits rooftop detail entirely. Only tiles near or
// above the camera need roof penetrations and panel reflections.
export function rooftops(scene,mat,rows,blocks){
 // A custom station or storefront may have replaced an entire shell.
 // Only put rooftop equipment on a building still using its survey roof.
 const hosts=blocks&&new Set()
 if(hosts)for(const b of blocks)for(const r of b.rows)hosts.add(r.id)
 const grid=new Map(),active=new Set(),lod=new T.LOD()
 lod.name='Roofline | Air handlers, panels and chimney pots'
 const span=64
 for(const row of rows){
  if(hosts&&!hosts.has(row[0]))continue
  const x=floor(row[2]/6400),z=floor(row[3]/6400),key=x*10000+z
  let m=grid.get(key)
  if(!m){m={x:x*span+32,z:z*span+32,low:1e4,rows:[],mesh:null};grid.set(key,m)}
  m.low=min(row[4]*.01,m.low)
  m.rows.push(row)
 }
 let X=1e6,Y=0,Z=1e6
 function retire(q){
  if(!q.mesh)return
  q.mesh.geometry.dispose()
  lod.remove(q.mesh);active.delete(q)
  q.mesh=null
 }
 lod.update=camera=>{
  const m=camera.matrixWorld.elements,x=m[12],y=m[13],z=m[14]
  if((x-X)**2+(z-Z)**2+.41*(y-Y)**2<9**2)return
  X=x;Y=y;Z=z
  for(const q of active)if((x-q.x)**2+(z-q.z)**2>364**2)retire(q)
  const ix=floor(x/span),iz=floor(z/span)
  for(let a=ix-5;a<=ix+5;a++)for(let b=iz-5;b<=iz+5;b++){
   const q=grid.get(a*10000+b)
   if(!q)continue
   const d=(q.x-x)**2+(q.z-z)**2
   const near=d<(q.near?143:107)**2&&q.low-y<81
   if(q.mesh&&near===q.near||d>301**2)continue
   retire(q)
   const batcher=batch(T,mat)
   for(const row of q.rows){
    const item=piece(row)
    install(batcher,item,near&&item.y-y<86)
   }
   const mesh=batcher.mesh('Roof | '+a+' '+b)
   q.mesh=mesh;q.near=near
   staticGeometry(mesh.geometry)
   mesh.castShadow=near
   lod.add(mesh)
   mesh.updateMatrixWorld(true)
   active.add(q)
  }
 }
 scene.add(lod)
 return lod
}
